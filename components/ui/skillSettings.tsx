import { optionSkills } from "@/lib/skillsList";
import { SkillValidationSchema } from "@/lib/utils";
import { useState, useRef, useEffect } from "react";
import Select from "./Select";
import SkillsForm from "./skillsForm";
import { useRouter } from 'next/navigation';
import Toast from "./Toast";

type skillIdantite = {
    skillName: string;
    proficiencyStars: number;
    YearsOfExperience: number;
};

export default function skillSettings() {
    const [clientSkills, setClientSkills] = useState<skillIdantite[]>([]);
    const getSkills = async () => {
        try {
            const response = await fetch("/api/settings/updateSkill", {
                method: "GET",
            });
            if (!response.ok)
                throw new Error("Field to get your skills");
            const data = await response.json();
            setClientSkills(data.clientSkills);
        } catch (error) {
            console.error("Error fetching skills:", error);
        }
    };

    useEffect(() => {
        getSkills();
    }, []);

    const router = useRouter();
    const [responseErrorSkill, setResponseErrorSkill] = useState<{
        title: string;
        msg: string;
        status: boolean;
    }>({
        title: "",
        msg: "",
        status: false,
    });
    const yearExperience = useRef<HTMLInputElement>(null);
    const [skillError, setSkillError] = useState({
        skillNameCheck: "",
        yearExperienceCheck: "",
        skillRateCheck: "",
    });
    const [skillData, setSkillData] = useState({
        skillNameData: "",
        yearExperienceData: 0,
        skillRateData: 0,
    });
    const [selectedSkill, setSelectedSkill] = useState<string | null>(null);
    const [skillRating, setSkillRating] = useState(0);
    const [showResponse, setShowResponse] = useState(false);

    const reviewInputsSkills = (e: React.MouseEvent<HTMLButtonElement>): typeof skillData | null => {
        e.preventDefault();
        const skillName = skillData.skillNameData.trim();
        const yearValue = yearExperience.current?.value.trim() ?? "";
        const years = yearValue === "" ? NaN : Number(yearValue);
        const rate = skillRating;
        const skillObject = {
            ...skillData,
            skillNameData: skillName,
            yearExperienceData: years,
            skillRateData: rate,
        };
        const skillSchema = SkillValidationSchema.safeParse({
            skillName: skillObject.skillNameData,
            years: skillObject.yearExperienceData,
            rate: skillObject.skillRateData,
        });
        const mapSkillErrors = (fieldErrors: Record<string, string[] | undefined>) => ({
            skillNameCheck: fieldErrors.skillName?.[0] ?? "",
            yearExperienceCheck: fieldErrors.years?.[0] ?? "",
            skillRateCheck: fieldErrors.rate?.[0] ?? "",
        });
        if (!skillSchema.success) {
            setSkillError(prev => ({
                ...prev,
                ...mapSkillErrors(
                    skillSchema.error.flatten().fieldErrors
                ),
            }));
            return null;
        }
        setSkillError({
            skillNameCheck: "",
            yearExperienceCheck: "",
            skillRateCheck: "",
        });
        return skillObject;
    };

    useEffect(() => {
        if (responseErrorSkill.msg) {
            setShowResponse(true);

            const timer = setTimeout(() => {
                setShowResponse(false);
            }, 4500);

            return () => clearTimeout(timer);
        }
    }, [responseErrorSkill]);

    const handleSaveskill = async (e: React.MouseEvent<HTMLButtonElement>) => {
        e.preventDefault();
        const nextSkill = reviewInputsSkills(e);
        if (!nextSkill) {
            return;
        }
        const formData = new FormData();
        formData.append("skillName", nextSkill.skillNameData);
        formData.append("yearsExp", String(nextSkill.yearExperienceData));
        formData.append("skillRate", String(nextSkill.skillRateData));
        const response = await fetch("/api/settings/updateSkill", {
            method: "POST",
            body: formData,
        });
        const result = await response.json();
        if (!response.ok || !result.success) {
            setResponseErrorSkill(() => ({
                title: result.title,
                msg: result.message,
                status: result.success
            }));
            await getSkills();
            return;
        }
        if (response.ok && result.success) {
            router.refresh();
            await getSkills();
            setResponseErrorSkill(() => ({
                title: result.title,
                msg: result.message,
                status: result.success
            }));
            setSkillData(() => ({
                skillNameData: "",
                yearExperienceData: 0,
                skillRateData: 0,
            }));
            setSelectedSkill(null);
            setSkillRating(0);
            yearExperience.current!.value = "";
        }
    };

    const handleRemoveSkill = async (skillName: string) => {
        if (skillName.length === 0 || skillName === null) {
            return;
        }
        const formData = new FormData();
        formData.append("skill", skillName);
        const response = await fetch("/api/settings/removeSkill", {
            method: "POST",
            body: formData,
        });
        const result = await response.json();
        if (!response.ok || !result.success) {
            await getSkills();
            setResponseErrorSkill((prev) => ({
                ...prev,
                msg: result.message,
                status: result.success
            }));
            return;
        }
        if (response.ok) {
            router.refresh();
            await getSkills();
            setResponseErrorSkill((prev) => ({
                ...prev,
                msg: result.message,
                status: result.success
            }));
        }
    };
    useEffect(() => {
        if (selectedSkill !== null) {
            setSkillData((prev) => ({
                ...prev,
                skillNameData: selectedSkill
            }));
        }
    }, [selectedSkill]);
    const checkIsSelectedOption = (skill: string): boolean => {
        return clientSkills.some(
            (usedSkill: typeof clientSkills[number]) =>
                usedSkill.skillName.toLowerCase() === skill.toLowerCase()
        );
    };
    return (
        <div>
            <div className="">
                {showResponse && responseErrorSkill.msg && (
                    <Toast title={responseErrorSkill.title} message={responseErrorSkill.msg} status={responseErrorSkill.status === true ? "success" : "failure"} />
                )}
                <div className="relative w-full">
                    <div className="text-black rounded-3xl p-6 skill_from">
                        <div className="mb-6">
                            <h1 className="text-3xl font-bold mb-2">Add New Skill</h1>
                            <p className="text-slate-400 text-sm">
                                Add a skill and tell us how experienced you are.
                            </p>
                        </div>
                        <form id="skillForm" className="space-y-6 profile_form">
                            <div className="flex flex-wrap">
                                <div className="w-[50%]">
                                    <label className="block mb-1 text-[14px] font-semibold text-gray-700" htmlFor="skillName">Skill Name:</label>
                                    <Select
                                        selectOptions={optionSkills.map((skill) => ({
                                            optionName: skill,
                                            disabled: checkIsSelectedOption(skill)
                                        }))}
                                        label={selectedSkill || "e.g. JavaScript"}
                                        clickOption={setSelectedSkill}
                                        selectId="skillName"
                                        listSizeHeight="max-h-62.5"
                                        errorStatus={skillError.skillNameCheck ? "border-red-500" : ""}
                                    />
                                    {skillError.skillNameCheck && (<div className="text-red-500 text-sm mt-1">{skillError.skillNameCheck}</div>)}
                                </div>
                                <div className="w-[50%] px-4 years_expre">
                                    <label className="block mb-1 text-[14px] font-semibold text-gray-700" htmlFor="experience">Years of Experience:</label>
                                    <input
                                        ref={yearExperience}
                                        id="experience"
                                        type="number"
                                        min="0"
                                        max="50"
                                        step="0.5"
                                        placeholder="e.g. 2"
                                        className={`${skillError.yearExperienceCheck ? "border-red-500" : ""} block w-full px-3.75 py-[0.426rem] text-[0.9375rem] font-normal leading-relaxed text-[#444050] appearance-none bg-transparent bg-clip-padding border border-[color-mix(in_sRGB,#2f2b3d_22%,#ffffff)] rounded-md transition-all duration-200 ease-in-out hover:border-gray-700 focus:border-[#7367f0] focus:shadow-[0_0_0_2px_rgba(115,103,240,0.2)] focus:outline-none`}
                                        onChange={(e) => {
                                            setSkillData((prev) => ({
                                                ...prev,
                                                yearExperienceData: parseFloat(e.target.value),
                                            }));
                                        }}
                                    />
                                    {skillError.yearExperienceCheck && (<div className="text-red-500 text-sm mt-1">{skillError.yearExperienceCheck}</div>)}
                                </div>
                            </div>
                            <div>
                                <label className="text-gray-700 block text-sm font-semibold mb-3">
                                    Rate Your Skill
                                </label>
                                <div
                                    id="stars"
                                    className="flex gap-2"
                                >
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <button
                                            key={star}
                                            type="button"
                                            onClick={() => {
                                                setSkillRating(star);
                                                setSkillData((prev) => ({
                                                    ...prev,
                                                    skillRateData: star,
                                                }));
                                            }}
                                            className={`text-4xl transition hover:scale-110 ${star <= skillRating
                                                ? "text-yellow-400"
                                                : "text-slate-600 hover:text-yellow-400"
                                                }`}
                                        >
                                            ★
                                        </button>
                                    ))}
                                </div>
                                <p className="text-sm text-slate-500 mt-2">
                                    {skillError.skillRateCheck ? (
                                        <span className="text-red-500 text-sm">
                                            {skillError.skillRateCheck}
                                        </span>
                                    ) : skillRating > 0 ? (
                                        `Skill level: ${skillRating}/5`
                                    ) : (
                                        "Choose your skill level"
                                    )}
                                </p>
                            </div>
                            <button
                                type="submit"
                                className="text-white w-full py-4 rounded-xl bg-linear-to-r from-violet-600 to-cyan-500 font-bold hover:from-violet-500 hover:to-cyan-400 hover:-translate-y-0.5 transition shadow-lg shadow-violet-500/20"
                                onClick={(e) => {
                                    handleSaveskill(e);
                                }}
                            >
                                + Add Skill
                            </button>
                        </form>
                    </div>
                    <hr className="mx-6 my-6 border-gray-400 separate_line_skill" />
                    <div className="p-6 skill_from_review">
                        <p className="text-xs uppercase tracking-widest text-slate-500 mb-4">
                            Live Preview
                        </p>
                        <div className="display_component skills_rev gap-5">
                            {clientSkills && clientSkills.map((skill: typeof clientSkills[number]) => (
                                <SkillsForm
                                    key={skill.skillName}
                                    SkillName={skill.skillName}
                                    SkillRate={skill.proficiencyStars}
                                    YearSkillEx={skill.YearsOfExperience}
                                    onRemove={handleRemoveSkill}
                                />
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}