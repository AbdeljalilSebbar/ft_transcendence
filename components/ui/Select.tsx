"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";

export interface OptionListProps {
    optionName: string;
    disabled?: boolean;
}

export interface SelectProps {
    selectOptions: OptionListProps[];
    label: string;
    clickOption: (value: string) => void;
    selectId?: string;
    errorStatus?: string;
    listSizeHeight?: string;
    lefticon?: React.ReactNode;
    className?: string;
    disabled?: boolean;
    placeholder?: string;
}

export default function Select({
    selectOptions,
    label,
    clickOption,
    selectId,
    errorStatus,
    listSizeHeight = "max-h-50",
    lefticon,
    className = "",
    disabled = false,
    placeholder = "Select an option",
}: SelectProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [selectedOption, setSelectedOption] = useState("");

    const selectRef = useRef<HTMLDivElement>(null);
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (
                selectRef.current &&
                !selectRef.current.contains(event.target as Node)
            ) {
                setIsOpen(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    const handleOptionClick = (option: OptionListProps) => {
        if (option.disabled || disabled) {
            return;
        }
        setSelectedOption(option.optionName);
        clickOption(option.optionName);
        setIsOpen(false);
    };

    const displayLabel = label || selectedOption || placeholder;
    const isPlaceholder = (!label && !selectedOption) || (label ? label.startsWith("Select") || label.startsWith("e.g.") : false);

    return (
        <div ref={selectRef} className="relative w-full">
            <div className="relative flex items-center">
                {lefticon && (
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none flex items-center justify-center z-10">
                        {lefticon}
                    </span>
                )}
                <button
                    type="button"
                    id={selectId || label}
                    disabled={disabled}
                    onClick={() => setIsOpen(!isOpen)}
                    className={`${errorStatus ? errorStatus : ""}
                        flex items-center justify-between
                        w-full
                        ${lefticon ? "pl-10" : "px-3.5"} pr-3.5 py-[0.426rem]
                        text-[0.9375rem]
                        font-normal
                        leading-relaxed
                        text-[#444050]
                        bg-transparent
                        border
                        border-[color-mix(in_sRGB,#2f2b3d_22%,#ffffff)]
                        rounded-md
                        transition-all
                        duration-200
                        ease-in-out
                        hover:border-gray-700
                        focus:border-[#7367f0]
                        focus:shadow-[0_0_0_2px_rgba(115,103,240,0.2)]
                        focus:outline-none
                        disabled:opacity-50 disabled:cursor-not-allowed
                        cursor-pointer
                        ${className}`}
                >
                    <span className="overflow-hidden text-left truncate flex-1">
                        <span className={`block truncate ${isPlaceholder ? "text-gray-400" : "text-[#444050]"}`}>
                            {displayLabel}
                        </span>
                    </span>
                    <ChevronDown
                        className={`w-4 h-4 text-gray-400 shrink-0 transition-transform duration-200 ml-2 ${isOpen ? "rotate-180 text-[#7367f0]" : ""}`}
                        strokeWidth={1.8}
                    />
                </button>
            </div>
            {isOpen && !disabled && (
                <div className="w-full absolute z-50 left-0 right-0 mt-1.5 bg-white/95 backdrop-blur-xl border border-gray-200/90 rounded-xl shadow-[0_12px_36px_rgba(47,43,61,0.14)] overflow-hidden animate-in fade-in zoom-in-95 duration-150">
                    <div className={`w-full ${listSizeHeight} overflow-y-auto divide-y divide-gray-50/80`}>
                        {selectOptions && selectOptions.length > 0 ? (
                            selectOptions.map((option, index) => {
                                const isSelected = displayLabel === option.optionName;
                                return (
                                    <button
                                        type="button"
                                        key={index}
                                        disabled={option.disabled}
                                        onClick={() => handleOptionClick(option)}
                                        className={`block w-full px-3.5 py-2.5 text-left text-sm transition-colors duration-150 ${
                                            option.disabled
                                                ? "text-gray-300 cursor-not-allowed bg-gray-50/40"
                                                : "text-gray-700 hover:bg-[#7367f0]/8 hover:text-[#7367f0] cursor-pointer"
                                        } ${isSelected ? "bg-[#7367f0]/10 text-[#7367f0] font-semibold" : ""}`}
                                    >
                                        {option.optionName}
                                    </button>
                                );
                            })
                        ) : (
                            <div className="px-3.5 py-3 text-sm text-gray-400 text-center">
                                No options available
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
