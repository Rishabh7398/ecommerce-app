import express from "express";
import {
  placeOrder,
  getMyOrders,
  getAllOrders,
  getOrderById,
  updateOrderStatus,
  cancelOrder,
  requestReturn,
} from "../controllers/orderController.js";
import { protect, adminOnly } from "../middleware/auth.js";

const router = express.Router();

router.use(protect);

router.post("/", placeOrder);
router.get("/", adminOnly, getAllOrders);
router.get("/mine", getMyOrders);
router.get("/:id", getOrderById);
router.put("/:id/status", adminOnly, updateOrderStatus);
router.put("/:id/cancel", cancelOrder);
router.put("/:id/return", requestReturn);

export default router;
