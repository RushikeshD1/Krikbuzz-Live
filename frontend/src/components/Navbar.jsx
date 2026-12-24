
import React, { useContext, useState } from "react";
import {
  Sun,
  Moon,
  CircleUserRound,
  Menu,
  X,
  Home,
  Trophy,
  Target,
  CalendarDays,
  TennisBall,
  LogOut
} from "lucide-react";
import { useLocation, Link, useNavigate } from "react-router-dom";
import { ThemeContext } from "../context/ThemeContext";
import { AuthContext } from "../context/AuthContext";

const Navbar = () => {
  const { theme, setTheme } = useContext(ThemeContext);
  const [menuOpen, setMenuOpen] = useState(false);
  

  const { isAuthenticated } = useContext(AuthContext);

  const location = useLocation();

  const isAuthPage =
    location.pathname === "/login" ||
    location.pathname === "/signup";

  const isDark = theme === "dark";

  const navLinks = [
    { name: "Home", path: "/", icon: Home },
    { name: "Matches", path: "/matches", icon: CalendarDays },
    { name: "Leaderboard", path: "/leaderboard", icon: Trophy },
    { name: "Predictions", path: "/predictions", icon: Target },
  ];

  const toggleTheme = () => {
    setTheme(isDark ? "light" : "dark");
  };

  

  // Authentication Navbar
  if (isAuthPage) {
    return (
      <nav className="w-full px-6 py-3 text-white relative z-40 bg-[#088f69]">
        <div className="max-w-7xl mx-auto">
          <Link
            to="/"
            className="flex items-center gap-1 font-bold text-xl text-white w-fit"
          >
            {/* Logo */}
          <div className="flex items-center gap-1 font-bold text-lg cursor-pointer">
            <h1>Krikbuzz</h1>
            <TennisBall size={19} />
            <span>Live</span>
          </div>
          </Link>
        </div>
      </nav>
    );
  }

  return (
    <>
      {/* Navbar */}
      <nav
        className={`w-full px-6 py-3 text-white relative z-40 ${
          isDark ? "bg-[#064E3B]" : "bg-[#088f69]"
        }`}
      >
        <div className="max-w-7xl mx-auto flex items-center justify-between">

          {/* Hamburger - Mobile and Tablet */}
          <button
            onClick={() => setMenuOpen(true)}
            className="lg:hidden p-2 rounded-md hover:bg-white/15"
            aria-label="Open menu"
          >
            <Menu size={23} />
          </button>

          {/* Logo */}
          <div className="flex items-center gap-1 font-bold text-lg cursor-pointer">
            <h1>Krikbuzz</h1>
            <TennisBall size={19} />
            <span>Live</span>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center gap-5 text-sm font-medium">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                className="hover:text-green-200 transition"
              >
                {link.name}
              </Link>
            ))}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3">

            {/* Desktop Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="hidden lg:flex p-2 rounded-full hover:bg-white/15 transition"
              aria-label="Toggle theme"
            >
              {isDark ? <Sun size={20} /> : <Moon size={20} />}
            </button>

            {/* Login */}
            <Link
              to={isAuthenticated ? "/profile" : "/login"}
              className="flex items-center gap-1.5 text-sm hover:text-green-200"
            >
              <CircleUserRound size={22} />
            </Link>
            

          </div>
        </div>
      </nav>

      {/* Mobile and Tablet Overlay */}
      <div
        onClick={() => setMenuOpen(false)}
        className={`fixed inset-0 z-50 bg-black/50 transition-opacity duration-300 lg:hidden ${
          menuOpen ? "opacity-100 visible" : "opacity-0 invisible"
        }`}
      />

      {/* Mobile and Tablet Sidebar */}
      <aside
        className={`fixed top-0 left-0 z-60 h-screen w-[70%] max-w-sm lg:hidden
        transition-transform duration-300 ease-in-out ${
          isDark ? "bg-gray-950 text-white" : "bg-white text-gray-900"
        } ${menuOpen ? "translate-x-0" : "-translate-x-full"}`}
      >

        {/* Sidebar Header */}
        <div
          className={`flex items-center justify-between px-5 py-4 border-b ${
            isDark ? "border-gray-800" : "border-gray-200"
          }`}
        >
          <div className="flex items-center gap-1 font-bold text-lg cursor-pointer">
            <h1>Krikbuzz</h1>
            <TennisBall size={19} />
            <span>Live</span>
          </div>

          <button
            onClick={() => setMenuOpen(false)}
            className="p-2 rounded-lg hover:bg-gray-500/20"
            aria-label="Close menu"
          >
            <X size={22} />
          </button>
        </div>

        {/* Sidebar Links */}
        <div className="px-4 py-5 flex flex-col gap-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-400 px-3 mb-2">
            Navigation
          </p>

          {navLinks.map((link) => {
            const Icon = link.icon;

            return (
              <Link
                key={link.name}
                to={link.path}
                onClick={() => setMenuOpen(false)}
                className={`flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-medium transition ${
                  isDark ? "hover:bg-gray-800" : "hover:bg-gray-100"
                }`}
              >
                <Icon size={19} className="text-green-600" />
                {link.name}
              </Link>
            );
          })}
        </div>

        {/* Theme Toggle */}
        <div
          className={`mx-4 border-t pt-4 ${
            isDark ? "border-gray-800" : "border-gray-200"
          }`}
        >
          <button
            onClick={toggleTheme}
            className={`w-full flex items-center justify-between px-3 py-3 rounded-lg text-sm font-medium ${
              isDark ? "hover:bg-gray-800" : "hover:bg-gray-100"
            }`}
          >
            <div className="flex items-center gap-3">
              {isDark ? (
                <Sun size={19} className="text-yellow-500" />
              ) : (
                <Moon size={19} className="text-gray-600" />
              )}
              {isDark ? "Light Mode" : "Dark Mode"}
            </div>

            <span className="text-xs text-gray-400">
              {isDark ? "ON" : "OFF"}
            </span>
          </button>
        </div>

        {/* Login */}
        <div className="absolute bottom-0 w-full p-4">
          <Link
            to={isAuthenticated ? "/profile" : "/login"}
            onClick={() => setMenuOpen(false)}
            className="flex items-center justify-center gap-2 w-full py-3 rounded-lg bg-green-700 text-white text-sm font-semibold"
          >
            <CircleUserRound size={19} />
            {isAuthenticated ? "My Profile" : "Login"}
          </Link>
        </div>
      </aside>
    </>
  );
};

export default Navbar;
