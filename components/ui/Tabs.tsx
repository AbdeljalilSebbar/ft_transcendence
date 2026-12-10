"use client";

import { useState } from "react";

interface TabsElements {
    urlPath: string;
    buttonName: string;
    clickedTab?: () => void;
    icon?: React.ReactNode;
    active?: boolean;
}

interface TabsProps {
    tabsElements: TabsElements[];
    width?: string;
    textColor: string;
    bgColor: string;
    textColorActive: string;
    bgColorActive: string;
    textColorHover: string;
    bgColorHover: string;
}

export default function Tabs({ tabsElements = [], width = "w-[170px]", textColorActive, bgColorActive, textColorHover, bgColorHover, textColor, bgColor }: TabsProps) {
    const [clickTab, setClickTab] = useState("");
    return (
        <>
            {tabsElements.map((tabs) => (
                <button
                    key={tabs.buttonName}
                    onClick={() => {
                        tabs.clickedTab?.();
                        setClickTab(tabs.buttonName);
                    }}
                    className={`group relative ${width} flex items-center justify-center h-10 rounded-xl cursor-pointer px-4 text-[0.9375rem] font-semibold
                    overflow-hidden transition-all duration-200 ease-out me-1
                    ${tabs.active || clickTab === tabs.buttonName
                            ? `${textColorActive} ${bgColorActive} shadow-[0_0.25rem_0.75rem_rgba(115,103,240,0.3)]`
                            : `${textColor} ${bgColor} ${bgColorHover} ${textColorHover} hover:shadow-[0_0.25rem_0.75rem_rgba(115,103,240,0.08)]`
                        } tab_btn_nav`}
                >
                    <span className="absolute inset-0 bg-linear-to-r from-[#7367f0]/10 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

                    <span className="relative z-10 flex items-center gap-2">
                        <span
                            className={`flex items-center justify-center transition-all duration-200 group-hover:scale-110 ${tabs.active || clickTab === tabs.buttonName
                                ? `${textColorActive}`
                                : ''
                                }`}
                        >
                            {tabs.icon}
                        </span>

                        <span className="transition-transform duration-200 group-hover:translate-x-0.5">
                            {tabs.buttonName}
                        </span>
                    </span>
                </button>
            ))}
        </>
    );
}