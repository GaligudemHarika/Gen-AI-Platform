import React, { useState, useEffect, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Upload,
  FileText,
  History,
  LogOut,
  Bot,
  User,
  ChevronDown,
} from "lucide-react";

export default function Layout({ title, children }) {
  const location = useLocation();
  const navigate = useNavigate();
  const menuRef = useRef(null);

  const [openMenu, setOpenMenu] = useState(false);

  const userName = localStorage.getItem("userName") || "User";
  const userEmail = localStorage.getItem("userEmail") || "";

  const menuItems = [
    { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
    { name: "Upload", path: "/upload", icon: Upload },
    { name: "Results", path: "/results", icon: FileText },
    { name: "History", path: "/history", icon: History },
  ];

  const handleLogout = () => {
    localStorage.clear();
    navigate("/login", { replace: true });
  };

  useEffect(() => {
    const closeMenu = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpenMenu(false);
      }
    };

    document.addEventListener("mousedown", closeMenu);
    return () => document.removeEventListener("mousedown", closeMenu);
  }, []);

  return (
    <div className="min-h-screen bg-[#F5F7FB] flex">

      {/* Sidebar */}
      <aside className="fixed left-0 top-0 h-screen w-64 bg-gradient-to-b from-[#042B61] via-[#033A82] to-[#001C43] text-white flex flex-col shadow-2xl z-40">

        {/* Logo */}
        <div className="p-6 border-b border-blue-700">
          <div className="flex items-center gap-3">
            <div className="bg-blue-500 p-3 rounded-xl">
              <Bot size={30} />
            </div>

            <div>
              <h1 className="text-2xl font-bold">ContentAI</h1>
              <p className="text-sm text-blue-200">AI Platform</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-6 space-y-3">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const active = location.pathname === item.path;

            return (
              <Link
                key={item.name}
                to={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 ${
                  active
                    ? "bg-blue-500 shadow-lg"
                    : "hover:bg-blue-800"
                }`}
              >
                <Icon size={20} />
                <span className="font-medium">{item.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* User Info */}
        <div className="border-t border-blue-700 p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center">
              <User size={20} />
            </div>

            <div className="min-w-0">
              <p className="font-semibold truncate">{userName}</p>
              <p className="text-xs text-blue-200 truncate">
                {userEmail}
              </p>
            </div>
          </div>
        </div>

      </aside>

      {/* Main Content */}
      <div className="ml-64 flex-1 flex flex-col min-h-screen">

        {/* Top Navbar (Search Removed) */}
        <header className="bg-white px-8 py-4 shadow-sm flex justify-between items-center sticky top-0 z-30">

          <h2 className="text-2xl font-bold text-gray-800">
            {title}
          </h2>

          {/* Profile */}
          <div className="relative" ref={menuRef}>

            <button
              onClick={() => setOpenMenu(!openMenu)}
              className="flex items-center gap-2 hover:bg-gray-100 px-3 py-2 rounded-xl transition"
            >
              <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white">
                <User size={20} />
              </div>

              <ChevronDown
                size={18}
                className={`transition-transform ${
                  openMenu ? "rotate-180" : ""
                }`}
              />
            </button>

            {openMenu && (
              <div className="absolute right-0 mt-3 w-60 bg-white rounded-2xl shadow-xl border overflow-hidden">

                <div className="px-5 py-4 border-b">
                  <p className="font-semibold text-gray-800">
                    {userName}
                  </p>

                  <p className="text-sm text-gray-500 break-all">
                    {userEmail}
                  </p>
                </div>

                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-5 py-4 text-red-600 hover:bg-red-50 transition"
                >
                  <LogOut size={20} />
                  Logout
                </button>

              </div>
            )}

          </div>

        </header>

        {/* Page Content */}
        <main className="flex-1 p-8">
          <div className="bg-white rounded-3xl shadow-sm p-8 min-h-[calc(100vh-120px)]">
            {children}
          </div>
        </main>

      </div>

    </div>
  );
}