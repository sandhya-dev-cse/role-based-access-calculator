"use client";

import { useEffect, useState } from "react";

interface HistoryItem {
  number1: number;
  number2: number;
  operation: string;
  result: number;
}

interface HistoryProps {
  refreshTrigger?: number;
}

export default function History({
  refreshTrigger = 0,
}: HistoryProps) {
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [error, setError] = useState("");

  const fetchHistory = async () => {
    try {
      const token = localStorage.getItem("access_token");

      if (!token) {
        setError("Please login again.");
        return;
      }

      const response = await fetch(
        "https://role-based-access-calculator.onrender.com/history",
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setError(data.detail || "Unable to load history");
        return;
      }

      setHistory(data.history || []);
      setError("");
    } catch (error) {
      console.error(error);
      setError("Unable to connect to the server");
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [refreshTrigger]);

  const clearHistory = async () => {
    try {
      const token = localStorage.getItem("access_token");

      if (!token) {
        setError("Please login again.");
        return;
      }

      const response = await fetch(
        "https://role-based-access-calculator.onrender.com/history",
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setError(data.detail || "Unable to clear history");
        return;
      }

      setHistory([]);
      setError("");
    } catch (error) {
      console.error(error);
      setError("Unable to connect to the server");
    }
  };

  return (
    <div className="bg-zinc-900 p-4 sm:p-6 rounded-2xl">
      <h2 className="text-2xl font-bold text-white mb-6">
        Calculation History
      </h2>

      {error ? (
        <div className="bg-red-900/50 p-4 rounded-xl text-red-300">
          {error}
        </div>
      ) : history.length === 0 ? (
        <div className="bg-zinc-800 p-4 rounded-xl text-gray-300">
          No calculations yet.
        </div>
      ) : (
        <>
          <div className="space-y-3 max-h-[500px] overflow-y-auto">
            {history.map((item, index) => (
              <div
                key={index}
                className="bg-zinc-800 p-4 rounded-xl text-gray-300"
              >
                {item.number1} {item.operation} {item.number2} ={" "}
                {item.result}
              </div>
            ))}
          </div>

          <button
            onClick={clearHistory}
            className="mt-4 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-xl"
          >
            Clear History
          </button>
        </>
      )}
    </div>
  );
}