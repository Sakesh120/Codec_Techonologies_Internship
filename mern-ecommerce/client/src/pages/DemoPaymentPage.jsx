import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { createDemoPaymentSession } from "../services/orderService";

const DemoPaymentPage = () => {
  const { orderId } = useParams();

  const [paymentData, setPaymentData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchPaymentSession = async () => {
      try {
        const data = await createDemoPaymentSession(orderId);
        setPaymentData(data.paymentSession);
      } catch (error) {
        setError(
          error.response?.data?.message || "Unable to create payment session",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchPaymentSession();
  }, [orderId]);
  if (loading) {
    return <p>Creating payment session...</p>;
  }

  if (error) {
    return <p className="text-red-500">{error}</p>;
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold">Demo Payment</h1>

      <p className="mt-4">Order ID: {paymentData?.orderId}</p>

      <p className="mt-2">Amount: ₹{paymentData?.amount}</p>

      <p className="mt-2 text-green-600">
        Payment session created successfully.
      </p>
    </div>
  );
};

export default DemoPaymentPage;
