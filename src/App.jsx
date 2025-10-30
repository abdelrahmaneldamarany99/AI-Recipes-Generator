import RecipeApp from "./components/RecipeApp";
import { ToastContainer } from "react-toastify";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import useStore from "./store";
import PageNotFound from "./components/PageNotFound";
import Auth from "./components/Auth";
import Checkout from "./components/Checkout";

function App() {
  const { user } = useStore();
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={
            // user ?
            <RecipeApp />
            // : <Navigate to="/sign-in" />
          }
        />
        <Route
          path="/sign-in"
          element={!user ? <Auth /> : <Navigate to="/" />}
        />
        <Route
          path="/sign-up"
          element={!user ? <Auth /> : <Navigate to="/" />}
        />
        <Route
          path="/checkout/:recipeId"
          element={user ? <Checkout /> : <Navigate to="sign-in" />}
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
