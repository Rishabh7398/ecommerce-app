import Order from "../models/Order.js";
import Cart from "../models/Cart.js";
import Product from "../models/Product.js";

// @route  POST /api/orders   (protected)
// body: { shippingAddress, paymentMethod: "COD"|"UPI", upiId? }
export const placeOrder = async (req, res, next) => {
  try {
    const { shippingAddress, paymentMethod, upiId } = req.body;
    if (!shippingAddress || !paymentMethod) {
      return res.status(400).json({ message: "Shipping address and payment method are required" });
    }

    const cart = await Cart.findOne({ user: req.user._id }).populate("items.product");
    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ message: "Your cart is empty" });
    }

    // Verify stock and build order line items
    const orderItems = [];
    for (const item of cart.items) {
      const product = item.product;
      if (!product || product.stock < item.quantity) {
        return res.status(400).json({ message: `${product?.name || "A product"} is out of stock` });
      }
      orderItems.push({
        product: product._id,
        name: product.name,
        image: product.images[0],
        price: product.price,
        quantity: item.quantity,
      });
    }

    const itemsPrice = orderItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const shippingPrice = itemsPrice > 999 ? 0 : 49; // free shipping over ₹999
    const totalPrice = itemsPrice + shippingPrice;

    // Mock UPI payment: in production, replace this with a real payment gateway
    // (Razorpay / PayU / a UPI PSP) and verify the payment server-side before
    // marking the order paid. See GUIDE.md "Real Payments" note.
    let paymentStatus = "pending";
    let upiTransactionId;
    if (paymentMethod === "UPI") {
      if (!upiId) return res.status(400).json({ message: "UPI ID is required" });
      paymentStatus = "paid";
      upiTransactionId = "MOCKUPI" + Date.now();
    }

    const estimatedDeliveryDate = new Date();
    estimatedDeliveryDate.setDate(estimatedDeliveryDate.getDate() + 5); // 5-day ETA

    const order = await Order.create({
      user: req.user._id,
      items: orderItems,
      shippingAddress,
      paymentMethod,
      paymentStatus,
      upiTransactionId,
      itemsPrice,
      shippingPrice,
      totalPrice,
      estimatedDeliveryDate,
    });

    // Decrement stock
    for (const item of cart.items) {
      await Product.findByIdAndUpdate(item.product._id, { $inc: { stock: -item.quantity } });
    }

    // Empty the cart
    cart.items = [];
    await cart.save();

    res.status(201).json(order);
  } catch (error) {
    next(error);
  }
};

// @route  GET /api/orders/mine   (protected) — order history for the logged-in user
export const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    next(error);
  }
};

// @route  GET /api/orders/:id   (protected)
export const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: "Order not found" });
    const isOwner = String(order.user) === String(req.user._id);
    if (!isOwner && req.user.role !== "admin") {
      return res.status(403).json({ message: "Not authorized to view this order" });
    }
    res.json({ ...order.toObject(), isReturnable: order.isReturnable() });
  } catch (error) {
    next(error);
  }
};

// @route  PUT /api/orders/:id/status   (admin only) — advance order status
// body: { status: "shipped"|"out_for_delivery"|"delivered"|"cancelled" }
export const updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: "Order not found" });

    order.orderStatus = status;
    if (status === "delivered") order.deliveredAt = new Date();
    await order.save();
    res.json(order);
  } catch (error) {
    next(error);
  }
};

// @route  PUT /api/orders/:id/cancel   (protected) — cancel before it ships
export const cancelOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: "Order not found" });
    if (String(order.user) !== String(req.user._id)) {
      return res.status(403).json({ message: "Not your order" });
    }
    if (!["placed"].includes(order.orderStatus)) {
      return res.status(400).json({ message: "Order can no longer be cancelled" });
    }
    order.orderStatus = "cancelled";
    await order.save();
    // Restock items
    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.product, { $inc: { stock: item.quantity } });
    }
    res.json(order);
  } catch (error) {
    next(error);
  }
};

// @route  PUT /api/orders/:id/return   (protected) — request a return
// body: { reason }
export const requestReturn = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: "Order not found" });
    if (String(order.user) !== String(req.user._id)) {
      return res.status(403).json({ message: "Not your order" });
    }
    if (!order.isReturnable()) {
      return res.status(400).json({ message: "This order is not eligible for return" });
    }
    order.returnRequested = true;
    order.returnReason = req.body.reason || "Not specified";
    order.orderStatus = "returned";
    await order.save();
    res.json(order);
  } catch (error) {
    next(error);
  }
};
