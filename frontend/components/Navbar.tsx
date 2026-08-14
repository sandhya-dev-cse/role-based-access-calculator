"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import RoleBadge from "./RoleBadge";

export default function Navbar() {
  const router = useRouter();

  const [username, setUsername] = useState("");
  const [role, setRole] = useState("");

  useEffect(() => {
    const storedUsername = localStorage.getItem("username");
    const storedRole = localStorage.getItem("role");

    setUsername(storedUsername || "User");
    setRole(storedRole || "member");
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("username");
    localStorage.removeItem("role");
    localStorage.removeItem("isLoggedIn");

    router.push("/");
  };

  const formattedRole =
    role.charAt(0).toUpperCase() + role.slice(1);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">

        {/* Project title + logged-in username */}
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">
            Role-Based Access Calculator
          </h1>

          <p className="text-gray-400 mt-1">
            Welcome, {username}
          </p>
        </div>

        {/* Role + Logout */}
        <div className="flex items-center gap-3">
          <RoleBadge role={formattedRole as "Admin" | "Manager" | "Member"} />

          <button
            onClick={handleLogout}
            className="bg-red-600 hover:bg-red-700 px-4 sm:px-5 py-2 rounded-xl text-white font-semibold transition"
          >
            Logout
          </button>
        </div>

      </div>
    </div>
  );
}