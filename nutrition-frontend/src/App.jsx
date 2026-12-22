import React, { useState } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { GoogleOAuthProvider } from "@react-oauth/google";
import Header from "./components/Header";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import Nutrition from "./pages/Nutrition";
import Macros from "./pages/Macros";
import Goals from "./pages/Goals";
import Login from "./components/Login";

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;
const DEMO_MODE = import.meta.env.DEV;

const DEMO_USER = {
  name: "Demo User",
  email: "demo@example.com",
};

function App() {
  const [user, setUser] = useState(() => {
    if (DEMO_MODE) return DEMO_USER;

    try {
      const storedUser = localStorage.getItem("user");
      return storedUser ? JSON.parse(storedUser) : null;
    } catch {
      return null;
    }
  });

  const handleLogout = () => {
    if (DEMO_MODE) return;

    localStorage.removeItem("user");
    localStorage.removeItem("token");
    setUser(null);
  };

  const content = (
    <Router>
      <div className="min-h-screen flex flex-col">
        <Header user={user} onLogout={handleLogout} />

        <main className="flex-grow">
          {user ? (
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/nutrition" element={<Nutrition user={user} />} />
              <Route path="/macros" element={<Macros user={user} />} />
              <Route path="/goals" element={<Goals user={user} />} />
            </Routes>
          ) : (
            <Login onLogin={setUser} />
          )}
        </main>

        <Footer />
      </div>
    </Router>
  );

  return DEMO_MODE ? (
    content
  ) : (
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      {content}
    </GoogleOAuthProvider>
  );
}

export default App;