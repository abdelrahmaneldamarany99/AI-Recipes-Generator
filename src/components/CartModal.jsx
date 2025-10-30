import React, { useState } from "react";
import ReactDOM from "react-dom";
import { useNavigate } from "react-router-dom";

const CartModal = ({ cartData, setCartData, recipeImage, recipePrice }) => {
  const [orders, setOrders] = useState(1);
  const navigate = useNavigate();

  if (!cartData.display) return null;

  const increment = () => setOrders((prev) => prev + 1);
  const decrement = () => setOrders((prev) => (prev === 1 ? 1 : prev - 1));

  const handleClose = () => setCartData({ display: false });

  return ReactDOM.createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white rounded-xl shadow-lg w-96 p-6 relative">
        <button
          onClick={handleClose}
          className="absolute top-0 right-3 text-gray-500 hover:text-red-600 text-2xl font-bold"
        >
          ×
        </button>

        <h2 className="text-2xl font-semibold mb-4">🛒 Your Cart</h2>

        <div className="flex flex-col items-center space-y-4">
          <img
            src={recipeImage}
            alt="Recipe"
            className="w-full h-48 object-cover rounded-lg"
          />

          <div className="flex items-center space-x-4">
            <button
              onClick={decrement}
              className="bg-gray-200 px-3 py-1 rounded-full text-lg font-bold"
            >
              -
            </button>

            <div className="text-lg font-semibold">{orders}</div>

            <button
              onClick={increment}
              className="bg-gray-200 px-3 py-1 rounded-full text-lg font-bold"
            >
              +
            </button>
          </div>

          <button
            onClick={() => navigate(`/checkout/${recipe.Id}`)}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg shadow hover:bg-blue-700 transition"
          >
            Proceed To Checkout ( Total {orders * recipePrice} )
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default CartModal;
