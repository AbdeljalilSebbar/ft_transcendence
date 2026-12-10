import React from "react";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: string;
  lefticon?: React.ReactNode;
  righticon?: React.ReactNode;
}

export default function Input({ className = "", ...props }: InputProps) {

  const baseStyles = "w-full rounded-lg px-4 py-2.5 text-text outline-none transition disabled:cursor-not-allowed disabled:opacity-50 disabled:bg-gray-100 border border-gray-200/90 rounded-xl bg-gray-50/50 hover:bg-gray-50/80 focus:bg-white focus:border-[#7367f0] focus:ring-3 focus:ring-[#7367f0]/15 text-sm text-gray-800 placeholder:text-gray-400 h-11 transition-all duration-200"
  const inputStyles = props.error ? "!border-danger focus:!ring-danger/15" : "";

  return (
    <div className="w-full">
      <div className="relative">
        {props.lefticon && (
          <span className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none flex items-center justify-center text-gray-400">
            {props.lefticon}
          </span>
        )}
        {props.righticon && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2">
            {props.righticon}
          </span>
        )}

        <input
          disabled={props.disabled}
          className={`
            ${baseStyles}
            ${inputStyles}
            ${props.lefticon ? "pl-10" : ""}
            ${props.righticon ? "pr-10" : ""}
            ${className}
          `}

          {...props}
        />
      </div>
      {props.error && (
        <p className="mt-1 text-sm text-danger">
          {props.error}
        </p>
      )}
    </div>
  );
}