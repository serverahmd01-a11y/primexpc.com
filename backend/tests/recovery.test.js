import test from "node:test";
import assert from "node:assert/strict";
import express from "express";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { randomUUID } from "node:crypto";
import { User } from "../src/models/user.model.js";
import adminRoutes from "../src/routes/admin.route.js";
import routes from "../src/routes/auth.route.js";

// Set TEST_MONGO_PORT to a local test mongod. Only the randomly named DB is removed.
test("admin-assisted password recovery", { skip: !process.env.TEST_MONGO_PORT }, async t => {
  const port = Number(process.env.TEST_MONGO_PORT);
  const dbName = "recovery_" + randomUUID().replaceAll("-", "");
  await mongoose.connect("mongodb://127.0.0.1:" + port + "/" + dbName);
  const app = express();
  app.use(express.json(), routes);
  app.use("/admin", adminRoutes);
  const server = app.listen(0, "127.0.0.1");
  t.after(async () => {
    server.close();
    if (mongoose.connection.name === dbName) await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  });
  const email = "test@example.org";
  const password = await bcrypt.hash("original-pass", 4);
  await User.create([{ email, password, name: "Test" },
    { email: "admin@example.org", password, name: "Admin", role: "admin" }]);
  async function call(path, body, token, status = 200, method) {
    const response = await fetch("http://127.0.0.1:" + server.address().port + path, {
      method: method || (body ? "POST" : "GET"),
      headers: { "Content-Type": "application/json", Authorization: token ? "Bearer " + token : "" },
      body: JSON.stringify(body),
    });
    const data = await response.json();
    assert.equal(response.status, status, path + " " + (data.message || ""));
    return data;
  }
  const login = (password, status) => call("/login", { email, password }, null, status);
  const admin = (await call("/login", { email: "admin@example.org", password: "original-pass" })).token;
  const old = (await login("original-pass")).token;
  await call("/recovery", undefined, old, 403);
  const request = () => call("/forgot-password", { email });
  assert.deepEqual(await request(), await call("/forgot-password", { email: "missing@example.org" }));
  const list = () => call("/recovery", undefined, admin);
  async function issue() {
    const [row] = await list();
    assert.equal(row.email, email);
    const url = "/recovery/" + row.id;
    await call(url, { email }, old, 403);
    const { code } = await call(url, { email }, admin);
    assert.match(code, /^\d{4}$/);
    await call(url, { email }, admin, 409);
    return code;
  }
  const first = await issue();
  for (let i = 0; i < 5; i++) await login(first === "0000" ? "0001" : "0000", 401);
  await login(first, 401);
  await request();
  const expired = await issue();
  await User.updateOne({ email }, { $set: { "recovery.expiresAt": new Date(0) } });
  await login(expired, 401);
  await request();
  const code = await issue();
  await request(); // A duplicate request must preserve the active code.
  const result = await login(code);
  assert.equal(result.token, undefined);
  assert.ok(result.resetToken);
  assert.deepEqual(await list(), []);
  await login(code, 401);
  const reset = { email, token: result.resetToken, password: "updated-pass" };
  await call("/reset-password", { ...reset, password: "short" }, null, 400);
  await call("/reset-password", reset);
  await call("/reset-password", reset, null, 400);
  await call("/me", undefined, old, 401);
  await call("/refresh", undefined, old, 401);
  await login("original-pass", 401);
  const current = await login("updated-pass");
  assert.equal(current.user.resetToken, undefined);
  await call("/me", undefined, current.token);
  const id = current.user._id;
  const detail = "/admin/customers/" + id;
  const eventsPath = "/admin/account-events?customerId=" + id;
  await call(eventsPath, undefined, current.token, 403);
  const { events } = await call(eventsPath, undefined, admin);
  assert.equal(events.filter(e => e.action === "Incorrect code").length, 5);
  assert.equal(events.filter(e => e.action === "Code issued").length, 3);
  assert.ok(!JSON.stringify(events).includes(result.resetToken));
  assert.deepEqual((await call(detail, undefined, admin)).stats, { requests: 4, resets: 1, adminChanges: 0 });
  await call(detail, { password: "admin-updated" }, admin, 200, "PATCH");
  assert.equal((await call(detail, undefined, admin)).stats.adminChanges, 1);
  const session = (await login("admin-updated")).token;
  const access = (suspended, reason, status, token = admin) =>
    call(detail + "/suspension", { suspended, reason }, token, status, "PATCH");
  await access(true, "Test", 403, session);
  await access(true, "  ", 400);
  await User.updateOne({ email }, { $set: { resetToken: "placeholder", resetTokenExpiry: new Date(Date.now() + 60_000) } });
  await access(true, "Manual review", 200);
  await access(true, "Repeated action", 409);
  assert.equal(await User.countDocuments({ email, resetToken: { $ne: null } }), 0);
  await call("/me", undefined, session, 401);
  await call("/refresh", undefined, session, 401);
  await login("admin-updated", 403);
  await call(detail, { role: "admin" }, admin, 409, "PATCH");
  await access(false, "Verified", 200);
  await call("/me", undefined, session, 401);
  await login("admin-updated");
  const audit = (await call(eventsPath, undefined, admin)).events;
  assert.ok(audit.some(e => e.action === "Suspended" && e.detail === "Manual review" && e.adminEmail === "admin@example.org"));
  assert.ok(audit.some(e => e.action === "Reactivated" && e.detail === "Verified"));
  const page = await call("/admin/account-events", undefined, admin);
  assert.equal(page.more, true);
  assert.equal(page.events.length, 25);
  const older = await call("/admin/account-events?before=" + page.events.at(-1)._id, undefined, admin);
  assert.ok(older.events.length && older.events.every(e => e._id < page.events.at(-1)._id));
});
