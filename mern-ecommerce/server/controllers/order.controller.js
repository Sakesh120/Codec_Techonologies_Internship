import Order from "../models/Order.js";
import Cart from "../models/Cart.js";
import Product from "../models/Product.js";
import crypto from "crypto";
import mongoose from "mongoose";

// @desc    Create a new order from the user's cart
// @route   POST /api/orders
// @access  Private

export const createOrder = async (req, res) => {
  try {
    // Get shipping address from request body
    const { shippingAddress } = req.body;

    // Validate shipping address
    const requiredFields = [
      "fullName",
      "address",
      "city",
      "state",
      "postalCode",
      "country",
    ];

    if (
      !shippingAddress ||
      typeof shippingAddress !== "object" ||
      requiredFields.some(
        (field) =>
          typeof shippingAddress[field] !== "string" ||
          !shippingAddress[field].trim(),
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a complete shipping address",
      });
    }

    // Find the user's cart
    const cart = await Cart.findOne({
      user: req.user._id,
    });

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Your cart is empty",
      });
    }

    // Prepare order items and calculate total on the server
    const orderItems = [];
    let totalPrice = 0;

    for (const item of cart.items) {
      const product = await Product.findOne({
        _id: item.product,
        isActive: true,
      });

      if (!product) {
        return res.status(400).json({
          success: false,
          message: "One or more products are unavailable",
        });
      }

      if (
        !Number.isInteger(item.quantity) ||
        item.quantity < 1 ||
        item.quantity > product.stock
      ) {
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for ${product.name}`,
        });
      }

      orderItems.push({
        product: product._id,
        name: product.name,
        image: product.image,
        price: product.price,
        quantity: item.quantity,
      });

      totalPrice += product.price * item.quantity;
    }

    // Create the order
    const order = await Order.create({
      user: req.user._id,
      orderItems,
      shippingAddress: {
        fullName: shippingAddress.fullName.trim(),
        address: shippingAddress.address.trim(),
        city: shippingAddress.city.trim(),
        state: shippingAddress.state.trim(),
        postalCode: shippingAddress.postalCode.trim(),
        country: shippingAddress.country.trim(),
      },
      paymentMethod: "demo",
      paymentStatus: "pending",
      orderStatus: "pending",
      totalPrice,
    });

    return res.status(201).json({
      success: true,
      message: "Order created successfully. Proceed to demo payment.",
      order,
    });
  } catch (error) {
    console.error("Create Order Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to create order",
    });
  }
};

// @desc    Get logged-in user's orders
// @route   GET /api/orders/my-orders
// @access  Private

export const getMyOrders = async (req, res) => {
  try {
    // Find all orders belonging to the logged-in user
    const orders = await Order.find({
      user: req.user._id,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: orders.length,
      orders,
    });
  } catch (error) {
    console.error("Get My Orders Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch orders",
    });
  }
};

// @desc    Get a single order by ID
// @route   GET /api/orders/:id
// @access  Private

export const getOrderById = async (req, res) => {
  try {
    const order = await Order.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    return res.status(200).json({
      success: true,
      order,
    });
  } catch (error) {
    console.error("Get Order By ID Error:", error.message);

    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to fetch order",
    });
  }
};

// @desc    Generate a secure demo payment session
// @route   POST /api/orders/:id/payment-session
// @access  Private

export const createDemoPaymentSession = async (req, res) => {
  try {
    // Find the order belonging to the logged-in user
    const order = await Order.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    // Only pending orders can start payment
    if (order.paymentStatus !== "pending" || order.orderStatus !== "pending") {
      return res.status(400).json({
        success: false,
        message: "This order is not available for payment",
      });
    }

    // Generate a secure random payment token
    const paymentToken = crypto.randomBytes(32).toString("hex");

    // Store only the token hash in MongoDB
    const paymentTokenHash = crypto
      .createHash("sha256")
      .update(paymentToken)
      .digest("hex");

    // Set payment session expiration to 10 minutes
    const paymentExpiresAt = new Date(Date.now() + 10 * 60 * 1000);

    // Save payment session details
    order.paymentTokenHash = paymentTokenHash;
    order.paymentExpiresAt = paymentExpiresAt;

    await order.save();

    return res.status(200).json({
      success: true,
      message: "Demo payment session created successfully",
      paymentSession: {
        orderId: order._id,
        paymentToken,
        amount: order.totalPrice,
        expiresAt: paymentExpiresAt,
      },
    });
  } catch (error) {
    console.error("Create Demo Payment Session Error:", error.message);

    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to create demo payment session",
    });
  }
};

// @desc    Get demo payment session details
// @route   GET /api/orders/demo-payment/:token
// @access  Public (protected by temporary payment token)

export const getDemoPaymentSession = async (req, res) => {
  try {
    const { token } = req.params;

    // Validate payment token format
    if (!/^[a-f0-9]{64}$/i.test(token)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment token",
      });
    }

    // Hash the received token
    const paymentTokenHash = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    // Find the matching order
    const order = await Order.findOne({
      paymentTokenHash,
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Payment session not found",
      });
    }

    // Check session expiration
    if (
      !order.paymentExpiresAt ||
      order.paymentExpiresAt.getTime() <= Date.now()
    ) {
      return res.status(410).json({
        success: false,
        message: "Payment session has expired",
      });
    }

    // Check payment status
    if (order.paymentStatus !== "pending") {
      return res.status(400).json({
        success: false,
        message: "This payment session is no longer active",
      });
    }

    return res.status(200).json({
      success: true,
      paymentSession: {
        orderId: order._id,
        amount: order.totalPrice,
        paymentStatus: order.paymentStatus,
        expiresAt: order.paymentExpiresAt,
      },
    });
  } catch (error) {
    console.error("Get Demo Payment Session Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch payment session",
    });
  }
};

// @desc    Complete demo payment
// @route   POST /api/orders/demo-payment/:token/pay
// @access  Public (requires valid temporary token)

export const payDemoOrder = async (req, res) => {
  const { token } = req.params;

  if (!/^[a-f0-9]{64}$/i.test(token)) {
    return res.status(400).json({
      success: false,
      message: "Invalid payment token",
    });
  }

  const paymentTokenHash = crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");

  const session = await mongoose.startSession();

  try {
    let paidOrder = null;

    await session.withTransaction(async () => {
      const order = await Order.findOne({
        paymentTokenHash,
        paymentStatus: "pending",
        orderStatus: "pending",
        paymentExpiresAt: { $gt: new Date() },
      }).session(session);

      if (!order) {
        throw new Error("PAYMENT_SESSION_INVALID");
      }

      // Deduct stock only after the Pay action
      for (const item of order.orderItems) {
        const updatedProduct = await Product.findOneAndUpdate(
          {
            _id: item.product,
            isActive: true,
            stock: { $gte: item.quantity },
          },
          {
            $inc: { stock: -item.quantity },
          },
          {
            new: true,
            session,
          },
        );

        if (!updatedProduct) {
          throw new Error("INSUFFICIENT_STOCK");
        }
      }

      paidOrder = await Order.findOneAndUpdate(
        {
          _id: order._id,
          paymentStatus: "pending",
          paymentTokenHash,
        },
        {
          $set: {
            paymentStatus: "paid",
            orderStatus: "processing",
          },
        },
        {
          new: true,
          session,
        },
      );

      if (!paidOrder) {
        throw new Error("PAYMENT_SESSION_INVALID");
      }
    });

    return res.status(200).json({
      success: true,
      message: "Demo payment completed successfully",
      order: paidOrder,
    });
  } catch (error) {
    if (error.message === "PAYMENT_SESSION_INVALID") {
      return res.status(400).json({
        success: false,
        message: "Payment session is invalid, expired, or already used",
      });
    }

    if (error.message === "INSUFFICIENT_STOCK") {
      return res.status(409).json({
        success: false,
        message:
          "Some products are no longer available in the required quantity",
      });
    }

    console.error("Demo Payment Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to complete demo payment",
    });
  } finally {
    await session.endSession();
  }
};

// @desc    Cancel demo payment
// @route   POST /api/orders/demo-payment/:token/refuse
// @access  Public (requires valid temporary token)

export const refuseDemoOrder = async (req, res) => {
  const { token } = req.params;

  if (!/^[a-f0-9]{64}$/i.test(token)) {
    return res.status(400).json({
      success: false,
      message: "Invalid payment token",
    });
  }

  const paymentTokenHash = crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");

  try {
    const order = await Order.findOneAndUpdate(
      {
        paymentTokenHash,
        paymentStatus: "pending",
        orderStatus: "pending",
        paymentExpiresAt: { $gt: new Date() },
      },
      {
        $set: {
          paymentStatus: "cancelled",
          orderStatus: "cancelled",
        },
      },
      { new: true },
    );

    if (!order) {
      return res.status(400).json({
        success: false,
        message: "Payment session is invalid, expired, or already used",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Demo payment cancelled successfully",
      order,
    });
  } catch (error) {
    console.error("Demo Payment Refusal Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to cancel demo payment",
    });
  }
};
