"use client";

import { useState } from "react";

interface CalculatorProps {
  onCalculationComplete?: () => void;
}

export default function Calculator({
  onCalculationComplete,
}: CalculatorProps) {
  const [display, setDisplay] = useState("");
  const [error, setError] = useState("");
  const [showRestriction, setShowRestriction] = useState(false);
  const [restrictionMessage, setRestrictionMessage] = useState("");

  const buttons = [
    "C", "⌫", "÷", "×",
    "7", "8", "9", "-",
    "4", "5", "6", "+",
    "1", "2", "3", "=",
    "0", "."
  ];

  const handleClick = async (value: string) => {
    setError("");

    // Clear
    if (value === "C") {
      setDisplay("");
      return;
    }

    // Backspace
    if (value === "⌫") {
      setDisplay((prev) => prev.slice(0, -1));
      return;
    }

    // Equals
    if (value === "=") {
      if (!display) {
        return;
      }

      try {
        let operation = "";

        if (display.includes("+")) {
          operation = "+";
        } else if (
          display.includes("-") &&
          !display.startsWith("-")
        ) {
          operation = "-";
        } else if (display.includes("×")) {
          operation = "*";
        } else if (display.includes("÷")) {
          operation = "/";
        }

        if (!operation) {
          setError("Please enter a valid calculation");
          return;
        }

        const separator =
          operation === "*" ? "×" :
          operation === "/" ? "÷" :
          operation;

        const parts = display.split(separator);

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

        const token = localStorage.getItem("access_token");

        if (!token) {
          setError("Please login again");
          return;
        }

        const response = await fetch(
          "https://role-based-access-calculator.onrender.com/calculate",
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

        // Role restriction
        if (response.status === 403) {
          const role =
            localStorage.getItem("role") || "User";

          setRestrictionMessage(
            `${role.charAt(0).toUpperCase() + role.slice(1)} is not allowed to perform this operation.`
          );

          setShowRestriction(true);
          return;
        }

        if (!response.ok) {
          setError(data.detail || "Calculation failed");
          return;
        }

        setDisplay(data.result.toString());

        // Tell Dashboard that a new calculation was completed
        if (onCalculationComplete) {
          onCalculationComplete();
        }

      } catch (error) {
        console.error("Calculation error:", error);
        setError("Unable to connect to the server");
      }

      return;
    }

    // Prevent multiple decimal points in same number
    if (value === ".") {
      const lastNumber = display.split(/[+\-×÷]/).pop() || "";

      if (lastNumber.includes(".")) {
        return;
      }
    }

    // Prevent multiple operators
    if (["+", "-", "×", "÷"].includes(value)) {
      const lastCharacter = display.slice(-1);

      if (["+", "-", "×", "÷"].includes(lastCharacter)) {
        return;
      }
    }

    setDisplay((prev) => prev + value);
  };

  return (
    <>
      <div className="bg-zinc-900 p-4 sm:p-6 rounded-2xl">
        <h2 className="text-2xl font-bold text-white mb-6">
          Calculator
        </h2>

        {/* Display */}
        <div className="bg-zinc-800 text-white text-right text-3xl sm:text-4xl rounded-xl p-4 mb-3 min-h-[72px] overflow-x-auto">
          {display || "0"}
        </div>

        {error && (
          <p className="text-red-400 text-sm mb-4">
            {error}
          </p>
        )}

        {/* Buttons */}
        <div className="grid grid-cols-4 gap-2 sm:gap-4">
          {buttons.map((button) => (
            <button
              key={button}
              onClick={() => handleClick(button)}
              className={`rounded-xl py-3 sm:py-4 text-lg sm:text-xl transition ${
                button === "="
                  ? "bg-violet-600 hover:bg-violet-700"
                  : button === "C" || button === "⌫"
                  ? "bg-red-600 hover:bg-red-700"
                  : "bg-zinc-800 hover:bg-violet-600"
              } text-white`}
            >
              {button}
            </button>
          ))}
        </div>
      </div>

      {/* Role Restriction Popup */}
      {showRestriction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
          <div className="w-full max-w-sm rounded-2xl bg-zinc-900 p-6 shadow-2xl border border-zinc-700">
            <h3 className="text-xl font-bold text-white text-center">
              Operation Not Allowed
            </h3>

            <p className="text-gray-300 text-center mt-4">
              {restrictionMessage}
            </p>

            <button
              onClick={() => setShowRestriction(false)}
              className="w-full mt-6 bg-violet-600 hover:bg-violet-700 text-white py-3 rounded-xl font-semibold"
            >
              OK
            </button>
          </div>
        </div>
      )}
    </>
  );
}