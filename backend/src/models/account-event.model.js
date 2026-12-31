import mongoose from "mongoose";
import { logger } from "../utils/logger.js";

// Independent of the user document so deletion and email reuse preserve separate histories.
const schema = new mongoose.Schema({
  customerId: { type: mongoose.Schema.Types.ObjectId, required: true },
  email: { type: String, required: true },
  action: { type: String, required: true },
  adminId: mongoose.Schema.Types.ObjectId,
  adminEmail: String,
  detail: String,
  at: { type: Date, default: Date.now },
});
schema.index({ customerId: 1, _id: -1 });
schema.index({ email: 1, _id: -1 });
schema.index({ action: 1, customerId: 1 });
export const AccountEvent = mongoose.model("AccountEvent", schema);

export async function recordEvent(user, action, admin, detail) {
  const event = {
    customerId: user._id, email: user.email, action,
    adminId: admin?._id, adminEmail: admin?.email, detail,
  };
  try {
    await AccountEvent.create(event);
  } catch (error) {
    // A failed secondary write must not strand an already-issued one-time code.
    logger.admin("ERROR", "Account history write failed", { ...event, error: error.message });
  }
}

export async function resetStats(ids) {
  if (!ids.length) return new Map();
  const totals = await AccountEvent.aggregate([
    { $match: { customerId: { $in: ids }, action: { $in: ["Reset requested", "Password reset", "Admin changed password"] } } },
    { $group: {
      _id: "$customerId",
      requests: { $sum: { $cond: [{ $eq: ["$action", "Reset requested"] }, 1, 0] } },
      resets: { $sum: { $cond: [{ $eq: ["$action", "Password reset"] }, 1, 0] } },
      adminChanges: { $sum: { $cond: [{ $eq: ["$action", "Admin changed password"] }, 1, 0] } },
    } },
  ]);
  return new Map(totals.map(({ _id, ...counts }) => [String(_id), counts]));
}
