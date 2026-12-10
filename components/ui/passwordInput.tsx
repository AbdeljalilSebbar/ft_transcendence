"use client"

import React, { InputHTMLAttributes, useState } from "react";
import { Eye, EyeOff } from "lucide-react";

interface PasswordInputProps extends InputHTMLAttributes<HTMLInputElement> {
    error?: string;
    lefticon?: React.ReactNode;
}

export default function PasswordInput({ className = "", lefticon, ...props }: PasswordInputProps) {
    const [showflag, setshowflag] = useState(false);
    function handle_hide_icon() {
        setshowflag((prev) => !prev);
    }

    const baseStyles = "border border-gray-200/90 rounded-xl bg-gray-50/50 hover:bg-gray-50/80 focus:bg-white focus:border-[#7367f0] focus:ring-3 focus:ring-[#7367f0]/15 text-sm text-gray-800 placeholder:text-gray-400 h-11 transition-all duration-200                   pr-10 w-full rounded-lg px-4 py-2.5 text-text outline-none transition disabled:cursor-not-allowed disabled:opacity-50 disabled:bg-gray-100";
    const inputStyles = props.error ? "!border-danger focus:!ring-danger/15 focus:!border-danger" : "";

    return (
        <div className="w-full">
            <div className="relative flex items-center">
                {lefticon && (
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none flex items-center justify-center">
                        {lefticon}
                    </span>
                )}
                <input
                    className={`${baseStyles} ${inputStyles} ${lefticon ? "pl-10" : ""} ${className}`}
                    placeholder="Enter Password"
                    type={showflag ? "text" : "password"}
                    {...props}
                />
                <button
                    type="button"
                    tabIndex={-1}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors cursor-pointer p-0.5 rounded-md flex items-center justify-center focus:outline-none"
                    onClick={handle_hide_icon}
                    aria-label={showflag ? "Hide password" : "Show password"}
                >
                    {showflag ? (
                        <EyeOff className="w-4.5 h-4.5" strokeWidth={1.8} />
                    ) : (
                        <Eye className="w-4.5 h-4.5" strokeWidth={1.8} />
                    )}
                </button>
            </div>
            {props.error && (
                <p className="mt-1 text-sm text-danger">
                    {props.error}
                </p>
            )}
        </div>
    );
}