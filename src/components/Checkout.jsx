import React from "react";

const Checkout = ({ totalAmount = 0, onConfirm, onCancel }) => {
  return (
    <div className="max-w-3xl mx-auto mt-10 bg-white rounded-3xl shadow-2xl overflow-hidden border border-gray-200 dark:bg-gray-900 dark:border-gray-800">
      <div className="p-8 space-y-6">
        <h2 className="text-3xl font-bold text-gray-800 dark:text-white text-center">
          🧾 Checkout
        </h2>

        <div className="border-t pt-4 space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-gray-700 dark:text-gray-300">Subtotal</span>
            <span className="font-semibold text-gray-800 dark:text-gray-100">
              ${totalAmount.toFixed(2)}
            </span>
          </div>

          <div className="flex justify-between items-center">
            <span className="text-gray-700 dark:text-gray-300">Delivery</span>
            <span className="font-semibold text-gray-800 dark:text-gray-100">
              $5.00
            </span>
          </div>

          <div className="flex justify-between items-center text-xl font-bold border-t pt-4">
            <span className="text-gray-800 dark:text-gray-100">Total</span>
            <span className="text-green-600 dark:text-green-400">
              ${(totalAmount + 5).toFixed(2)}
            </span>
          </div>
        </div>

        <div className="space-y-2">
          <button
            onClick={onConfirm}
            className="w-full bg-gradient-to-r from-green-500 to-green-600 text-white font-semibold py-3 rounded-xl shadow hover:from-green-600 hover:to-green-700 transition-all"
          >
            Confirm & Pay
          </button>
          <button
            onClick={onCancel}
            className="w-full bg-gray-200 text-gray-800 dark:bg-gray-800 dark:text-gray-200 font-medium py-3 rounded-xl hover:bg-gray-300 dark:hover:bg-gray-700 transition-all"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
