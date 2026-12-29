import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import authRoutes from "./routes/auth.routes.js";
import productRoutes from "./routes/product.routes.js";
import cartRoutes from "./routes/cart.routes.js";
import orderRoutes from "./routes/order.routes.js";

dotenv.config();
const app = express();

//Middlewares
app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/orders", orderRoutes);

//Test route
app.get("/", (req, res) => {
  res.send("MERN E-Commerce API is running...");
});

///Health check route
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    messsage: "Backend is running fine",
  });
});

//start server
const PORT = process.env.PORT || 5000;

const startserver = async () => {
  await connectDB();
};

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

startserver();
