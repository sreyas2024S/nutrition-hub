import React from "react";
import { Link } from "react-router-dom";

const Header = ({ user, onLogout }) => {
  return (
    <header className="bg-green-600 text-white p-4 shadow-md">
      <div className="container mx-auto flex justify-between items-center">
        <h1 className="text-2xl font-bold">
          <Link to="/">Nutrition Hub</Link>
        </h1>
        <nav>
          <ul className="flex items-center gap-4">
            <li>
              <Link to="/" className="hover:underline">
                Home
              </Link>
            </li>
            <li>
              <Link to="/nutrition" className="hover:underline">
                Nutrition
              </Link>
            </li>
            <li>
              <Link to="/macros" className="hover:underline">
                View Daily Macros
              </Link>
            </li>
            <li>
              <Link to="/goals" className="hover:underline">
                Set Your Goals
              </Link>
            </li>
            {user && (
              <>
                <li className="flex items-center gap-2">
                  <img
                    src={user.picture}
                    alt="user"
                    className="w-8 h-8 rounded-full border"
                  />
                  <span>{user.name}</span>
                  <button
                    onClick={onLogout}
                    className="ml-2 px-2 py-1 bg-white text-green-600 rounded hover:bg-gray-100"
                  >
                    Logout
                  </button>
                </li>
              </>
            )}
          </ul>
        </nav>
      </div>
    </header>
  );
};

export default Header;
