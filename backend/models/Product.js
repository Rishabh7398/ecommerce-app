import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    brand: { type: String, default: "Generic" },
    category: { type: String, required: true, index: true },
    price: { type: Number, required: true }, // current selling price
    mrp: { type: Number, required: true }, // "strike-through" original price
    stock: { type: Number, required: true, default: 0 },
    images: [{ type: String, required: true }], // image URLs
    ratingAverage: { type: Number, default: 0 },
    ratingCount: { type: Number, default: 0 },
    numReviews: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

// Enables fast text search across name/description/brand/category
productSchema.index({ name: "text", description: "text", brand: "text", category: "text" });

export default mongoose.model("Product", productSchema);
