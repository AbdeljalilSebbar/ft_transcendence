"use client";

import Alert from "@/components/ui/alert";
import Button from "@/components/ui/button";
import Input from "@/components/ui/input";
import Toast from "@/components/ui/Toast";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import  Image  from "next/image";
import { createPortal } from "react-dom";
import { verifyOtpSchema } from "@/validations/auth.schema";

function Verify2FAPage() {
    const [code, setCode] = useState("");
    const [codeError, setCodeError] = useState("");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    const router = useRouter();
    const searchParams = useSearchParams();

    const email = searchParams.get("challengeId");

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setCodeError("");
        setError("");

        if (!email) {
            setError("Missing email session. Please log in again.");
            return;
        }
        const parscing_code = verifyOtpSchema.safeParse({code});
        if (!parscing_code.success) {
            setCodeError("Please 2222enter a valid verification code.");
            return;
        }

        setIsLoading(true);

        try {
            const res = await fetch('/api/auth/verify-2fa', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, code }),
            });
            const data = await res.json();

            if (res.ok)
            {
                setSuccess("Verification successful!");
                if (data.redirectTo === "/complete-info") {
                    router.push("/complete-info");
                } else {
                    router.push("/dashboard");
                }
                router.refresh();
            }
            else
            {
                setError(data.error || "Invalid or expired code.");
                setIsLoading(false);
            }
        } catch (err) {
            setError("Network error. Please try again.");
            setIsLoading(false);
        }
    }

    useEffect(() => {
        if (error || success) {
            const timer = setTimeout(() => {
                setError("");
                setSuccess("");
            }, 3000);
            return () => clearTimeout(timer);
        }
    }, [error, success]);

    return (
        <section className="min-h-screen w-full flex flex-col justify-center items-center py-8 sm:py-12 px-4 relative overflow-hidden bg-[#fafafc]">
            <div className="w-full max-w-[420px] bg-white rounded-3xl p-7 sm:p-9 shadow-[0_10px_40px_-10px_rgba(47,43,61,0.08)] border border-gray-100/90 relative backdrop-blur-xl">
            <div className="relative w-13 h-13 rounded-2xl overflow-hidden bg-gradient-to-tr from-[#7367f0] to-[#8f85f3] shadow-lg shadow-[#7367f0]/25 mx-auto mb-4.5">
                <Image
                    src="/logo/NataalmoEducationCommunityLogo.png" 
                    alt="logo"
                    fill
                    sizes="52px"
                    className="w-6 h-6"
                    loading="eager"
                />
            </div>
            <form onSubmit={handleSubmit} className="w-full max-w-md mx-auto">
                <div className="mb-4 text-center">
                <h1 className="font-bold text-2xl sm:text-[25px] text-gray-900 tracking-tight text-center">
                    Two-Factor Authentication
                </h1>
                <p className="text-xs sm:text-sm text-gray-500 text-center mt-1.5 mb-6 font-normal">
                    Enter the verification code sent to <span className="font-semibold">{email || "your email"}</span>
                </p>
                </div>

                <div className="flex flex-col mb-4">
                    <label htmlFor="code" className="text-xs font-semibold text-gray-700 tracking-wide mb-1.5 pl-0.5">
                        Verification Code
                    </label>
                    <Input
                        autoFocus
                        id="code"
                        type="number"
                        maxLength={6}
                        placeholder="Enter 6-digit code"
                        value={code}
                        error={codeError}
                        onChange={(e) => setCode(e.target.value)}
                        disabled={isLoading}
                    />
                </div>

                <Button loading={isLoading} className="w-full mb-3 rounded-xl">
                    Verify Code
                </Button>
                {typeof document !== "undefined" && 
                    createPortal(
                        <>
                        {error && <Toast title="2FA" message={error} status="error"></Toast>}
                        {success && <Toast title="2FA" message={success} status="success"></Toast>}</>
                        , document.body)
                }
            </form>
            </div>
        </section>
    );
}



export default function Verify2FAForm() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
      <Verify2FAPage />
    </Suspense>
  );
}