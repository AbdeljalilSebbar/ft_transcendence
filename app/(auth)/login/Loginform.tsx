"use client"

import Input from "@/components/ui/input";
import PasswordInput from "@/components/ui/passwordInput";
import Toast from "@/components/ui/Toast";
import { LoginSchema } from "@/validations/auth.schema";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Mail, Lock, ArrowRight, Loader2 } from "lucide-react";
import { createPortal } from "react-dom";
import Button from "@/components/ui/button";
import IconButton from "@/components/ui/IconButton";

export default function LoginForm() {
    const [email, setemail] = useState("");
    const [password, setpassword] = useState("");
    const [emailerror, setemailerror] = useState("");
    const [passworderror, setpassworderror] = useState("");
    const [error, setError] = useState("");
    const [isloading, setIsloading] = useState(false);
    const router = useRouter();
    const [seccuss, setSeccuss] = useState("");

    async function formSubmithandler(e: React.FormEvent) {
        e.preventDefault();
        setIsloading(true);
        const result = LoginSchema.safeParse({ email, password });
        if (!result.success) {
            const fielderrors = result.error.flatten().fieldErrors;

            setemailerror(fielderrors.email?.[0] || "");
            setpassworderror(fielderrors.password?.[0] || "");
            setIsloading(false);
            return;
        }
        try {

            const res = await fetch('/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password, redirect: false }),
            });

            const data = await res.json();
            if (res.ok) {
                setSeccuss("login successfuly");
                if (data.twoFauth) {
                    router.push(`/verify-2fa?challengeId=${encodeURIComponent(email)}`);
                    return;
                }
                window.location.href = data.redirectTo || "/dashboard";
            } else {
                setError(data.error || 'Login failed');
                setIsloading(false);
                return;
            }
        } catch {
            setError('Network error. Please try again.');
        } finally {
            setIsloading(false);
        }

        setemailerror("");
        setpassworderror("");
        setError("");
        setIsloading(false);
    }
    async function handlergoogleprovider() {
        setIsloading(true);
        try {
            const res = await fetch('/api/auth/providers', {
                method: 'POST',
            });
            const data = await res.json();
            if (data.url) {
                window.location.href = data.url;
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
                        type="email"
                        id="email"
                        placeholder="name@example.com"
                        value={email}
                        onChange={(e) => setemail(e.target.value)}
                        disabled={isloading}
                        lefticon={<Mail className="w-4 h-4 text-gray-400" strokeWidth={1.8} />}
                    />
                </div>

                <div className="flex flex-col mb-4">
                    <div className="flex items-center justify-between mb-1.5 pl-0.5">
                        <label htmlFor="password" className="text-xs font-semibold text-gray-700 tracking-wide">
                            Password
                        </label>
                    </div>
                    <PasswordInput
                        error={passworderror}
                        id="password"
                        placeholder="Enter your password"
                        value={password}
                        onChange={(e) => setpassword(e.target.value)}
                        disabled={isloading}
                        lefticon={<Lock className="w-4 h-4 text-gray-400" strokeWidth={1.8} />}
                    />
                </div>

                <Button
                    type="submit"
                    disabled={isloading}
                    className="w-full mb-3 flex flex-row gap-2 rounded-xl text-gray-700 font-medium text-sm h-11"
                >
                    <span>Sign In</span>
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
                    className="w-full flex flex-row rounded-xl text-gray-700 font-medium text-sm h-11 !border-gray-200/90"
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
            {typeof document !== "undefined" &&
                createPortal(
                    <>
                        {error && (
                            <Toast
                                status="failure"
                                title="Sign In Failed"
                                message={error}
                                onClose={() => setError("")}
                            />
                        )}
                        {seccuss && (
                            <Toast
                                status="success"
                                title="Success"
                                message={seccuss}
                                onClose={() => setSeccuss("")}
                            />
                        )}
                    </>,
                    document.body
                )}
        </>
    );
}
