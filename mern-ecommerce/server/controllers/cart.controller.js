import Cart from "../models/Cart.js";
import Product from "../models/Product.js";

// @desc    Get logged-in user's cart
// @route   GET /api/cart
// @access  Private

export const getCart = async (req, res) => {
  try {
    // Find the cart belonging to the logged-in user
    const cart = await Cart.findOne({
      user: req.user._id,
    }).populate("items.product");

    // If the user does not have a cart yet
    if (!cart) {
      return res.status(200).json({
        success: true,
        message: "Cart is empty",
        cart: {
          items: [],
        },
        totalItems: 0,
        subtotal: 0,
      });
    }

    // Calculate total quantity of products
    const totalItems = cart.items.reduce(
      (total, item) => total + item.quantity,
      0,
    );

    // Calculate cart subtotal using current product prices
    const subtotal = cart.items.reduce((total, item) => {
      if (!item.product || !item.product.isActive) {
        return total;
      }

      return total + item.product.price * item.quantity;
    }, 0);

    // Send cart details
    return res.status(200).json({
      success: true,
      cart,
      totalItems,
      subtotal,
    });
  } catch (error) {
    console.error("Get Cart Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch cart",
    });
  }
};

// @desc    Add product to cart
// @route   POST /api/cart
// @access  Private

export const addToCart = async (req, res) => {
  try {
    // Get product ID and quantity from request body
    const { productId, quantity = 1 } = req.body;

    // Validate product ID
    if (!productId) {
      return res.status(400).json({
        success: false,
        message: "Product ID is required",
      });
    }

    // Validate quantity
    const requestedQuantity = Number(quantity);

    if (!Number.isInteger(requestedQuantity) || requestedQuantity < 1) {
      return res.status(400).json({
        success: false,
        message: "Quantity must be a positive integer",
      });
    }

    // Find the product and check whether it is active
    const product = await Product.findOne({
      _id: productId,
      isActive: true,
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found or unavailable",
      });
    }

    // Check whether enough stock is available
    if (requestedQuantity > product.stock) {
      return res.status(400).json({
        success: false,
        message: "Insufficient product stock",
      });
    }

    // Find the logged-in user's cart
    let cart = await Cart.findOne({
      user: req.user._id,
    });

    // Create a new cart if the user does not have one
    if (!cart) {
      cart = await Cart.create({
        user: req.user._id,
        items: [],
      });
    }

    // Check whether the product already exists in the cart
    const existingItem = cart.items.find(
      (item) => item.product.toString() === productId,
    );

    if (existingItem) {
      // Calculate the updated quantity
      const updatedQuantity = existingItem.quantity + requestedQuantity;

      // Check stock for the updated quantity
      if (updatedQuantity > product.stock) {
        return res.status(400).json({
          success: false,
          message: "Requested quantity exceeds available stock",
        });
      }

      existingItem.quantity = updatedQuantity;
    } else {
      // Add a new product to the cart
      cart.items.push({
        product: productId,
        quantity: requestedQuantity,
      });
    }

    // Save the updated cart
    await cart.save();

    // Return the updated cart
    return res.status(200).json({
      success: true,
      message: "Product added to cart successfully",
      cart,
    });
  } catch (error) {
    console.error("Add To Cart Error:", error.message);

    // Handle invalid MongoDB product ID
    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to add product to cart",
    });
  }
};

// @desc    Update product quantity in cart
// @route   PUT /api/cart/:productId
// @access  Private

export const updateCartItem = async (req, res) => {
  try {
    // Get product ID from URL and quantity from request body
    const { productId } = req.params;
    const { quantity } = req.body;

    // Validate quantity
    const updatedQuantity = Number(quantity);

    if (
      quantity === undefined ||
      (typeof quantity === "string" && quantity.trim() === "") ||
      !Number.isInteger(updatedQuantity) ||
      updatedQuantity < 1
    ) {
      return res.status(400).json({
        success: false,
        message: "Quantity must be a positive integer",
      });
    }

    // Check whether the product exists and is active
    const product = await Product.findOne({
      _id: productId,
      isActive: true,
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found or unavailable",
      });
    }

    // Check available stock
    if (updatedQuantity > product.stock) {
      return res.status(400).json({
        success: false,
        message: "Requested quantity exceeds available stock",
      });
    }

    // Find the user's cart
    const cart = await Cart.findOne({
      user: req.user._id,
    });

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart not found",
      });
    }

    // Find the product inside the cart
    const cartItem = cart.items.find(
      (item) => item.product.toString() === productId,
    );

    if (!cartItem) {
      return res.status(404).json({
        success: false,
        message: "Product not found in cart",
      });
    }

    // Update quantity
    cartItem.quantity = updatedQuantity;

    // Save updated cart
    await cart.save();

    return res.status(200).json({
      success: true,
      message: "Cart quantity updated successfully",
      cart,
    });
  } catch (error) {
    console.error("Update Cart Error:", error.message);

    // Handle invalid MongoDB product ID
    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to update cart quantity",
    });
  }
};

// @desc    Remove product from cart
// @route   DELETE /api/cart/:productId
// @access  Private

export const removeFromCart = async (req, res) => {
  try {
    // Get product ID from URL
    const { productId } = req.params;

    // Find the logged-in user's cart
    const cart = await Cart.findOne({
      user: req.user._id,
    });

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart not found",
      });
    }

    // Check whether the product exists in the cart
    const existingItem = cart.items.find(
      (item) => item.product.toString() === productId,
    );

    if (!existingItem) {
      return res.status(404).json({
        success: false,
        message: "Product not found in cart",
      });
    }

    // Remove the selected product from cart items
    cart.items = cart.items.filter(
      (item) => item.product.toString() !== productId,
    );

    // Save updated cart
    await cart.save();

    return res.status(200).json({
      success: true,
      message: "Product removed from cart successfully",
      cart,
    });
  } catch (error) {
    console.error("Remove From Cart Error:", error.message);

    // Handle invalid MongoDB product ID
    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to remove product from cart",
    });
  }
};
