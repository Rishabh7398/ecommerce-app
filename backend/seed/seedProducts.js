// Run with: npm run seed  (populates your database with demo products)
import dotenv from "dotenv";
import connectDB from "../config/db.js";
import Product from "../models/Product.js";

dotenv.config();

const sampleProducts = [
  {
    name: "Wireless Bluetooth Headphones",
    description: "Over-ear headphones with active noise cancellation and 30-hour battery life.",
    brand: "SoundMax",
    category: "Electronics",
    price: 1999,
    mrp: 3499,
    stock: 50,
    images: ["https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500"],
  },
  {
    name: "Men's Running Shoes",
    description: "Lightweight breathable running shoes with cushioned sole for daily training.",
    brand: "SprintFit",
    category: "Footwear",
    price: 1299,
    mrp: 2499,
    stock: 100,
    images: ["https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500"],
  },
  {
    name: "Cotton Casual T-Shirt",
    description: "100% cotton regular-fit t-shirt, breathable and soft for everyday wear.",
    brand: "UrbanWear",
    category: "Clothing",
    price: 399,
    mrp: 799,
    stock: 200,
    images: ["https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500"],
  },
  {
    name: "Stainless Steel Water Bottle",
    description: "Insulated 1L bottle, keeps drinks cold for 24 hours and hot for 12 hours.",
    brand: "HydroLife",
    category: "Home & Kitchen",
    price: 599,
    mrp: 999,
    stock: 150,
    images: ["https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=500"],
  },
  {
    name: "Smartwatch with Heart Rate Monitor",
    description: "Fitness smartwatch with SpO2, heart rate tracking and 7-day battery life.",
    brand: "FitTrack",
    category: "Electronics",
    price: 2499,
    mrp: 4999,
    stock: 75,
    images: ["https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500"],
  },
  {
    name: "Non-Stick Frying Pan",
    description: "28cm non-stick frying pan with induction-compatible base.",
    brand: "CookPro",
    category: "Home & Kitchen",
    price: 799,
    mrp: 1499,
    stock: 60,
    images: ["https://images.unsplash.com/photo-1585515320310-259814833e62?w=500"],
  },
  {
    name: "Women's Denim Jacket",
    description: "Classic blue denim jacket with button closure, unisex fit.",
    brand: "UrbanWear",
    category: "Clothing",
    price: 1499,
    mrp: 2999,
    stock: 80,
    images: ["https://images.unsplash.com/photo-1551028719-00167b16eac5?w=500"],
  },
  {
    name: "Portable Bluetooth Speaker",
    description: "Waterproof portable speaker with 12-hour playback and deep bass.",
    brand: "SoundMax",
    category: "Electronics",
    price: 1199,
    mrp: 2199,
    stock: 90,
    images: ["https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=500"],
  },
];

const run = async () => {
  await connectDB();
  await Product.deleteMany({});
  await Product.insertMany(sampleProducts);
  console.log(`Seeded ${sampleProducts.length} products`);
  process.exit(0);
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
