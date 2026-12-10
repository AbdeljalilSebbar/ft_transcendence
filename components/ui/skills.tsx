"use client";

interface SkillProps {
    SkillName: string;
    SkillRate: number;
    YearSkillEx: number;
}

export default function Skill({ SkillName, SkillRate, YearSkillEx }: SkillProps) {
    const percentage = SkillRate * 20;
    let levelSkill = "Advanced";
    switch (SkillRate) {
        case 1:
            levelSkill = "Beginner";
            break;
        case 2:
            levelSkill = "Beginner";
            break;
        case 3:
            levelSkill = "Intermediate";
            break;
        case 4:
            levelSkill = "Advanced";
            break;
        case 5:
            levelSkill = "Expert";
            break;
    }
    return (
        <div className="w-full">
            <div className="flex justify-between items-center mb-1">
                <div className="flex items-center gap-2">
                    <div>
                        <div className="text-[15px] font-bold text-text max-w-64 truncate">
                            {SkillName.charAt(0).toUpperCase() + SkillName.slice(1)}
                        </div>
                    </div>
                </div>
                <span
                    className="
						rounded-md
						bg-[#7367f0]/10
						px-2.5 py-1
						text-[12px]
						font-bold
						text-primary
					"
                >
                    {percentage}%
                </span>
            </div>
            <div className="relative h-[7px] w-full overflow-hidden rounded-full bg-[#f0f0f2]">
                <div
                    className="
						h-full rounded-full
						bg-gradient-to-r
						from-primary
						to-[#8f85f5]
						transition-[width]
						duration-1000
						ease-out
						shadow-[0_0_8px_rgba(115,103,240,0.25)]
					"
                    style={{ width: `${percentage}%` }}
                />
            </div>
            <div className="flex justify-between mt-[5px] text-[12px] text-[#9996a0]">
                <span className="text-[12px] text-[#9996a0]">
                    Rating{" "}
                    <span className="font-semibold text-[#66616f]">
                        {SkillRate}/5
                    </span>
                </span>
                <span className="text-[12px] text-[#9996a0]">
                    <span className="font-semibold text-[#66616f]">
                        {YearSkillEx}
                    </span>{" "}
                    {YearSkillEx === 1 ? "year" : "years"} experience
                </span>
            </div>
        </div>
    )
}