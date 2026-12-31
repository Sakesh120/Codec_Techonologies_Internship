import api from "./api";

export const createOrder = async (shippingAddress) => {
  const response = await api.post("/orders", {
    shippingAddress,
    paymentMethod: "demo",
  });

  return response.data;
};

export const getMyOrders = async () => {
  const response = await api.get("/orders/my-orders");
  return response.data;
};

export const getOrderById = async (orderId) => {
  const response = await api.get(`/orders/${orderId}`);
  return response.data;
};

export const createDemoPaymentSession = async (orderId) => {
  const response = await api.post(`/orders/${orderId}/payment-session`);

  return response.data;
};
