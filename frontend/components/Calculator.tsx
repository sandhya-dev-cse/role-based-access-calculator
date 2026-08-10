"use client";

import { useState } from "react";

export default function Calculator() {
  const [display, setDisplay] = useState("");
  const [error, setError] = useState("");

  const buttons = [
    "7", "8", "9", "÷",
    "4", "5", "6", "×",
    "1", "2", "3", "-",
    "0", ".", "=", "+"
  ];

  const handleClick = async (value: string) => {
    setError("");

    if (value !== "=") {
      setDisplay(display + value);
      return;
    }

    if (!display) {
      return;
    }

    try {
      // Find the operator
      let operation = "";

      if (display.includes("+")) {
        operation = "+";
      } else if (display.includes("-")) {
        operation = "-";
      } else if (display.includes("×")) {
        operation = "*";
      } else if (display.includes("÷")) {
        operation = "/";
      }

      if (!operation) {
        setError("Invalid calculation");
        return;
      }

      // Split the calculation
      const parts = display.split(
        operation === "*" ? "×" :
        operation === "/" ? "÷" :
        operation
      );

      if (parts.length !== 2) {
        setError("Please enter a valid calculation");
        return;
      }

      const number1 = Number(parts[0]);
      const number2 = Number(parts[1]);

      if (isNaN(number1) || isNaN(number2)) {
        setError("Invalid numbers");
        return;
      }

      // Get login token
      const token = localStorage.getItem("access_token");

      if (!token) {
        setError("Please login again");
        return;
      }

      // Send calculation to FastAPI
      const response = await fetch(
        "http://127.0.0.1:8001/calculate",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            number1,
            number2,
            operation,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setError(data.detail || "Calculation failed");
        return;
      }

      // Show result
      setDisplay(data.result.toString());

    } catch (error) {
      setError("Unable to connect to the server");
    }
  };

  return (
    <div className="bg-zinc-900 p-6 rounded-2xl">
      <h2 className="text-2xl font-bold text-white mb-6">
        Calculator
      </h2>

      <div className="bg-zinc-800 text-white text-right text-4xl rounded-xl p-4 mb-3 min-h-[72px]">
        {display || "0"}
      </div>

      {error && (
        <p className="text-red-400 text-sm mb-4">
          {error}
        </p>
      )}

      <div className="grid grid-cols-4 gap-4">
        {buttons.map((button) => (
          <button
            key={button}
            onClick={() => handleClick(button)}
            className="bg-zinc-800 hover:bg-violet-600 text-white rounded-xl py-4 text-xl transition"
          >
            {button}
          </button>
        ))}
      </div>
    </div>
  );
}