
interface skill {
    SkillName: string;
    SkillRate: number;
    YearSkillEx: number;
    onRemove: (skillName: string) => void;
}

export default function SkillForm({ SkillName, SkillRate, YearSkillEx, onRemove }: skill) {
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
        <div className="w-full
        relative
        overflow-hidden
        rounded-2xl
        border
        border-[#eeeef1]
        bg-white
        p-[22px]
        transition-[transform,box-shadow,border-color]
        duration-450
        ease-in-out
        hover:-translate-y-1
        hover:border-[#ddd9ff]
        hover:shadow-[0_8px_25px_rgba(47,43,61,0.10)]
        before:absolute
        before:left-0
        before:top-0
        before:h-full
        before:w-[4px]
        before:origin-bottom
        before:scale-y-0
        before:bg-[#7367f0]
        before:transition-transform
        before:duration-400
        before:ease-in-out
        hover:before:scale-y-100">
            <span className="absolute right-5.5 top-3 text-red-600 cursor-pointer" onClick={() => onRemove(SkillName)}>
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 32 32">
                    <path d="M0 0h32v32H0z" fill="none" />
                    <path fill="currentColor" d="M17.414 16L26 7.414L24.586 6L16 14.586L7.414 6L6 7.414L14.586 16L6 24.586L7.414 26L16 17.414L24.586 26L26 24.586z" />
                </svg>
            </span>
            <div className="flex justify-between items-center mb-6 mt-[16px]">

                <div className="flex items-center gap-2">

                    <div>

                        <div className="text-[15px] font-bold text-[#3d394b]">
                            {SkillName.charAt(0).toUpperCase() + SkillName.slice(1)}
                        </div>

                    </div>

                </div>


                <span className="text-[11px] font-bold py-[5px] px-[9px] rounded-[6px] bg-[#f5f4ff] text-[#7367f0]">
                    {levelSkill}
                </span>

            </div>


            <div className="flex justify-between text-[12px] text-[#8f8b96] mb-[8px] ">

                <span>Proficiency</span>

                <span className="font-bold text-[#5f5a68]">
                    {percentage}%
                </span>

            </div>


            <div className="w-full h-[6px] bg-[#f0f0f2] rounded-2xl overflow-hidden">

                <div
                    className="h-full w-0 bg-[#7367f0] rounded-2xl transition-[width] duration-1000 ease-in"
                    style={{ width: `${percentage}%` }}>
                </div>

            </div>


            <div className="flex justify-between mt-[16px] text-[12px] text-[#9996a0]">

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