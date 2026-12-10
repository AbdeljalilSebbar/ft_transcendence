"use client";

import Link from "next/link";
import LoginForm from "./Loginform";
import { Sparkles } from "lucide-react";
import Image from "next/image";

export default function Login() {
    return (
        <section className="min-h-screen w-full flex flex-col justify-center items-center py-8 sm:py-12 px-4 relative overflow-hidden bg-[#fafafc]">

            <div className="w-full max-w-[420px] bg-white rounded-3xl p-7 sm:p-9 shadow-[0_10px_40px_-10px_rgba(47,43,61,0.08)] border border-gray-100/90 relative backdrop-blur-xl">

            <div className="relative w-13 h-13 rounded-2xl overflow-hidden bg-gradient-to-tr from-[#7367f0] to-[#8f85f3] shadow-lg shadow-[#7367f0]/25 mx-auto mb-4.5">
                <Image
                    src="/logo/NataalmoEducationCommunityLogo.png" 
                    loading="eager"
                    alt="logo"
                    fill
                    sizes="52px"
                    className="w-6 h-6"
                    
                />
            </div>
                <h1 className="font-bold text-2xl sm:text-[25px] text-gray-900 tracking-tight text-center">
                    Welcome Back
                </h1>
                <p className="text-xs sm:text-sm text-gray-500 text-center mt-1.5 mb-6 font-normal">
                    Enter your details to access your account
                </p>

                <LoginForm />

                <p className="mt-6 pt-5 border-t border-gray-100 text-center text-xs sm:text-sm text-gray-500">
                    Don&apos;t have an account?
                    <Link
                        href="/register"
                        className="ml-1.5 font-semibold text-primary hover:text-primary-hover transition-colors hover:underline"
                    >
                        Create an account
                    </Link>
                </p>
            </div>
        </section>
    );
}
