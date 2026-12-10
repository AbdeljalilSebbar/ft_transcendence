import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";

interface EmptyProps {
    icon: React.ReactNode;
    errorMsg: string;
    errorDescription: string;
    linkToNav: string;
    hintMsg: string;
    profileOwner: boolean;
    navName: string;
}

export default function EmptyState({ icon, errorMsg, errorDescription, linkToNav, hintMsg, profileOwner, navName }: EmptyProps) {
    const router = useRouter();
    return (
        <div className="flex items-center justify-center">

            <div className="w-full max-w-[520px] text-center py-[48px]">

                <div className="w-[90px] h-[90px] mx-auto mb-7 flex items-center justify-center rounded-[24px] bg-[#f0f2f7] text-[#7367f0] relative">
                    {icon}
                </div>

                <h2 className="text-[24px] font-[650] tracking-[-0.3px] mb-[10px] text-[#2f2b3d]">{errorMsg}</h2>

                <p className="max-w-[400px] mx-auto my-0 text-[#6d6a7a] text-[15px] leading-[1.7] wrap-break-word whitespace-normal">
                    {errorDescription}
                </p>

                {profileOwner && (
                    <>
                        <a href={linkToNav ? `${linkToNav}` : undefined}>
                            <button
                                className="mt-7 inline-flex items-center gap-[9px] px-5 py-[11px] border-0 rounded-lg bg-primary text-white text-sm font-semibold cursor-pointer shadow-[0_4px_12px_rgba(115,103,240,0.25)] transition-all duration-200 ease-in-out hover:bg-primary-hover hover:-translate-y-px hover:shadow-[0_6px_16px_rgba(115,103,240,0.3)] active:translate-y-0"
                                id="createSessionBtn">
                                <Plus className="w-4 h-4 stroke-[2.2]" />
                                {navName}
                            </button>
                        </a>
                        <p className="mt-[18px] text-[12px] text-[#9a97a6]">
                            {hintMsg}
                        </p>
                    </>
                )}
            </div>

        </div>
    );
}