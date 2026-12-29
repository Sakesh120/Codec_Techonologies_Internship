import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ShoppingBag } from "lucide-react";
import api from "../services/api";

const ProductDetailsPage = () => {
  const { id } = useParams();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const response = await api.get(`/products/${id}`);
        setProduct(response.data.product);
      } catch (error) {
        console.error("Product Details Error:", error);
        setError("Unable to load product details.");
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  if (loading) {
    return <p className="text-center py-20">Loading product...</p>;
  }

  if (error || !product) {
    return (
      <div className="text-center py-20">
        <p className="text-red-500">{error || "Product not found."}</p>
        <Link to="/shop" className="text-blue-600 mt-4 inline-block">
          Back to Shop
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 px-6 md:px-16 py-12">
      <Link
        to="/shop"
        className="flex items-center gap-2 text-gray-600 hover:text-blue-600 mb-10"
      >
        <ArrowLeft size={18} />
        Back to Shop
      </Link>

      <div className="grid md:grid-cols-2 gap-12 bg-white p-6 md:p-10 rounded-2xl border">
        <div className="bg-gray-100 rounded-xl min-h-80 flex items-center justify-center overflow-hidden">
          {product.image ? (
            <img
              src={product.image}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <ShoppingBag size={100} className="text-gray-300" />
          )}
        </div>

        <div className="flex flex-col justify-center">
          <p className="text-blue-600 font-semibold text-sm">
            {product.category}
          </p>

          <h1 className="text-3xl md:text-4xl font-bold mt-3">
            {product.name}
          </h1>

          <p className="text-2xl font-bold mt-6">₹{product.price}</p>

          <p className="text-gray-500 leading-relaxed mt-6">
            {product.description}
          </p>

          <p
            className={`mt-6 text-sm font-medium ${
              product.stock > 0 ? "text-green-600" : "text-red-500"
            }`}
          >
            {product.stock > 0
              ? `${product.stock} items available`
              : "Currently out of stock"}
          </p>
        </div>
      </div>
    </div>
  );
};

export default ProductDetailsPage;
