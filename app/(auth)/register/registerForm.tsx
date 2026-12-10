"use client"

import Checkbox from "@/components/ui/checkbox";
import Input from "@/components/ui/input";
import PasswordInput from "@/components/ui/passwordInput";
import Toast from "@/components/ui/Toast";
import { RegisterSchema } from "@/validations/auth.schema";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Mail, Lock, ShieldCheck, ArrowRight, Loader2 } from "lucide-react";
import { createPortal } from "react-dom";
import IconButton from "@/components/ui/IconButton";
import Button from "@/components/ui/button";

export default function RegisterPage() {
    const [password, setpassword] = useState("");
    const [email, setEmail] = useState("");
    const [emailerror, setemailerror] = useState("");
    const [passworderror, setpassworderror] = useState("");
    const [confirmepassword, setConfimepassword] = useState("");
    const [confirmepassworderror, setConfimepassworderror] = useState("");
    const router = useRouter();
    const [error, setError] = useState("");
    const [isloading, setIsloading] = useState(false);
    const [acceptedTerms, setAcceptedTerms] = useState(false);
    const [termserror, settermserror] = useState("");

    async function formSubmithandler(e: React.FormEvent) {
        e.preventDefault();
        setIsloading(true);
        settermserror("");

        const result = RegisterSchema.safeParse({ password, email });
        if (!result.success) {
            const fielderrors = result.error.flatten().fieldErrors;
            setemailerror(fielderrors.email?.[0] || "");
            setpassworderror(fielderrors.password?.[0] || "");
            setIsloading(false);
            return;
        }
        if (!acceptedTerms) {
            settermserror("You must agree to the Terms of Service and Privacy Policy.");
            setemailerror("");
            setpassworderror("");
            setIsloading(false);
            return;
        }
        if (password !== confirmepassword) {
            setConfimepassworderror("wrong password");
            setemailerror("");
            setpassworderror("");
            setIsloading(false);
            return;
        }
        try {

            const res = await fetch('/api/auth/send-register-otp', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password, acceptedTerms }),
            });

            if (res.ok) {
                setIsloading(false);
                router.replace(`/verify-email?challengeId=${encodeURIComponent(email)}`);
            } else {
                const data = await res.json();
                setError(data.error || 'Registration failed');
                setIsloading(false);
                return;
            }
        }
        catch (error: any) {
            setError("register submit error")
            setIsloading(false);
        }
    }

    async function handlergoogleprovider() {
        setIsloading(true);
        if (!acceptedTerms) {
            settermserror("You must agree to the Terms of Service and Privacy Policy.");
            setIsloading(false);
            return;
        }
        try {

            const res = await fetch('/api/auth/providers', {
                method: 'POST',
            });
            setIsloading(false);
            const data = await res.json();

            if (data.url) {
                window.location.replace(data.url);
            } else {
                setError(data.error || "Something went wrong");
                setIsloading(false);
            }
        } catch (err) {
            setError("Network error");
            setIsloading(false);
        }
    }

    return (
        <>
            <form onSubmit={formSubmithandler} className="w-full">
                <div className="flex flex-col mb-4">
                    <label htmlFor="email" className="text-xs font-semibold text-gray-700 tracking-wide mb-1.5 pl-0.5">
                        Email address
                    </label>
                    <Input
                        error={emailerror}
                        value={email}
                        type="email"
                        id="email"
                        placeholder="name@example.com"
                        onChange={(e) => setEmail(e.target.value)}
                        disabled={isloading}
                        lefticon={<Mail className="w-4 h-4 text-gray-400" strokeWidth={1.8} />}
                    />
                </div>

                <div className="flex flex-col mb-4">
                    <label htmlFor="password" className="text-xs font-semibold text-gray-700 tracking-wide mb-1.5 pl-0.5">
                        Password
                    </label>
                    <PasswordInput
                        error={passworderror}
                        id="password"
                        placeholder="Create a password"
                        value={password}
                        onChange={(e) => setpassword(e.target.value)}
                        disabled={isloading}
                        lefticon={<Lock className="w-4 h-4 text-gray-400" strokeWidth={1.8} />}
                    />
                </div>

                <div className="flex flex-col mb-4">
                    <label htmlFor="Confirme" className="text-xs font-semibold text-gray-700 tracking-wide mb-1.5 pl-0.5">
                        Confirm Password
                    </label>
                    <PasswordInput
                        error={confirmepassworderror}
                        id="Confirme"
                        placeholder="Re-enter your password"
                        value={confirmepassword}
                        onChange={(e) => setConfimepassword(e.target.value)}
                        disabled={isloading}
                        lefticon={<ShieldCheck className="w-4 h-4 text-gray-400" strokeWidth={1.8} />}
                    />
                </div>

                <div className="mt-2 mb-4">
                    <Checkbox
                        name="acceptedTerms"
                        checked={acceptedTerms}
                        onChange={(e) => {
                            setAcceptedTerms(e.target.checked);
                            if (e.target.checked) settermserror("");
                        }}
                    >
                        <span className="cursor-pointer text-xs sm:text-[13px] text-gray-600 leading-snug select-none">
                            I agree to the{" "}
                            <a
                                href="/terms"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="font-medium text-primary underline underline-offset-4 hover:text-primary-hover"
                            >
                                Terms of Service
                            </a>{" "}
                            and{" "}
                            <a
                                href="/privacy"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="font-medium text-primary underline underline-offset-4 hover:text-primary-hover"
                            >
                                Privacy Policy
                            </a>
                            .
                        </span>
                    </Checkbox>

                    {termserror && (
                        <p id="terms-error" className="mt-1.5 text-xs text-danger pl-6">
                            {termserror}
                        </p>
                    )}
                </div>

                <Button
                    type="submit"
                    disabled={isloading}
                    className="w-full mb-3 flex flex-row gap-2 rounded-xl text-gray-700 font-medium text-sm h-11"
                >
                    <span>Create Account</span>
                </Button>
                <div className="relative my-6 flex items-center justify-center">
                    <div className="border-t border-gray-200/80 w-full" />
                    <span className="absolute bg-white px-3 text-[11px] font-medium uppercase tracking-wider text-gray-400">
                        or continue with
                    </span>
                </div>

                <IconButton
                    variant="secondary"
                    type="button"
                    onClick={handlergoogleprovider}
                    disabled={isloading}
                    className="w-full flex flex-row rounded-xl text-gray-700 font-medium text-sm h-11"
                >
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 48 48"
                        aria-hidden="true"
                        className="h-4.5 w-4.5 shrink-0"
                    >
                        <path
                            fill="#EA4335"
                            d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 3.16 13.22l7.98 6.19C13.03 13.72 18.13 9.5 24 9.5Z"
                        />
                        <path
                            fill="#4285F4"
                            d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.75 7.18l7.73 6C44.42 37.98 46.98 31.8 46.98 24.55Z"
                        />
                        <path
                            fill="#FBBC05"
                            d="M11.14 28.59A14.4 14.4 0 0 1 10.36 24c0-1.59.27-3.14.78-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.87.93 7.52 3.16 10.78l7.98-6.19Z"
                        />
                        <path
                            fill="#34A853"
                            d="M24 48c6.48 0 11.94-2.13 15.92-5.8l-7.73-6c-2.15 1.45-4.91 2.3-8.19 2.3-5.87 0-10.97-4.22-12.86-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z"
                        />
                    </svg>
                    <span className="ml-2">Google</span>
                </IconButton>
            </form>
            {typeof document !== "undefined" && createPortal(
                <>
                    {error && (
                        <Toast
                            status="failure"
                            title="Registration Failed"
                            message={error}
                            onClose={() => setError("")}
                        />
                    )}
                </>
                , document.body)}
        </>
    );
}
