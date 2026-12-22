"use client";

import { useState } from "react";
import { inputClasses } from "./ui";

type PasswordInputProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, "type" | "className">;

export default function PasswordInput(props: PasswordInputProps) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative">
      <input {...props} type={visible ? "text" : "password"} className={`${inputClasses} pr-16`} />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-pressed={visible}
        aria-label="Show password"
        className="absolute inset-y-0 right-0 px-4 text-sm text-gray-400 hover:text-white transition-colors"
      >
        {visible ? "Hide" : "Show"}
      </button>
    </div>
  );
}
