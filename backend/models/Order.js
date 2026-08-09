import mongoose from "mongoose";

const orderItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    name: String,
    image: String,
    price: Number, // price per unit at time of order
    quantity: Number,
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    items: [orderItemSchema],
    shippingAddress: {
      line1: String,
      line2: String,
      city: String,
      state: String,
      pincode: String,
      phone: String,
    },
    paymentMethod: { type: String, enum: ["COD", "UPI"], required: true },
    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "failed"],
      default: function () {
        return this.paymentMethod === "COD" ? "pending" : "pending";
      },
    },
    upiTransactionId: { type: String }, // mock reference id for UPI payments
    itemsPrice: { type: Number, required: true },
    shippingPrice: { type: Number, required: true, default: 0 },
    totalPrice: { type: Number, required: true },
    orderStatus: {
      type: String,
      enum: ["placed", "shipped", "out_for_delivery", "delivered", "cancelled", "returned"],
      default: "placed",
    },
    placedAt: { type: Date, default: Date.now },
    estimatedDeliveryDate: { type: Date, required: true },
    deliveredAt: { type: Date },
    returnWindowDays: { type: Number, default: 7 },
    returnRequested: { type: Boolean, default: false },
    returnReason: { type: String },
  },
  { timestamps: true }
);

// Convenience: is this order still within its return window?
orderSchema.methods.isReturnable = function () {
  if (this.orderStatus !== "delivered" || !this.deliveredAt) return false;
  const deadline = new Date(this.deliveredAt);
  deadline.setDate(deadline.getDate() + this.returnWindowDays);
  return new Date() <= deadline && !this.returnRequested;
};

export default mongoose.model("Order", orderSchema);
