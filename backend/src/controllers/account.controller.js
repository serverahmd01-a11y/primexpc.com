import { User } from "../models/user.model.js";
import { AccountEvent, recordEvent } from "../models/account-event.model.js";

const validId = /^[a-f0-9]{24}$/i;

export async function getAccountEvents(req, res) {
  const { customerId, email, before } = req.query;
  const filter = {};
  for (const value of [customerId, before]) {
    if (value !== undefined && (typeof value !== "string" || !validId.test(value))) {
      return res.status(400).json({ error: "Invalid history filter" });
    }
  }
  if (customerId) filter.customerId = customerId;
  if (typeof email === "string" && email.trim()) filter.email = email.trim().toLowerCase();
  if (before) filter._id = { $lt: before };
  const rows = await AccountEvent.find(filter).sort({ _id: -1 }).limit(26).lean();
  res.set("Cache-Control", "no-store").json({ events: rows.slice(0, 25), more: rows.length > 25 });
}

export async function setSuspension(req, res) {
  const { customerId } = req.params;
  const { suspended, reason } = req.body || {};
  if (!validId.test(customerId) || typeof suspended !== "boolean" ||
      typeof reason !== "string" || !reason.trim() || reason.length > 500) {
    return res.status(400).json({ error: "Enter a reason of up to 500 characters." });
  }
  const customer = await User.findOneAndUpdate({
    _id: customerId, role: "user", suspended: suspended ? { $ne: true } : true,
  }, {
    $set: { suspended },
    $inc: { sessionVersion: 1 },
    $unset: { recovery: 1, resetToken: 1, resetTokenExpiry: 1 },
  }, { new: true });
  if (!customer) {
    return res.status(409).json({ error: "Account protected or status changed. Refresh the customer page." });
  }
  await recordEvent(customer, suspended ? "Suspended" : "Reactivated", req.user, reason.trim());
  res.json({ suspended: customer.suspended });
}
