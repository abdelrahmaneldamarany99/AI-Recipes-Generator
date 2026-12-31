import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import useStore from "../store";
import { formatPrice } from "../lib/pricing";

const DELIVERY_FEE = 5;

const Checkout = () => {
  const { cartItems, clearCart } = useStore();
  const navigate = useNavigate();

  const subtotal = useMemo(
    () =>
      cartItems.reduce(
        (sum, item) => sum + item.unitPrice * item.quantity,
        0
      ),
    [cartItems]
  );
  const total = subtotal + (cartItems.length > 0 ? DELIVERY_FEE : 0);

  const confirmOrder = () => {
    clearCart();
    toast.success("Order confirmed. Thank you!");
    navigate("/");
  };

  if (cartItems.length === 0) {
    return (
      <main className="flex min-h-[60vh] items-center justify-center px-4">
        <div className="w-full max-w-md rounded-3xl border border-white/40 bg-white/70 p-8 text-center shadow-2xl backdrop-blur-xl dark:border-gray-800 dark:bg-gray-900/70">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Your cart is empty
          </h1>
          <p className="mt-2 text-gray-600 dark:text-gray-300">
            Add a generated or saved recipe before checking out.
          </p>
          <button
            type="button"
            onClick={() => navigate("/")}
            className="mt-6 rounded-xl bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 px-6 py-3 font-bold text-white transition-all hover:scale-105"
          >
            Back to recipes
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-[70vh] px-4 py-10">
      <div className="mx-auto max-w-3xl rounded-3xl border border-gray-200 bg-white shadow-2xl dark:border-gray-800 dark:bg-gray-900">
        <div className="border-b border-gray-200 p-8 dark:border-gray-800">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Checkout
          </h1>
          <p className="mt-2 text-gray-600 dark:text-gray-300">
            Review your recipe order before confirming.
          </p>
        </div>

        <div className="space-y-4 p-8">
          {cartItems.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between gap-4 rounded-2xl border border-gray-200 p-4 dark:border-gray-700"
            >
              <div className="min-w-0">
                <h2 className="truncate font-semibold text-gray-900 dark:text-white">
                  {item.title}
                </h2>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Quantity {item.quantity}
                </p>
              </div>
              <span className="font-semibold text-gray-900 dark:text-white">
                {formatPrice(item.unitPrice * item.quantity)}
              </span>
            </div>
          ))}

          <div className="space-y-2 border-t border-gray-200 pt-4 dark:border-gray-800">
            <div className="flex justify-between text-gray-700 dark:text-gray-300">
              <span>Subtotal</span>
              <span>{formatPrice(subtotal)}</span>
            </div>
            <div className="flex justify-between text-gray-700 dark:text-gray-300">
              <span>Delivery</span>
              <span>{formatPrice(DELIVERY_FEE)}</span>
            </div>
            <div className="flex justify-between border-t border-gray-200 pt-4 text-xl font-bold dark:border-gray-800">
              <span>Total</span>
              <span className="text-green-600 dark:text-green-400">
                {formatPrice(total)}
              </span>
            </div>
          </div>

          <div className="space-y-3 pt-4">
            <button
              type="button"
              onClick={confirmOrder}
              className="w-full rounded-xl bg-gradient-to-r from-green-500 to-green-600 px-6 py-3 font-semibold text-white transition-all hover:from-green-600 hover:to-green-700"
            >
              Confirm order
            </button>
            <button
              type="button"
              onClick={() => navigate("/")}
              className="w-full rounded-xl bg-gray-200 px-6 py-3 font-medium text-gray-800 transition-colors hover:bg-gray-300 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
            >
              Continue shopping
            </button>
          </div>
        </div>
      </div>
    </main>
  );
};

export default Checkout;
