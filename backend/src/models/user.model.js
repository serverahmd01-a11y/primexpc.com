import mongoose from "mongoose";

const addressSchema = new mongoose.Schema({
  label: { type: String, required: true },
  fullName: { type: String, required: true },
  streetAddress: { type: String, required: true },
  city: { type: String, required: true },
  state: { type: String, required: true },
  zipCode: { type: String, required: true },
  phoneNumber: { type: String, required: true },
  isDefault: { type: Boolean, default: false },
});

const userSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    password: { type: String, required: true },
    imageUrl: { type: String, default: "" },
    role: { type: String, enum: ["user", "admin", "ca", "shipping"], default: "user" },
    addresses: [addressSchema],
    wishlist: [{ type: mongoose.Schema.Types.ObjectId, ref: "Product" }],
    resetToken: { type: String, select: false },
    suspended: { type: Boolean, default: false },
    sessionVersion: { type: Number, default: 0, select: false },
    recovery: { type: new mongoose.Schema({
      requestedAt: Date, expiresAt: Date, codeHash: String, attempts: Number,
    }), select: false },
    resetTokenExpiry: { type: Date, select: false },
  },
  { timestamps: true }
);

userSchema.methods.toSafeObject = function () {
  const obj = this.toObject();
  delete obj.password;
  delete obj.recovery;
  delete obj.sessionVersion;
  delete obj.resetToken;
  delete obj.resetTokenExpiry;
  return obj;
};

export const User = mongoose.model("User", userSchema);
