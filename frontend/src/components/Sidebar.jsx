import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Upload,
  FileText,
  History,
  LogOut,
} from "lucide-react";

export default function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();

  // Logged-in user (no hardcoded value)
  const userEmail = localStorage.getItem("userEmail") || "Guest";

  const menuItems = [
    {
      name: "Dashboard",
      icon: LayoutDashboard,
      path: "/dashboard",
    },
    {
      name: "Upload",
      icon: Upload,
      path: "/upload",
    },
    {
      name: "Results",
      icon: FileText,
      path: "/results",
    },
    {
      name: "History",
      icon: History,
      path: "/history",
    },
  ];

  const handleLogout = () => {
    localStorage.removeItem("userEmail");
    localStorage.removeItem("uploadResult");
    localStorage.removeItem("uploadError");

    navigate("/login", { replace: true });
  };

  return (
    <aside className="w-72 min-h-screen bg-gradient-to-b from-blue-700 to-blue-900 text-white flex flex-col shadow-2xl">

      {/* Logo */}
      <div className="p-6 border-b border-blue-500">
        <h1 className="text-3xl font-bold">ContentAI</h1>
        <p className="text-blue-200 text-sm mt-1">
          AI Content Transformation Platform
        </p>
      </div>

      {/* User */}
      <div className="px-6 py-5 border-b border-blue-600">
        <p className="text-blue-200 text-xs uppercase tracking-wide">
          Logged in as
        </p>

        <p className="font-semibold text-white break-all mt-1">
          {userEmail}
        </p>
      </div>

      {/* Navigation */}
      <div className="flex-1 px-4 py-6">
        <nav className="space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;

            return (
              <button
                key={item.name}
                onClick={() => navigate(item.path)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                  isActive
                    ? "bg-white text-blue-700 font-semibold shadow-md"
                    : "text-white hover:bg-blue-600"
                }`}
              >
                <Icon size={20} />
                <span>{item.name}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Logout */}
      <div className="p-5 border-t border-blue-600">
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 bg-red-500 hover:bg-red-600 py-3 rounded-xl transition-all duration-200"
        >
          <LogOut size={18} />
          Logout
        </button>
      </div>
    </aside>
  );
}