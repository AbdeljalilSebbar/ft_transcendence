import { useState } from "react";

interface  TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement>{
    label: string;
    placeholder: string;
    maxCharacter?: number;
    rows?: number;
    cols?: number;
    valueEntered: (value: string) => void;
    bgColor: string;
    labelColor: string;
    textColor: string;
    borderColorHover: string;
    borderColorActive: string;
    borderColor: string;
}

/**
    * component accept:
        lable: subject of this textarea,
        placeholder: input for,
        maxCharacters: how many characters you want to accept,
        valueEnterd: what use type in this textarea,
        rows: start height,
        cols: start width
 */

export default function Textarea({ label, placeholder, maxCharacter = 300, valueEntered, rows = 10, cols = 50, borderColor, bgColor, borderColorActive, labelColor, textColor, borderColorHover, className = "", ...props}: TextareaProps) {
    const [textLength, setTextLength] = useState(0);
    const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        const value = e.target.value;
        if (value.length <= maxCharacter)
            valueEntered(value);
        else
            valueEntered("");
        setTextLength(value.length);
    }
    return (
        <>
            <div>
                <label className={`block mb-1 text-[14px] font-semibold ${labelColor}`} htmlFor={label}>
                    {label}
                </label>
                <textarea
                    id={label}
                    name={label}
                    rows={rows}
                    cols={cols}
                    placeholder={placeholder}
                    maxLength={maxCharacter}
                    onChange={handleChange}
                    className={`block w-full px-3.75 py-[0.426rem] text-[0.9375rem] font-normal
                        leading-relaxed ${textColor} ${bgColor} border
                        ${borderColor} rounded-md
                        transition-all duration-200 ease-in-out ${borderColorHover}
                        ${borderColorActive} focus:shadow-[0_0_0_2px_rgba(115,103,240,0.2)]
                        focus:outline-none ${className}`}
                {...props}
                />
                <div className="text-right text-sm text-gray-400 mt-1">
                    {textLength}/{maxCharacter}
                </div>
            </div>
        </>
    );
}