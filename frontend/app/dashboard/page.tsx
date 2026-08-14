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
  const [historyRefresh, setHistoryRefresh] = useState(0);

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

  return (
    <main className="min-h-screen bg-zinc-950 text-white">
      
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10">

        {/* Dashboard Header */}
        <div className="mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold">
            Welcome, {username} 👋
          </h1>

          <p className="text-gray-400 mt-2">
            Role:{" "}
            <span className="text-violet-400 font-semibold capitalize">
              {role}
            </span>
          </p>
        </div>

        {/* Calculator + History */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">

          <Calculator
            onCalculationComplete={() =>
              setHistoryRefresh((prev) => prev + 1)
            }
          />

          <History refreshTrigger={historyRefresh} />

        </div>

      </div>
    </main>
  );
}