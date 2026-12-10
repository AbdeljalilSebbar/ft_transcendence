interface AvatarProps {
    firstName: string;
    lastName?: string;
    width: string;
    height: string;
    textSize: string;
    online?: boolean;
    onlineDotButtom?: string;
    onlineDotRight?: string;
}

export default function Avatar({ firstName, lastName, width, height, textSize, onlineDotButtom, onlineDotRight, online = false }: AvatarProps) {
    const firstInitial = firstName?.trim()?.[0]?.toUpperCase() ?? "?";
    const lastInitial = lastName?.trim()?.[0]?.toUpperCase();
    return (
        <div className="relative inline-block">
            <div
                className={`${width} ${height} rounded-full relative overflow-hidden shrink-0 border-4 border-white bg-primary`}
            >

                <span className={`absolute inset-0 flex items-center justify-center text-white font-semibold ${textSize}`}>
                    {firstInitial}
                    {lastInitial}
                </span>
            </div>

            {online && (
                <div className={`${(onlineDotButtom || onlineDotRight) ? `${onlineDotButtom} ${onlineDotRight} h-3 w-3` : "bottom-0 right-0 h-3 w-3"} absolute  rounded-full bg-success ring-2 ring-white`} />
            )}

        </div>
    );
}