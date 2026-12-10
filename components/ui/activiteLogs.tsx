import { useEffect, useState } from "react";
import {
    Pencil,
    Plus,
    RefreshCw,
    Trash2,
    LogIn,
    LogOut,
    Activity,
    LucideIcon,
} from "lucide-react";

interface LogsData {
    action: string;
    title: string;
    createdAt: string;
    description: string;
    entityType: string;
}

export default function ActivityLogs({
    action,
    title,
    createdAt,
    description,
    entityType,
}: LogsData) {

    const actionStyles: Record<string, {
        bg: string;
        text: string;
        border: string;
        icon: LucideIcon;
    }> = {
        UPDATE_PROFILE: {
            bg: "bg-purple-50",
            text: "text-purple-600",
            border: "border-purple-400",
            icon: Pencil,
        },
        CREATE_SESSION: {
            bg: "bg-blue-50",
            text: "text-blue-600",
            border: "border-blue-400",
            icon: Plus,
        },
        UPDATE_SESSION: {
            bg: "bg-amber-50",
            text: "text-amber-600",
            border: "border-amber-400",
            icon: RefreshCw,
        },
        DELETE_SESSION: {
            bg: "bg-red-50",
            text: "text-red-600",
            border: "border-red-400",
            icon: Trash2,
        },
        JOIN_SESSION: {
            bg: "bg-green-50",
            text: "text-green-600",
            border: "border-green-400",
            icon: LogIn,
        },
        LEAVE_SESSION: {
            bg: "bg-orange-50",
            text: "text-orange-600",
            border: "border-orange-400",
            icon: LogOut,
        },
    };

    const style = actionStyles[action] ?? {
        bg: "bg-gray-50",
        text: "text-gray-500",
        border: "border-gray-300",
        icon: Activity,
    };
    const [formattedDate, setFormattedDate] = useState("");
    const [formattedDay, setFormattedDay] = useState("");

    useEffect(() => {
        const date = new Date(createdAt);

        setFormattedDate(
            new Intl.DateTimeFormat("en-US", {
                timeZone: "Africa/Casablanca",
                month: "short",
                day: "numeric",
                year: "numeric",
                hour: "numeric",
                minute: "2-digit",
            }).format(date)
        );

        setFormattedDay(
            new Intl.DateTimeFormat("en-US", {
                timeZone: "Africa/Casablanca",
                month: "short",
                day: "numeric",
                year: "numeric",
            }).format(date)
        );
    }, [createdAt]);

    function changeStyleOfTitle(action: string, textTitle: string) {
        const actionText: Record<string, string> = {
            CREATE_SESSION: "Created",
            UPDATE_SESSION: "Updated",
            DELETE_SESSION: "Deleted",
            JOIN_SESSION: "Joined",
            LEAVE_SESSION: "Leaved",
        };
        if (action !== "UPDATE_PROFILE") {

            return (
                <>
                    Session{" "}<span className="font-bold">{textTitle}</span>{" "} {actionText[action]}
                </>
            );
        }
        if (action === "UPDATE_PROFILE") {
            if (textTitle.includes("avatar URL")) {
                textTitle = "Updated profile picture";
            }
            else if (textTitle.includes("cover URL")) {
                textTitle = "Updated cover photo";
            }
            else {
                textTitle = "Updated profile information";
            }
        }
        return textTitle;
    }

    return (
        <div className={`group truncate overflow-auto relative flex gap-4 rounded-2xl border border-l-4 ${style.border} bg-white p-4 shadow-[0_2px_10px_rgba(47,43,61,0.06)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_6px_20px_rgba(47,43,61,0.10)]`}>
            <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${style.bg} ${style.text} transition-transform duration-200 group-hover:scale-110 shadow-2xs`}>
                <style.icon className="w-5 h-5" strokeWidth={2} />
            </div>
            <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-4">
                    <div>
                        <h3 className="text-[13px] font-semibold text-[#2d465e]">
                            {title.replaceAll("_", " ")}
                        </h3>
                    </div>

                    <span className="block max-lg:hidden whitespace-nowrap text-[11px] text-[#9999a3]">
                        {formattedDate}
                    </span>
                    <span className="hidden max-lg:block whitespace-nowrap text-[11px] text-[#9999a3]">
                        {formattedDay}
                    </span>
                </div>
                <div>
                    <p className="mt-1 text-[13px] leading-5 text-[#777783] wrap-break-word whitespace-normal">
                        {changeStyleOfTitle(action, description)}
                    </p>
                </div>
                <div className="mt-3 flex items-center gap-2">
                    <span className={`rounded-md px-2 py-1 text-[10px] font-semibold uppercase tracking-wide ${style.bg} ${style.text}`}>
                        {entityType}
                    </span>
                    <span className="text-[10px] text-gray-300">
                        •
                    </span>
                    <span className="text-[10px] font-medium text-gray-400">
                        {action.replaceAll("_", " ")}
                    </span>
                </div>
            </div>
        </div>
    );
}
