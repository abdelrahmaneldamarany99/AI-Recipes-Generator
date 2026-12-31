import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import useStore from "./store";
import RecipeApp from "./components/RecipeApp";
import Auth from "./components/Auth";
import Checkout from "./components/Checkout";
import PageNotFound from "./components/PageNotFound";

function App() {
  const user = useStore((state) => state.user);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<RecipeApp />} />
        <Route
          path="/sign-in"
          element={!user ? <Auth /> : <Navigate to="/" replace />}
        />
        <Route
          path="/sign-up"
          element={!user ? <Auth /> : <Navigate to="/" replace />}
        />
        <Route
          path="/checkout"
          element={user ? <Checkout /> : <Navigate to="/sign-in" replace />}
        />
        <Route path="*" element={<PageNotFound />} />
      </Routes>
      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        pauseOnHover
        draggable
        theme="colored"
      />
    </BrowserRouter>
  );
}

export default App;
