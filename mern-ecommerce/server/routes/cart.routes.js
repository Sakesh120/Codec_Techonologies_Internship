import express from "express";
import {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
} from "../controllers/cart.controller.js";
import { protect } from "../middleware/auth.middleware.js";

const router = express.Router();

// Get cart and add product
router.route("/").get(protect, getCart).post(protect, addToCart);

// Update quantity and remove product
router
  .route("/:productId")
  .put(protect, updateCartItem)
  .delete(protect, removeFromCart);

export default router;
