import Cart from "../models/Cart.js";
import Product from "../models/Product.js";

// Helper: always return the cart populated with product details
const getPopulatedCart = (userId) =>
  Cart.findOne({ user: userId }).populate("items.product", "name price images stock");

// @route  GET /api/cart   (protected)
export const getCart = async (req, res, next) => {
  try {
    let cart = await getPopulatedCart(req.user._id);
    if (!cart) {
      cart = await Cart.create({ user: req.user._id, items: [] });
    }
    res.json(cart);
  } catch (error) {
    next(error);
  }
};

// @route  POST /api/cart   (protected)  body: { productId, quantity }
export const addToCart = async (req, res, next) => {
  try {
    const { productId, quantity = 1 } = req.body;
    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ message: "Product not found" });
    if (product.stock < quantity) {
      return res.status(400).json({ message: "Not enough stock available" });
    }

    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) cart = new Cart({ user: req.user._id, items: [] });

    const existingItem = cart.items.find((i) => String(i.product) === String(productId));
    if (existingItem) {
      existingItem.quantity += Number(quantity);
    } else {
      cart.items.push({ product: productId, quantity, priceAtAdd: product.price });
    }
    await cart.save();
    res.status(201).json(await getPopulatedCart(req.user._id));
  } catch (error) {
    next(error);
  }
};

// @route  PUT /api/cart/:productId   (protected)  body: { quantity }
export const updateCartItem = async (req, res, next) => {
  try {
    const { quantity } = req.body;
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) return res.status(404).json({ message: "Cart not found" });

    const item = cart.items.find((i) => String(i.product) === String(req.params.productId));
    if (!item) return res.status(404).json({ message: "Item not in cart" });

    if (quantity <= 0) {
      cart.items = cart.items.filter((i) => String(i.product) !== String(req.params.productId));
    } else {
      item.quantity = quantity;
    }
    await cart.save();
    res.json(await getPopulatedCart(req.user._id));
  } catch (error) {
    next(error);
  }
};

// @route  DELETE /api/cart/:productId   (protected)
export const removeFromCart = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) return res.status(404).json({ message: "Cart not found" });
    cart.items = cart.items.filter((i) => String(i.product) !== String(req.params.productId));
    await cart.save();
    res.json(await getPopulatedCart(req.user._id));
  } catch (error) {
    next(error);
  }
};

// @route  DELETE /api/cart   (protected) — empty the whole cart (used after checkout)
export const clearCart = async (req, res, next) => {
  try {
    await Cart.findOneAndUpdate({ user: req.user._id }, { items: [] });
    res.json({ message: "Cart cleared" });
  } catch (error) {
    next(error);
  }
};
