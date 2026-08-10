"use client";

import { useRouter } from "next/navigation";
import RoleBadge from "./RoleBadge";

export default function Navbar() {
  const router = useRouter();

  const handleLogout = () => {
  alert("Logout clicked");
  localStorage.removeItem("isLoggedIn");
  router.push("/");
};
  return (
    <div className="flex justify-between items-center mb-8">
      <div>
        <h1 className="text-3xl font-bold text-white">
          Role-Based Access Calculator
        </h1>

        <p className="text-gray-400">
          Welcome, Sandhya
        </p>
      </div>

      <div className="flex items-center gap-4">
        <RoleBadge role="Admin" />

        <button
  onClick={handleLogout}
  className="bg-red-600 hover:bg-red-700 px-5 py-2 rounded-xl text-white"
>
  Logout
</button>
      </div>
    </div>
  );
}