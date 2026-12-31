import { useEffect, useState } from "react";
import { getCart } from "../services/cartService";

const CartPage = () => {
  const [cart, setCart] = useState(null);
  const [subtotal, setSubtotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchCart = async () => {
      try {
        const data = await getCart();
        setCart(data.cart);
        setSubtotal(data.subtotal);
      } catch (error) {
        setError(error.response?.data?.message || "Failed to load cart");
      } finally {
        setLoading(false);
      }
    };

    fetchCart();
  }, []);

  if (loading) {
    return <p>Loading cart...</p>;
  }

  if (error) {
    return <p>{error}</p>;
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">My Shopping Cart</h1>

      {cart?.items?.length === 0 ? (
        <p>Your cart is empty.</p>
      ) : (
        <div>
          {cart?.items?.map((item) => (
            <div key={item.product._id}>
              <h2>{item.product.name}</h2>
              <p>Price: ₹{item.product.price}</p>
              <p>Quantity: {item.quantity}</p>
            </div>
          ))}

          <h2 className="font-bold mt-6">Total: ₹{subtotal}</h2>
        </div>
      )}
    </div>
  );
};

export default CartPage;
