"use client";

import { useState } from "react";

interface SwitchProps {
    isClicked: (value: boolean) => void;
    disabled?: boolean;
    bgCheckBox: string;
    bgInCheckBox: string;
    isTrue: boolean;
}

export default function Switch({
    isClicked,
    disabled = false,
    bgCheckBox,
    bgInCheckBox,
    isTrue = false,
}: SwitchProps) {
    const [isOn, setIsOn] = useState(isTrue);

    const handleClick = () => {
        if (disabled) return;

        setIsOn((prev) => {
            const next = !prev;
            isClicked(next);
            return next;
        });
    };

    return (
        <button
            type="button"
            onClick={handleClick}
            disabled={disabled}
            aria-pressed={isOn}
            className={`
                relative
                block
                h-6 w-11
                min-w-0
                min-h-0
                rounded-full
                overflow-hidden
                p-0
                border-0
                transition-colors
                duration-300
                ${disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer"}
                ${isOn ? bgCheckBox : bgInCheckBox}
            `}
        >
            <span
                className={`
                    absolute
                    top-1/2
                    -translate-y-1/2
                    h-[80%]
                    aspect-square
                    rounded-full
                    bg-white
                    shadow-md
                    transition-[left,right]
                    duration-300
                    ${isOn ? "right-[10%]" : "left-[10%]"}
                `}
            />
        </button>
    );
}
