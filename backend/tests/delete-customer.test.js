import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import express from "express";
import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import { ENV } from "../src/config/env.js";
import { User } from "../src/models/user.model.js";
import { Cart } from "../src/models/cart.model.js";
import { Order } from "../src/models/order.model.js";
import admin from "../src/routes/admin.route.js";
import auth from "../src/routes/auth.route.js";

test("only admins can delete customer accounts, preserving order records", {
  skip: !process.env.TEST_MONGO_PORT,
}, async t => {
  const dbName = "delete_customer_" + randomUUID().replaceAll("-", "");
  await mongoose.connect("mongodb://127.0.0.1:" + Number(process.env.TEST_MONGO_PORT) + "/" + dbName);
  const app = express();
  app.use("/admin", admin);
  app.use("/auth", auth);
  const server = app.listen(0, "127.0.0.1");
  t.after(async () => {
    server.close();
    if (mongoose.connection.name === dbName) await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  });
  const [owner, staff, customer] = await User.create(["admin", "shipping", "user"].map(role => ({
    name: role, email: role + "@example.org", role, password: "test",
  })));
  const user = customer._id;
  await Cart.create({ user });
  const order = { user, orderNumber: 12345, shippingAddress: { fullName: "Test" } };
  await Order.collection.insertOne(order);
  const url = "http://127.0.0.1:" + server.address().port;
  function headers(actor) {
    return { Authorization: "Bearer " + jwt.sign({ userId: actor.id }, ENV.JWT_SECRET) };
  }
  async function remove(actor, target) {
    const result = await fetch(url + "/admin/customers/" + target.id, {
      method: "DELETE", headers: headers(actor),
    });
    return result.status;
  }
  assert.equal(await remove(customer, customer), 403);
  assert.equal(await remove(staff, customer), 403);
  assert.equal(await remove(owner, owner), 404);
  assert.equal(await remove(owner, staff), 404);
  assert.equal(await remove(owner, customer), 204);
  assert.equal(await remove(owner, customer), 404);
  assert.equal(await User.countDocuments(), 2);
  assert.equal(await Cart.countDocuments({ user }), 0);
  assert.deepEqual(await Order.collection.findOne({ user }), order);
  const me = await fetch(url + "/auth/me", { headers: headers(customer) });
  assert.equal(me.status, 401);
});
