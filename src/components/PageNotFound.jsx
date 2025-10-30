import React from "react";
import Header from "./Header";
import Footer from "./Footer";
import { Link } from "react-router-dom";

const PageNotFound = () => {
  return (
    <div className="flex flex-col min-h-screen dark:bg-gray-900">
      <Header />
      <main className="flex-grow flex items-center justify-center bg-gray-100 dark:bg-gray-900 text-center p-4">
        <div>
          <h1 className="text-5xl font-bold text-purple-600 dark:text-purple-400 mb-4">404</h1>
          <h2 className="text-2xl font-semibold mb-2 text-gray-800 dark:text-gray-100">
            Page Not Found
          </h2>
          <p className="text-gray-600 dark:text-gray-300 mb-6">
            The page you're looking for doesn't exist or has been moved.
          </p>
          <Link
            to="/"
            className="inline-block bg-blue-500 hover:bg-blue-600 text-white font-medium py-2 px-4 rounded-md transition duration-300"
          >
            Back to Home
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default PageNotFound;
