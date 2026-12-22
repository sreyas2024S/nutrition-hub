import React from "react";

const Footer = () => {
  return (
    <footer className="bg-gray-800 text-gray-300 p-4 text-center">
      &copy; {new Date().getFullYear()} Nutrition Hub
    </footer>
  );
};

export default Footer;
