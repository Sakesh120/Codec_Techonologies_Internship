import express from "express";

import {
  createOrder,
  getMyOrders,
  getOrderById,
  createDemoPaymentSession,
  getDemoPaymentSession,
  payDemoOrder,
  refuseDemoOrder,
} from "../controllers/order.controller.js";

import { protect } from "../middleware/auth.middleware.js";

const router = express.Router();

// Create a new order
router.post("/", protect, createOrder);

// Get logged-in user's orders
router.get("/my-orders", protect, getMyOrders);

// Get a specific order
router.get("/:id", protect, getOrderById);

// Create QR demo payment session
router.post("/:id/payment-session", protect, createDemoPaymentSession);

// Get demo payment session after QR scan
router.get("/demo-payment/:token", getDemoPaymentSession);

// Complete demo payment
router.post("/demo-payment/:token/pay", payDemoOrder);

// Refuse demo payment
router.post("/demo-payment/:token/refuse", refuseDemoOrder);

export default router;
