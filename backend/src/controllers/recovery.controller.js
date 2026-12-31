import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { User } from "../models/user.model.js";
import { ENV } from "../config/env.js";
import { logger } from "../utils/logger.js";

const minute = 60_000;
const maxAttempts = 5;

function digest(email, code) {
  return crypto.createHmac("sha256", ENV.JWT_SECRET)
    .update(JSON.stringify(["customer-recovery", email, code])).digest("hex");
}

export async function requestCode(email) {
  // Duplicate requests must not invalidate an active code or reset its attempt count.
  const requestedAt = new Date();
  await User.updateOne({
    email, role: "user",
    $or: [
      { "recovery.expiresAt": null },
      { "recovery.expiresAt": { $lte: requestedAt } },
      { "recovery.attempts": { $gte: maxAttempts } },
    ],
    $nor: [{ resetTokenExpiry: { $gt: requestedAt } }],
  }, {
    $set: { recovery: { requestedAt, expiresAt: new Date(Date.now() + 1440 * minute), attempts: 0 } },
  });
}

export async function listRequests(req, res) {
  const users = await User.find({
    role: "user", "recovery.expiresAt": { $gt: new Date() }, "recovery.attempts": { $lt: maxAttempts },
  }).select("name email +recovery").sort({ "recovery.requestedAt": -1 }).lean();
  res.set("Cache-Control", "no-store").json(users.map(({ name, email, recovery }) => ({
    id: recovery._id, name, email, requestedAt: recovery.requestedAt,
    issued: !!recovery.codeHash, expiresAt: recovery.expiresAt,
  })));
}

export async function issueCode(req, res) {
  const { id } = req.params;
  if (!/^[a-f0-9]{24}$/.test(id) || typeof req.body?.email !== "string") {
    return res.status(400).json({ message: "Invalid request" });
  }
  const code = crypto.randomInt(10000).toString().padStart(4, "0");
  const expiresAt = new Date(Date.now() + 10 * minute);
  const user = await User.findOneAndUpdate({
    email: req.body.email, role: "user", "recovery._id": id,
    "recovery.expiresAt": { $gt: new Date() }, "recovery.codeHash": null,
  }, {
    $set: { "recovery.codeHash": digest(req.body.email, code), "recovery.expiresAt": expiresAt },
  });
  if (!user) return res.status(409).json({ message: "Request expired or already handled. Refresh the list." });
  logger.admin("INFO", "Customer reset code issued", { adminId: req.user._id, customerId: user._id });
  res.set("Cache-Control", "no-store").json({ code, expiresAt });
}

export async function verifyCode(email, code, res) {
  const hash = digest(email, code);
  const token = crypto.randomBytes(32).toString("hex");
  // Exchange the code once, without creating a login session.
  const resetToken = await bcrypt.hash(token, 10);
  const active = {
    email, role: "user", "recovery.expiresAt": { $gt: new Date() },
    "recovery.attempts": { $lt: maxAttempts },
  };
  const user = await User.findOneAndUpdate({
    ...active, "recovery.codeHash": hash,
  }, {
    $unset: { recovery: 1 },
    $set: { resetToken, resetTokenExpiry: new Date(Date.now() + 10 * minute) },
  });
  if (!user) {
    await User.updateOne({
      ...active, "recovery.codeHash": { $exists: true, $nin: [null, hash] },
    }, { $inc: { "recovery.attempts": 1 } });
    return res.status(401).json({ message: "Invalid or expired code. After 5 failed attempts, request a new code." });
  }
  res.set("Cache-Control", "no-store").json({ resetToken: token });
}
