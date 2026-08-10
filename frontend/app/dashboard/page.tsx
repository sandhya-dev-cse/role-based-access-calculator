"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import Calculator from "@/components/Calculator";
import History from "@/components/History";
import Navbar from "@/components/Navbar";

export default function Dashboard() {
  const router = useRouter();

  const [username, setUsername] = useState("");
  const [role, setRole] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("access_token");
    const storedUsername = localStorage.getItem("username");
    const storedRole = localStorage.getItem("role");

    if (!token) {
      router.push("/");
      return;
    }

    setUsername(storedUsername || "");
    setRole(storedRole || "");
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("username");
    localStorage.removeItem("role");

    router.push("/");
  };

  return (
    <main className="min-h-screen bg-zinc-950 text-white">
      <Navbar />

      <div className="max-w-7xl mx-auto px-6 py-10">

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">

          <div>
            <h1 className="text-3xl font-bold">
              Welcome, {username} 👋
            </h1>

            <p className="text-gray-400 mt-2">
              Role:{" "}
              <span className="text-violet-400 font-semibold capitalize">
                {role}
              </span>
            </p>
          </div>

          <button
            onClick={handleLogout}
            className="bg-red-600 hover:bg-red-700 px-5 py-2 rounded-xl font-semibold transition"
          >
            Logout
          </button>

        </div>

        {/* Calculator + History */}
        <div className="grid md:grid-cols-2 gap-8">
          <Calculator />
          <History />
        </div>

      </div>
    </main>
  );
}