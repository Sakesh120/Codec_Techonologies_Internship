import Product from "../models/Product.js";

// @desc    Get all active products with search
// @route   GET /api/products?search=keyword
// @access  Public

export const getProducts = async (req, res) => {
  try {
    // Get search, category, and price filters from URL query parameters
    const {
      search,
      category,
      minPrice,
      maxPrice,
      sort,
      page = 1,
      limit = 10,
    } = req.query;

    // By default, show only active products
    const filter = {
      isActive: true,
    };

    // 1. Search products by name or description
    if (search && search.trim()) {
      // Escape special regex characters to prevent unexpected search behavior
      const escapedSearch = search
        .trim()
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      filter.$or = [
        { name: { $regex: escapedSearch, $options: "i" } },
        { description: { $regex: escapedSearch, $options: "i" } },
      ];
    }

    // 2. Filter products by category (case-insensitive)
    if (category && category.trim()) {
      filter.category = {
        $regex: `^${category.trim()}$`,
        $options: "i",
      };
    }

    // 3. Filter products by minimum and maximum price
    if (minPrice !== undefined || maxPrice !== undefined) {
      // If minimum price is not provided, use 0
      const min = minPrice !== undefined ? Number(minPrice) : 0;

      // If maximum price is not provided, use Infinity
      const max = maxPrice !== undefined ? Number(maxPrice) : Infinity;

      // Validate the price range
      if (
        !Number.isFinite(min) ||
        min < 0 ||
        (maxPrice !== undefined && (!Number.isFinite(max) || max < 0)) ||
        min > max
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid price range",
        });
      }

      // Apply minimum price condition
      filter.price = {
        $gte: min,
      };

      // Apply maximum price condition if provided
      if (maxPrice !== undefined) {
        filter.price.$lte = max;
      }
    }

    // 4. Set sorting order based on the sort query parameter

    // 4. Calculate pagination values
    const currentPage = Number(page);
    const productsPerPage = Number(limit);

    // Validate pagination values
    if (
      !Number.isInteger(currentPage) ||
      !Number.isInteger(productsPerPage) ||
      currentPage < 1 ||
      productsPerPage < 1 ||
      productsPerPage > 100
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid pagination values",
      });
    }

    // Calculate how many products to skip
    const skip = (currentPage - 1) * productsPerPage;

    let sortOption = { createdAt: -1 }; // Default: newest first

    if (sort === "price_asc") {
      sortOption = { price: 1 }; // Lowest price first
    } else if (sort === "price_desc") {
      sortOption = { price: -1 }; // Highest price first
    } else if (sort === "oldest") {
      sortOption = { createdAt: 1 }; // Oldest first
    } else if (sort === "newest") {
      sortOption = { createdAt: -1 }; // Newest first
    }

    // 5. Count all products matching the filters
    const totalProducts = await Product.countDocuments(filter);

    // 6. Fetch products with sorting and pagination
    const products = await Product.find(filter)
      .sort(sortOption)
      .skip(skip)
      .limit(productsPerPage);

    // 7. Calculate total number of pages
    const totalPages = Math.ceil(totalProducts / productsPerPage);

    // 8. Send successful response
    return res.status(200).json({
      success: true,
      count: products.length,
      totalProducts,
      currentPage,
      totalPages,
      productsPerPage,
      products,
    });
  } catch (error) {
    // Log error for debugging
    console.error("Get Products Error:", error.message);

    // Send server error response
    return res.status(500).json({
      success: false,
      message: "Failed to fetch products",
    });
  }
};

// @desc    Get single product by ID
// @route   GET /api/products/:id
// @access  Public
export const getProductById = async (req, res) => {
  try {
    const product = await Product.findOne({
      _id: req.params.id,
      isActive: true,
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    return res.status(200).json({
      success: true,
      product,
    });
  } catch (error) {
    console.error("Get Product Error:", error.message);

    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to fetch product",
    });
  }
};

// @desc    Create a new product
// @route   POST /api/products
// @access  Admin
export const createProduct = async (req, res) => {
  try {
    const { name, description, price, category, image, stock } = req.body;

    // Validate required fields and reject empty strings
    if (
      typeof name !== "string" ||
      !name.trim() ||
      typeof description !== "string" ||
      !description.trim() ||
      price === undefined ||
      typeof category !== "string" ||
      !category.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid product details",
      });
    }

    // Convert price and stock into numbers
    const productPrice = Number(price);
    const productStock = stock === undefined ? 0 : Number(stock);

    // Validate price and stock values
    if (
      (typeof price === "string" && price.trim() === "") ||
      !Number.isFinite(productPrice) ||
      productPrice < 0 ||
      (typeof stock === "string" && stock.trim() === "") ||
      !Number.isInteger(productStock) ||
      productStock < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid price or stock value",
      });
    }

    const product = await Product.create({
      name,
      description,
      price: productPrice,
      category,
      image,
      stock: productStock,
    });

    return res.status(201).json({
      success: true,
      message: "Product created successfully",
      product,
    });
  } catch (error) {
    console.error("Create Product Error:", error.message);

    // Handle Mongoose validation errors
    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    // Handle duplicate product-related database errors
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Duplicate product data",
      });
    }

    // Handle unexpected server errors
    return res.status(500).json({
      success: false,
      message: "Failed to create product",
    });
  }
};

// @desc    Update an existing product
// @route   PUT /api/products/:id
// @access  Admin
export const updateProduct = async (req, res) => {
  try {
    const { name, description, price, category, image, stock, isActive } =
      req.body;

    // Validate text fields if they are included in the update request
    if (
      (name !== undefined && (typeof name !== "string" || !name.trim())) ||
      (description !== undefined &&
        (typeof description !== "string" || !description.trim())) ||
      (category !== undefined &&
        (typeof category !== "string" || !category.trim())) ||
      (image !== undefined && typeof image !== "string")
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid product text fields",
      });
    }

    // Validate price
    if (
      price !== undefined &&
      (!Number.isFinite(Number(price)) || Number(price) < 0)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid product price",
      });
    }

    // Validate stock
    if (
      stock !== undefined &&
      (!Number.isInteger(Number(stock)) || Number(stock) < 0)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid stock value",
      });
    }

    const updates = {};

    if (name !== undefined) updates.name = name;
    if (description !== undefined) updates.description = description;
    if (price !== undefined) updates.price = Number(price);
    if (category !== undefined) updates.category = category;
    if (image !== undefined) updates.image = image;
    if (stock !== undefined) updates.stock = Number(stock);

    if (isActive !== undefined) {
      if (typeof isActive !== "boolean") {
        return res.status(400).json({
          success: false,
          message: "isActive must be true or false",
        });
      }

      updates.isActive = isActive;
    }

    // Prevent updates when no valid fields are provided
    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please provide at least one field to update",
      });
    }

    const product = await Product.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Product updated successfully",
      product,
    });
  } catch (error) {
    console.error("Update Product Error:", error.message);

    // Handle invalid MongoDB product ID
    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    // Handle Mongoose validation errors
    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    // Handle duplicate database values
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Duplicate product data",
      });
    }

    // Handle unexpected server errors
    return res.status(500).json({
      success: false,
      message: "Failed to update product",
    });
  }
};

// @desc    Deactivate a product
// @route   DELETE /api/products/:id
// @access  Admin
export const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true },
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Product deactivated successfully",
    });
  } catch (error) {
    console.error("Delete Product Error:", error.message);

    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to deactivate product",
    });
  }
};
