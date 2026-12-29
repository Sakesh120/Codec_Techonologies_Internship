import { useEffect, useState } from "react";
import { Search, ShoppingBag } from "lucide-react";
import { Link } from "react-router-dom";
import api from "../services/api";

const ShopPage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await api.get("/products");
        setProducts(response.data.products || []);
      } catch (error) {
        console.error("Fetch Products Error:", error);
        setError("Unable to load products. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const filteredProducts = products.filter((product) =>
    product.name.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="min-h-screen bg-gray-50 px-6 md:px-16 py-12">
      <div className="flex flex-col md:flex-row justify-between gap-5 mb-10">
        <div>
          <h1 className="text-3xl font-bold">Explore Products</h1>
          <p className="text-gray-500 mt-2">
            Find products for your everyday needs.
          </p>
        </div>

        <div className="flex items-center bg-white border rounded-lg px-4 py-3 md:w-80">
          <Search size={18} className="text-gray-400" />
          <input
            type="text"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="outline-none ml-3 w-full text-sm"
          />
        </div>
      </div>

      {loading ? (
        <p className="text-center py-16 text-gray-500">Loading products...</p>
      ) : error ? (
        <p className="text-center py-16 text-red-500">{error}</p>
      ) : filteredProducts.length === 0 ? (
        <div className="text-center py-20">
          <ShoppingBag size={45} className="mx-auto text-gray-400" />
          <h2 className="text-xl font-semibold mt-5">No products found</h2>
          <p className="text-gray-500 mt-2">
            Try another search or check back later.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-7">
          {filteredProducts.map((product) => (
            <Link
              to={`/product/${product._id}`}
              key={product._id}
              className="bg-white rounded-xl border overflow-hidden hover:shadow-md transition block"
            >
              <div className="h-52 bg-gray-100 flex items-center justify-center">
                {product.image ? (
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <ShoppingBag size={55} className="text-gray-300" />
                )}
              </div>

              <div className="p-5">
                <p className="text-xs text-blue-600 font-medium">
                  {product.category}
                </p>

                <h3 className="font-semibold text-lg mt-2">{product.name}</h3>

                <p className="text-gray-500 text-sm mt-2 line-clamp-2">
                  {product.description}
                </p>

                <div className="flex items-center justify-between mt-5">
                  <span className="text-xl font-bold">₹{product.price}</span>

                  <span className="text-xs text-gray-500">
                    {product.stock > 0 ? "In Stock" : "Out of Stock"}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default ShopPage;
