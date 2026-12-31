import React from "react";
import ReactDOM from "react-dom";
import { useNavigate } from "react-router-dom";
import useStore from "../store";
import { formatPrice } from "../lib/pricing";

const CartModal = () => {
  const {
    isCartOpen,
    closeCart,
    cartItems,
    updateCartQuantity,
    removeCartItem,
  } = useStore();
  const navigate = useNavigate();

  if (!isCartOpen) return null;

  const total = cartItems.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0
  );

  const handleCheckout = () => {
    closeCart();
    navigate("/checkout");
  };

  return ReactDOM.createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl dark:bg-gray-900">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">
            Your cart
          </h2>
          <button
            type="button"
            onClick={closeCart}
            className="text-2xl leading-none text-gray-500 transition-colors hover:text-red-600"
            aria-label="Close cart"
          >
            ×
          </button>
        </div>

        {cartItems.length === 0 ? (
          <p className="py-8 text-center text-gray-500 dark:text-gray-300">
            Your cart is empty.
          </p>
        ) : (
          <div className="max-h-80 space-y-4 overflow-y-auto">
            {cartItems.map((item) => (
              <div
                key={item.id}
                className="flex gap-4 rounded-xl border border-gray-200 p-3 dark:border-gray-700"
              >
                {item.imageUrl ? (
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className="h-20 w-20 rounded-lg object-cover"
                  />
                ) : (
                  <div className="flex h-20 w-20 items-center justify-center rounded-lg bg-gray-100 text-3xl dark:bg-gray-800">
                    🍲
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <h3 className="truncate font-semibold text-gray-900 dark:text-white">
                    {item.title}
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {formatPrice(item.unitPrice)} each
                  </p>
                  <div className="mt-3 flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        updateCartQuantity(item.id, item.quantity - 1)
                      }
                      className="rounded-full bg-gray-200 px-3 py-1 font-bold text-gray-700 transition-colors hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-100"
                      aria-label={`Decrease quantity for ${item.title}`}
                    >
                      -
                    </button>
                    <span className="w-6 text-center font-semibold">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        updateCartQuantity(item.id, item.quantity + 1)
                      }
                      className="rounded-full bg-gray-200 px-3 py-1 font-bold text-gray-700 transition-colors hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-100"
                      aria-label={`Increase quantity for ${item.title}`}
                    >
                      +
                    </button>
                    <button
                      type="button"
                      onClick={() => removeCartItem(item.id)}
                      className="ml-auto text-sm text-red-600 transition-colors hover:text-red-700"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-5 flex items-center justify-between border-t border-gray-200 pt-4 dark:border-gray-700">
          <span className="font-semibold text-gray-900 dark:text-white">
            Total
          </span>
          <span className="text-xl font-bold text-green-600 dark:text-green-400">
            {formatPrice(total)}
          </span>
        </div>

        <button
          type="button"
          onClick={handleCheckout}
          disabled={cartItems.length === 0}
          className="mt-4 w-full rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Proceed to checkout
        </button>
      </div>
    </div>,
    document.body
  );
};

export default CartModal;
