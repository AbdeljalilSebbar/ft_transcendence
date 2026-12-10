"use client";

import Button from "@/components/ui/button";
import Input from "@/components/ui/input";
import Select from "@/components/ui/Select";
import Textarea from "@/components/ui/Textarea";
import Toast from "@/components/ui/Toast";
import countryCityDataJson from "@/public/data/coutry-data.json";
import { formSchema } from "@/validations/auth.schema";
import { UserStatusType } from "@prisma/client";
import { useRouter } from "next/navigation";
import { ChangeEvent, FormEvent, useEffect, useState } from "react";
import {
    User,
    AtSign,
    Calendar,
    Globe,
    MapPin,
    Navigation,
    Phone,
    Languages,
    GraduationCap,
    Briefcase,
    Sparkles,
    UserCheck,
    ArrowLeft,
    ArrowRight,
    Check,
} from "lucide-react";

export interface formdata {
    fname?: string;
    lname?: string;
    uname?: string;
    age?: number;
    country?: string;
    city?: string;
    address?: string;
    phoneNumber?: string;
    language?: string;
    institutionOrJob?: string;
    status?: UserStatusType;
    bio?: string;
}

export interface formdataerror {
    fname?: string;
    lname?: string;
    uname?: string;
    age?: string;
    country?: string;
    city?: string;
    address?: string;
    phoneNumber?: string;
    language?: string;
    institutionOrJob?: string;
    status?: string;
    bio?: string;
}

export default function CompletInfo() {
    const [current_step, setcurrent_step] = useState(0);
    const [disabledleft, setdisableddleft] = useState(true);
    const [disabledright, setdisableddright] = useState(false);
    const [servererrors, setservererros] = useState("");
    const [loading, setLoading] = useState(false);
    const route = useRouter();

    const initialErrors = {
        fname: "",
        lname: "",
        uname: "",
        age: "",
        country: "",
        city: "",
        address: "",
        phoneNumber: "",
        language: "",
        institutionOrJob: "",
        status: "",
        bio: "",
    };

    const [formdata, setformdata] = useState<formdata>({
        fname: "",
        lname: "",
        uname: "",
        age: 0,
        country: "",
        city: "",
        address: "",
        phoneNumber: "",
        language: "",
        institutionOrJob: "",
        status: UserStatusType.STUDENT,
        bio: "",
    });

    const [formerrors, setformerrors] = useState<formdataerror>(initialErrors);

    const STEP_MAP: Record<keyof formdata, number> = {
        fname: 0,
        lname: 0,
        uname: 0,
        age: 0,
        country: 1,
        city: 1,
        address: 1,
        phoneNumber: 1,
        language: 2,
        institutionOrJob: 2,
        status: 2,
        bio: 2,
    };

    const [selectedCountry, setSelectedCountry] = useState(true);
    const [cities, setCities] = useState<string[]>([]);

    const countryCityData: Record<string, string[]> = countryCityDataJson;
    const countries = Object.keys(countryCityData);

    async function moveleft() {
        setdisableddright(false);
        if (current_step - 1 >= 0) {
            setcurrent_step(current_step - 1);
        }
        if (current_step - 1 === 0) {
            setdisableddleft(true);
        }
    }

    async function moveright() {
        setdisableddleft(false);
        if (current_step + 1 <= 2) {
            setcurrent_step(current_step + 1);
        }
        if (current_step + 1 === 2) {
            setdisableddright(true);
        }
    }

    useEffect(() => {
        if (formdata.country && countryCityData[formdata.country]) {
            setCities(countryCityData[formdata.country]);
            setSelectedCountry(false);
        } else {
            setCities([]);
            setSelectedCountry(true);
        }
    }, [formdata.country]);

    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setformdata((prev) => ({
            ...prev,
            [name]: name === "age" ? (value === "" ? "" : Number(value)) : value,
        }));
        if (formerrors[name as keyof formdataerror]) {
            setformerrors((prev) => ({ ...prev, [name]: "" }));
        }
    };

    const handleSubmit = async (e: any) => {
        e.preventDefault();
        setLoading(true);
        const result = formSchema.safeParse(formdata);
        const formerrortmp: formdataerror = {};

        if (!result.success) {
            const allerrors = result.error.flatten().fieldErrors;

            for (const key in formerrors) {
                const formKey = key as keyof formdata;
                formerrortmp[formKey] = allerrors[formKey] ? allerrors[formKey][0] : "";
            }
            setformerrors(formerrortmp);

            const firsterror = Object.keys(formerrortmp).find(
                (key) => formerrortmp[key as keyof formdata] !== ""
            );
            if (firsterror) {
                const targetStep = STEP_MAP[firsterror as keyof formdata];
                setcurrent_step(targetStep);
                setdisableddleft(targetStep === 0);
                setdisableddright(targetStep === 2);
            }
            setLoading(false);
            return;
        } else {
            setformerrors({ ...initialErrors });
            try {
                const res = await fetch("/api/auth/complete-info", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(formdata),
                });
                if (res.ok) {
                    route.push("/dashboard");
                    route.refresh();
                    return;
                } else {
                    const data = await res.json().catch(() => ({ error: "Something went wrong" }));
                    let updatedErrors = { ...initialErrors };
                    if (data.error === "USERNAME_TAKEN") {
                        updatedErrors.uname = "This username is already taken. Please choose another one.";
                    }
                    const firsterror = Object.keys(updatedErrors).find(
                        (key) => updatedErrors[key as keyof formdataerror] !== ""
                    );
                    if (firsterror) {
                        const targetStep = STEP_MAP[firsterror as keyof formdataerror];
                        setcurrent_step(targetStep);
                        setdisableddleft(targetStep === 0);
                        setdisableddright(targetStep === 2);
                    }
                    setservererros(data.error || "Failed to update profile");
                    setformerrors(updatedErrors);
                    setLoading(false);
                    return;
                }
            } catch (fetchErr: any) {
                console.error("Complete-info submit error:", fetchErr);
                setservererros("Connection error. Please try again.");
                setLoading(false);
                return;
            }
        }
    };

    const steps = [
        {
            id: 0,
            title: "Personal",
            desc: "Name & Age",
            icon: User,
        },
        {
            id: 1,
            title: "Location",
            desc: "Contact Info",
            icon: MapPin,
        },
        {
            id: 2,
            title: "About You",
            desc: "Role & Bio",
            icon: Sparkles,
        },
    ];

    const getInputClassName = (hasError?: string) => `
        !rounded-xl !bg-gray-50/50 hover:!bg-gray-50/80 focus:!bg-white text-sm text-gray-800 placeholder:text-gray-400 h-11 transition-all duration-200
        ${hasError ? "!border-2 !border-danger focus:!border-danger" : "!border !border-gray-200/90 focus:!border-[#7367f0] focus:!ring-3 focus:!ring-[#7367f0]/15"}
    `;

    return (
        <section className="min-h-screen w-full flex flex-col justify-between items-center py-8 sm:py-12 px-4 relative overflow-hidden bg-[#fafafc]">
            <div className="absolute top-[-6rem] left-1/2 -translate-x-1/2 w-[42rem] h-[22rem] bg-gradient-to-b from-[#7367f0]/12 via-[#7367f0]/4 to-transparent rounded-full blur-3xl pointer-events-none -z-10" />
            <div className="absolute bottom-[-10rem] right-[-5rem] w-[30rem] h-[30rem] bg-gradient-to-t from-blue-400/6 to-transparent rounded-full blur-3xl pointer-events-none -z-10" />

            <div className="h-2 sm:h-4" />

            <div className="w-full max-w-2xl bg-white rounded-3xl p-6 sm:p-10 shadow-[0_10px_40px_-10px_rgba(47,43,61,0.08)] border border-gray-100/90 relative backdrop-blur-xl">

                <div className="w-13 h-13 rounded-2xl bg-gradient-to-tr from-[#7367f0] to-[#8f85f3] flex items-center justify-center shadow-lg shadow-[#7367f0]/25 mx-auto mb-4 text-white">
                    <UserCheck className="w-6 h-6 stroke-[1.8]" />
                </div>

                <h1 className="font-bold text-2xl sm:text-[25px] text-gray-900 tracking-tight text-center">
                    Complete Your Profile
                </h1>
                <p className="text-xs sm:text-sm text-gray-500 text-center mt-1.5 mb-7 font-normal">
                    Provide your details to personalize your PeerLearn journey
                </p>

                <div className="mb-8">
                    <div className="grid grid-cols-3 gap-2 sm:gap-3">
                        {steps.map((step) => {
                            const Icon = step.icon;
                            const isActive = current_step === step.id;
                            const isCompleted = current_step > step.id;

                            return (
                                <div
                                    key={step.id}
                                    className={`flex items-center gap-2.5 sm:gap-3 p-2.5 sm:p-3 rounded-2xl border transition-all duration-200 ${isActive
                                        ? "bg-[#7367f0]/8 border-[#7367f0]/30 shadow-xs"
                                        : isCompleted
                                            ? "bg-gray-50/80 border-gray-200/80 text-gray-700"
                                            : "bg-transparent border-gray-100 text-gray-400 opacity-60"
                                        }`}
                                >
                                    <div
                                        className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 text-xs font-semibold transition-all ${isActive
                                            ? "bg-[#7367f0] text-white shadow-sm shadow-[#7367f0]/30"
                                            : isCompleted
                                                ? "bg-emerald-500 text-white"
                                                : "bg-gray-100 text-gray-400"
                                            }`}
                                    >
                                        {isCompleted ? (
                                            <Check className="w-4 h-4 stroke-[2.5]" />
                                        ) : (
                                            <Icon className="w-4 h-4 stroke-[1.8]" />
                                        )}
                                    </div>
                                    <div className="min-w-0 flex-1 hidden sm:block">
                                        <p
                                            className={`text-[10px] font-semibold uppercase tracking-wider ${isActive ? "text-[#7367f0]" : "text-gray-400"
                                                }`}
                                        >
                                            Step {step.id + 1}
                                        </p>
                                        <p
                                            className={`text-xs font-medium truncate ${isActive ? "text-gray-900 font-semibold" : "text-gray-600"
                                                }`}
                                        >
                                            {step.title}
                                        </p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    <div className="w-full bg-gray-100 h-1.5 rounded-full mt-4 overflow-hidden">
                        <div
                            className="bg-gradient-to-r from-[#7367f0] to-[#8f85f3] h-full rounded-full transition-all duration-300 ease-out"
                            style={{
                                width: current_step === 0 ? "33.33%" : current_step === 1 ? "66.66%" : "100%",
                            }}
                        />
                    </div>
                </div>

                <form id="profile-info" onSubmit={handleSubmit} className="space-y-6">

                    {current_step === 0 && (
                        <div className="space-y-5 animate-in fade-in duration-200">
                            <div className="border-b border-gray-100 pb-3">
                                <h2 className="text-base font-semibold text-gray-900 tracking-tight">
                                    Personal Information
                                </h2>
                                <p className="text-xs text-gray-500 mt-0.5">
                                    Your name and age help us customize your learning feed
                                </p>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                                <div className="flex flex-col">
                                    <label
                                        htmlFor="fname"
                                        className="text-xs font-semibold text-gray-700 tracking-wide mb-1.5 pl-0.5"
                                    >
                                        First Name
                                    </label>
                                    <Input
                                        disabled={loading}
                                        autoFocus
                                        id="fname"
                                        name="fname"
                                        value={formdata.fname || ""}
                                        error={formerrors.fname}
                                        onChange={handleChange}
                                        placeholder="e.g. Brahim"
                                        lefticon={<User className="w-4 h-4 text-gray-400" strokeWidth={1.8} />}
                                        className={getInputClassName(formerrors.fname)}
                                    />
                                </div>
                                <div className="flex flex-col">
                                    <label
                                        htmlFor="lname"
                                        className="text-xs font-semibold text-gray-700 tracking-wide mb-1.5 pl-0.5"
                                    >
                                        Last Name
                                    </label>
                                    <Input
                                        disabled={loading}
                                        id="lname"
                                        name="lname"
                                        value={formdata.lname || ""}
                                        error={formerrors.lname}
                                        onChange={handleChange}
                                        placeholder="e.g. Benaali"
                                        lefticon={<User className="w-4 h-4 text-gray-400" strokeWidth={1.8} />}
                                        className={getInputClassName(formerrors.lname)}
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                                <div className="flex flex-col">
                                    <label
                                        htmlFor="uname"
                                        className="text-xs font-semibold text-gray-700 tracking-wide mb-1.5 pl-0.5"
                                    >
                                        Username
                                    </label>
                                    <Input
                                        disabled={loading}
                                        id="uname"
                                        name="uname"
                                        value={formdata.uname || ""}
                                        error={formerrors.uname}
                                        onChange={handleChange}
                                        placeholder="e.g. bbenaali"
                                        lefticon={<AtSign className="w-4 h-4 text-gray-400" strokeWidth={1.8} />}
                                        className={getInputClassName(formerrors.uname)}
                                    />
                                </div>
                                <div className="flex flex-col">
                                    <label
                                        htmlFor="age"
                                        className="text-xs font-semibold text-gray-700 tracking-wide mb-1.5 pl-0.5"
                                    >
                                        Age
                                    </label>
                                    <Input
                                        disabled={loading}
                                        id="age"
                                        name="age"
                                        type="number"
                                        value={formdata.age ? formdata.age : ""}
                                        error={formerrors.age}
                                        onChange={handleChange}
                                        placeholder="e.g. 40"
                                        lefticon={<Calendar className="w-4 h-4 text-gray-400" strokeWidth={1.8} />}
                                        className={getInputClassName(formerrors.age)}
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    {current_step === 1 && (
                        <div className="space-y-5 animate-in fade-in duration-200">
                            <div className="border-b border-gray-100 pb-3">
                                <h2 className="text-base font-semibold text-gray-900 tracking-tight">
                                    Location & Contact
                                </h2>
                                <p className="text-xs text-gray-500 mt-0.5">
                                    Connect with peers and mentors in your geographic area
                                </p>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                                <div className="flex flex-col">
                                    <label
                                        htmlFor="country"
                                        className="text-xs font-semibold text-gray-700 tracking-wide mb-1.5 pl-0.5"
                                    >
                                        Country
                                    </label>
                                    <Select
                                        selectId="country"
                                        selectOptions={countries.map((c) => ({ optionName: c }))}
                                        label={formdata.country || "Select country"}
                                        clickOption={(val) => {
                                            setformdata((prev) => ({ ...prev, country: val, city: "" }));
                                            if (formerrors.country) {
                                                setformerrors((prev) => ({ ...prev, country: "" }));
                                            }
                                        }}
                                        disabled={loading}
                                        lefticon={<Globe className="w-4 h-4 text-gray-400" strokeWidth={1.8} />}
                                        errorStatus={
                                            formerrors.country
                                                ? "!border-2 !border-danger focus:!border-danger"
                                                : ""
                                        }
                                        className="!border !border-gray-200/90 !rounded-xl !bg-gray-50/50 hover:!bg-gray-50/80 focus:!bg-white focus:!border-[#7367f0] focus:!ring-3 focus:!ring-[#7367f0]/15 text-sm text-gray-800 h-11 transition-all duration-200"
                                        listSizeHeight="max-h-60"
                                    />
                                    {formerrors.country && (
                                        <p className="mt-1 text-sm text-danger">{formerrors.country}</p>
                                    )}
                                </div>

                                <div className="flex flex-col">
                                    <label
                                        htmlFor="city"
                                        className="text-xs font-semibold text-gray-700 tracking-wide mb-1.5 pl-0.5"
                                    >
                                        City
                                    </label>
                                    <Select
                                        selectId="city"
                                        selectOptions={
                                            cities.length > 0
                                                ? cities.map((c) => ({ optionName: c }))
                                                : [
                                                    {
                                                        optionName: formdata.country
                                                            ? "No cities found"
                                                            : "Select a country first",
                                                        disabled: true,
                                                    },
                                                ]
                                        }
                                        label={
                                            formdata.city ||
                                            (selectedCountry ? "Select country first" : "Select city")
                                        }
                                        clickOption={(val) => {
                                            setformdata((prev) => ({ ...prev, city: val }));
                                            if (formerrors.city) {
                                                setformerrors((prev) => ({ ...prev, city: "" }));
                                            }
                                        }}
                                        disabled={selectedCountry || loading}
                                        lefticon={<MapPin className="w-4 h-4 text-gray-400" strokeWidth={1.8} />}
                                        errorStatus={
                                            formerrors.city
                                                ? "!border-2 !border-danger focus:!border-danger"
                                                : ""
                                        }
                                        className="!border !border-gray-200/90 !rounded-xl !bg-gray-50/50 hover:!bg-gray-50/80 focus:!bg-white focus:!border-[#7367f0] focus:!ring-3 focus:!ring-[#7367f0]/15 text-sm text-gray-800 h-11 transition-all duration-200"
                                        listSizeHeight="max-h-60"
                                    />
                                    {formerrors.city && (
                                        <p className="mt-1 text-sm text-danger">{formerrors.city}</p>
                                    )}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                                <div className="flex flex-col">
                                    <label
                                        htmlFor="address"
                                        className="text-xs font-semibold text-gray-700 tracking-wide mb-1.5 pl-0.5"
                                    >
                                        Address
                                    </label>
                                    <Input
                                        disabled={loading}
                                        id="address"
                                        name="address"
                                        value={formdata.address || ""}
                                        error={formerrors.address}
                                        onChange={handleChange}
                                        placeholder="e.g. Swiss Alps"
                                        lefticon={<Navigation className="w-4 h-4 text-gray-400" strokeWidth={1.8} />}
                                        className={getInputClassName(formerrors.address)}
                                    />
                                </div>
                                <div className="flex flex-col">
                                    <label
                                        htmlFor="phoneNumber"
                                        className="text-xs font-semibold text-gray-700 tracking-wide mb-1.5 pl-0.5"
                                    >
                                        Phone Number
                                    </label>
                                    <Input
                                        disabled={loading}
                                        id="phoneNumber"
                                        name="phoneNumber"
                                        type="tel"
                                        value={formdata.phoneNumber || ""}
                                        error={formerrors.phoneNumber}
                                        onChange={handleChange}
                                        placeholder="e.g. +212600000000"
                                        lefticon={<Phone className="w-4 h-4 text-gray-400" strokeWidth={1.8} />}
                                        className={getInputClassName(formerrors.phoneNumber)}
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    {current_step === 2 && (
                        <div className="space-y-5 animate-in fade-in duration-200">
                            <div className="border-b border-gray-100 pb-3">
                                <h2 className="text-base font-semibold text-gray-900 tracking-tight">
                                    Professional & Bio
                                </h2>
                                <p className="text-xs text-gray-500 mt-0.5">
                                    Tell us about your background, expertise, and learning objectives
                                </p>
                            </div>

                            <div className="flex flex-col">
                                <label
                                    htmlFor="language"
                                    className="text-xs font-semibold text-gray-700 tracking-wide mb-1.5 pl-0.5"
                                >
                                    Languages
                                </label>
                                <Select selectOptions={[
                                    { optionName: "English" },
                                    { optionName: "French" },
                                    { optionName: "Arabic" },
                                    { optionName: "Spanish" },
                                    { optionName: "German" },
                                    { optionName: "Italian" },
                                    { optionName: "Portuguese" },
                                    { optionName: "Chinese" },
                                    { optionName: "Japanese" }]}
                                    label={formdata.language || "e.g. English, Arabic, French"}
                                    clickOption={(value) => {
                                        setformdata((prev) => ({
                                            ...prev,
                                            language: value
                                        }));
                                    }}
                                    selectId="language"
                                    listSizeHeight="max-h-38"
                                    className={getInputClassName(formerrors.language)}
                                />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                                <div className="flex flex-col">
                                    <label
                                        htmlFor="status"
                                        className="text-xs font-semibold text-gray-700 tracking-wide mb-1.5 pl-0.5"
                                    >
                                        Status
                                    </label>
                                    <Select
                                        selectId="status"
                                        selectOptions={[
                                            { optionName: "STUDENT" },
                                            { optionName: "EMPLOYEE" },
                                        ]}
                                        label={formdata.status || "Select status"}
                                        clickOption={(val) => {
                                            setformdata((prev) => ({
                                                ...prev,
                                                status: val as UserStatusType,
                                            }));
                                            if (formerrors.status) {
                                                setformerrors((prev) => ({ ...prev, status: "" }));
                                            }
                                        }}
                                        disabled={loading}
                                        lefticon={<GraduationCap className="w-4 h-4 text-gray-400" strokeWidth={1.8} />}
                                        errorStatus={
                                            formerrors.status
                                                ? "!border-2 !border-danger focus:!border-danger"
                                                : ""
                                        }
                                        className="!border !border-gray-200/90 !rounded-xl !bg-gray-50/50 hover:!bg-gray-50/80 focus:!bg-white focus:!border-[#7367f0] focus:!ring-3 focus:!ring-[#7367f0]/15 text-sm text-gray-800 h-11 transition-all duration-200"
                                    />
                                    {formerrors.status && (
                                        <p className="mt-1 text-sm text-danger">{formerrors.status}</p>
                                    )}
                                </div>

                                <div className="flex flex-col">
                                    <label
                                        htmlFor="institutionOrJob"
                                        className="text-xs font-semibold text-gray-700 tracking-wide mb-1.5 pl-0.5"
                                    >
                                        Institution or Job
                                    </label>
                                    <Input
                                        disabled={loading}
                                        id="institutionOrJob"
                                        name="institutionOrJob"
                                        value={formdata.institutionOrJob || ""}
                                        error={formerrors.institutionOrJob}
                                        onChange={handleChange}
                                        placeholder="e.g. 1337 Coding School"
                                        lefticon={<Briefcase className="w-4 h-4 text-gray-400" strokeWidth={1.8} />}
                                        className={getInputClassName(formerrors.institutionOrJob)}
                                    />
                                </div>
                            </div>

                            <div className="flex flex-col">
                                <label
                                    htmlFor="bio"
                                    className="text-xs font-semibold text-gray-700 tracking-wide mb-1.5 pl-0.5"
                                >
                                    Bio
                                </label>
                                <Textarea
                                    value={formdata.bio}
                                    label=""
                                    placeholder="interests and goals..."
                                    maxCharacter={255}
                                    rows={4}
                                    valueEntered={(value) => {
                                        setformdata((prev) => ({ ...prev, bio: value }));
                                        if (formerrors.bio) {
                                            setformerrors((prev) => ({ ...prev, bio: "" }));
                                        }
                                    }}
                                    bgColor="!bg-gray-50/50 hover:!bg-gray-50/80 focus:!bg-white"
                                    labelColor="text-gray-700"
                                    textColor="!text-gray-800"
                                    borderColor={
                                        formerrors.bio
                                            ? "!border-2 !border-danger"
                                            : "!border !border-gray-200/90"
                                    }
                                    borderColorHover="hover:!border-gray-200/90"
                                    borderColorActive="focus:!border-[#7367f0] focus:!ring-3 focus:!ring-[#7367f0]/15 focus:!outline-none"
                                    className="!rounded-xl !px-3.5 !py-3 !text-sm !leading-relaxed transition-all duration-200 placeholder:!text-gray-400 shadow-none resize-none"
                                />
                                {formerrors.bio && (
                                    <p className="mt-1 text-sm text-danger">{formerrors.bio}</p>
                                )}
                            </div>
                        </div>
                    )}
                </form>

                <div className="flex items-center justify-between pt-6 border-t border-gray-100 mt-8">
                    <button
                        type="button"
                        disabled={disabledleft || loading}
                        onClick={moveleft}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-gray-200/90 text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 active:scale-[0.98] transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer shadow-2xs"
                    >
                        <ArrowLeft className="w-4 h-4" strokeWidth={2} />
                        <span>Back</span>
                    </button>

                    <div className="flex items-center gap-3">
                        {current_step < 2 ? (
                            <button
                                type="button"
                                disabled={disabledright || loading}
                                onClick={moveright}
                                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#7367f0] hover:bg-[#5e50ee] text-white text-sm font-medium shadow-sm shadow-[#7367f0]/25 active:scale-[0.98] transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                            >
                                <span>Continue</span>
                                <ArrowRight className="w-4 h-4" strokeWidth={2} />
                            </button>
                        ) : (
                            <Button
                                type="submit"
                                form="profile-info"
                                disabled={loading}
                                loading={loading}
                                className="!rounded-xl !bg-[#7367f0] hover:!bg-[#5e50ee] !text-white !px-6 !py-2.5 !text-sm !font-medium shadow-md shadow-[#7367f0]/25 active:scale-[0.98] cursor-pointer"
                            >
                                <Check className="w-4 h-4 mr-1.5" strokeWidth={2} />
                                <span>Complete Profile</span>
                            </Button>
                        )}
                    </div>
                </div>
            </div>
            <div className="h-4 sm:h-8" />
            {servererrors && (
                <Toast
                    status="failure"
                    title="Notice"
                    message={servererrors}
                    onClose={() => setservererros("")}
                    position="top-right"
                />
            )}
        </section>
    );
}
