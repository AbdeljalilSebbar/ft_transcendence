"use client";

import { useEffect, useState } from "react";
import SessionSettingsData from "@/components/ui/profileSettings";
import ErrorPage from "@/components/ui/errorPage";
import SettingSkeleton from "@/components/ui/SettingSkeleton";

export default function SessionSettings() {
    const [data, setData] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(false);

    useEffect(() => {
        const getSettings = async () => {
            try {
                const response = await fetch("/api/settings", {
                    cache: "no-store",
                });

                if (!response.ok) {
                    throw new Error(`Request failed: ${response.status}`);
                }

                const result = await response.json();
                setData(result);
            } catch (error) {
                console.error("Settings fetch failed:", error);
                setError(true);
            } finally {
                setIsLoading(false);
            }
        };
        getSettings();
    }, []);

    if (isLoading) return <SettingSkeleton />;

    if (error || !data) return <ErrorPage />;

    return (
        <SessionSettingsData
            clientData={data.clientData}    
        />
    );
}
