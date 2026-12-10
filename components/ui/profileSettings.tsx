'use client';

import Image from "next/image";
import Avatar from "./avatar";
import SkillSettings from "./skillSettings";
import React, { useRef, useState, useEffect } from "react";
import Select from "./Select";
import { useRouter } from 'next/navigation';
import { Country, City } from "country-state-city";
import Tabs from "./Tabs";
import Toast from "./Toast";
import { ProfileValidationSchema } from "@/lib/utils";
import defaultImageCover from "@/public/images/profile-banner.png";
import defaultImageProfile from "@/public/images/profile-default.jpg";
import { ShieldCheck } from "lucide-react";
import Switch from "./Switch";
import { countries } from "@/lib/countryList";
import { uploadFileWithProgress } from "@/lib/processBarImage";

interface Props {
    clientData: any;
}

export default function ClientSettings({ clientData }: Props) {
    const router = useRouter();
    const [deletedImage, setDeletedImage] = useState(false);
    const [deletedImageCover, setDeletedImageCover] = useState(false);
    const [ProfileDataInput, setProfileDataInput] = useState({
        FirstName: clientData.firstName,
        LastName: clientData.lastName,
        Email: clientData.email,
        PhoneNumber: clientData.phoneNumber,
        Address: clientData.address,
        Country: clientData.country,
        YourStatus: clientData.status,
        Language: clientData.language,
        City: clientData.city,
        InstitutionJob: clientData.institutionOrJob,
        Age: clientData.age,
    });
    const [ProfileDataBackup, setProfileDataBackup] = useState({
        FirstName: clientData.firstName,
        LastName: clientData.lastName,
        Email: clientData.email,
        PhoneNumber: clientData.phoneNumber,
        Address: clientData.address,
        Country: clientData.country,
        YourStatus: clientData.status,
        Language: clientData.language,
        City: clientData.city,
        InstitutionJob: clientData.institutionOrJob,
        Age: clientData.age,
    });
    const [profileImageUse, setProfileImageUse] = useState<string>(clientData.avatarUrl);
    const [profileCoverUse, setProfileCoverUse] = useState<string>(clientData.profileCover);
    const [avatarError, setAvatarError] = useState(false);
    const [profileUploadProgress, setProfileUploadProgress] = useState(0);
    const [isProfileUploading, setIsProfileUploading] = useState(false);
    const [isProfileUploadSuccess, setIsProfileUploadSuccess] = useState(false);
    const [isProfileDeleting, setIsProfileDeleting] = useState(false);
    const [coverUploadProgress, setCoverUploadProgress] = useState(0);
    const [isCoverUploading, setIsCoverUploading] = useState(false);
    const [isCoverUploadSuccess, setIsCoverUploadSuccess] = useState(false);
    const [isCoverDeleting, setIsCoverDeleting] = useState(false);
    const [errorsInputs, setErrorsInputs] = useState({
        coverImage: "",
        porfileImage: "",
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        address: "",
        country: "",
        age: "",
        password: "",
        status: "",
        language: "",
        city: "",
        institution_or_job: "",
    });

    const CoverImage = useRef<HTMLInputElement>(null);
    const ProfileImage = useRef<HTMLInputElement>(null);
    const FirstNameRef = useRef<HTMLInputElement>(null);
    const lastNameRef = useRef<HTMLInputElement>(null);
    const PhoneNumberRef = useRef<HTMLInputElement>(null);
    const AddressRef = useRef<HTMLInputElement>(null);
    const InstitutionJob = useRef<HTMLInputElement>(null);
    const StatusRef = useRef<HTMLSelectElement>(null);
    const AgeRef = useRef<HTMLInputElement>(null);
    const selectedCountry = ProfileDataInput.Country;
    const country = Country.getAllCountries().find(
        (c) => c.name === selectedCountry
    );
    const cities = country ? City.getCitiesOfCountry(country.isoCode) : [];

    const profilePicture = (inputFile?: File): boolean => {
        const file = inputFile;
        if (!file) {
            return true;
        } else if (!["image/jpg", "image/jpeg", "image/png", "image/webp"].includes(file.type)) {
            return false;
        } else if (file.size > 5 * 1024 * 1024) {
            return false;
        }
        return (true);
    };

    const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        if (!profilePicture(file)) {
            setErrorsInputs((prev) => ({
                ...prev,
                porfileImage: "Please select a JPG, JPEG, PNG, or WEBP image under 5 MB",
            }));
            setResponseErrorProfile({
                title: "Profile Photo Error",
                msg: "Please select a JPG, JPEG, PNG, or WEBP image under 5 MB",
                status: false,
            });
            return;
        }
        setErrorsInputs((prev) => ({ ...prev, porfileImage: "" }));
        const previewUrl = URL.createObjectURL(file);
        setProfileImageUse(previewUrl);
        setAvatarError(false);
        setIsProfileUploading(true);
        setProfileUploadProgress(15);
        setIsProfileUploadSuccess(false);
        try {
            const result = await uploadFileWithProgress(file, "uploadProfileImage", (percent) => {
                setProfileUploadProgress(percent);
            });
            setIsProfileUploadSuccess(true);
            setDeletedImage(false);
            if (result.avatarUrl) {
                setProfileImageUse(result.avatarUrl);
            }
            setResponseErrorProfile({
                title: "Profile",
                msg: result.message || "Profile photo updated successfully!",
                status: true,
            });
            setTimeout(() => {
                setIsProfileUploading(false);
                setIsProfileUploadSuccess(false);
                router.refresh();
            }, 1000);
        } catch (error: any) {
            setIsProfileUploading(false);
            setIsProfileUploadSuccess(false);
            setProfileImageUse(defaultImageProfile.src);
            setResponseErrorProfile({
                title: "Upload Failed",
                msg: error?.message || "Failed to upload profile photo",
                status: false,
            });
        }
    };
    const handleCoverImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const fileCover = e.target.files?.[0];
        if (!fileCover) return;

        if (!profilePicture(fileCover)) {
            setErrorsInputs((prev) => ({
                ...prev,
                coverImage: "Please select a JPG, JPEG, PNG, or WEBP image under 5 MB",
            }));
            setResponseErrorProfile({
                title: "Cover Photo Error",
                msg: "Please select a JPG, JPEG, PNG, or WEBP image under 5 MB",
                status: false,
            });
            return;
        }

        setErrorsInputs((prev) => ({ ...prev, coverImage: "" }));
        const previewUrl = URL.createObjectURL(fileCover);
        setProfileCoverUse(previewUrl);
        setIsCoverUploading(true);
        setCoverUploadProgress(15);
        setIsCoverUploadSuccess(false);
        try {
            const result = await uploadFileWithProgress(fileCover, "uploadProfileCover", (percent) => {
                setCoverUploadProgress(percent);
            });
            setIsCoverUploadSuccess(true);
            setDeletedImageCover(false);
            if (result.profileCover) {
                setProfileCoverUse(result.profileCover);
                setProfileDataBackup((prev) => ({
                    ...prev,
                    imageCoverBanner: result.profileCover,
                }));
                setProfileDataInput((prev) => ({
                    ...prev,
                    imageCoverBanner: result.profileCover,
                }));
            }
            setResponseErrorProfile({
                title: "Profile Cover",
                msg: result.message || "Cover banner updated successfully!",
                status: true,
            });
            setTimeout(() => {
                setIsCoverUploading(false);
                setIsCoverUploadSuccess(false);
                router.refresh();
            }, 1000);
        } catch (error: any) {
            setIsCoverUploading(false);
            setIsCoverUploadSuccess(false);
            setProfileCoverUse(defaultImageCover.src);
            setResponseErrorProfile({
                title: "Upload Failed",
                msg: error?.message || "Failed to upload cover banner",
                status: false,
            });
        }
    };
    const reviewInputs = (
        e: React.MouseEvent<HTMLButtonElement>
    ): typeof ProfileDataInput | null => {
        e.preventDefault();
        const ageNumber = Number(AgeRef.current?.value);
        setErrorsInputs(prev => ({
            ...prev,
            firstName: !FirstNameRef.current?.value.trim()
                ? "Please enter first name"
                : "",
            lastName: !lastNameRef.current?.value.trim()
                ? "Please enter last name"
                : "",
            phone: !PhoneNumberRef.current?.value.trim() || !/^\+?\s*[0-9]+(?:\s+[0-9]+)*$/.test(PhoneNumberRef.current?.value.trim())
                ? "Please enter your phone number"
                : "",
            status: !ProfileDataInput.YourStatus?.trim()
                ? "Please select your status"
                : "",
            language: !ProfileDataInput.Language?.trim()
                ? "Please select a language"
                : "",
            city: !ProfileDataInput.City?.trim()
                ? "Please select a city"
                : "",
            institution_or_job: !InstitutionJob.current?.value.trim()
                ? "Please enter your " + (StatusRef.current?.value.trim() === "STUDENT" ? "Institution" : "Job")
                : "",
            address: !AddressRef.current?.value.trim()
                ? "Please enter your address"
                : "",
            country: !ProfileDataInput.Country?.trim()
                ? "Please select a country"
                : "",
            age: (ageNumber <= 0 || ageNumber >= 100)
                ? "Please enter your age"
                : "",
        }));
        const nextProfile = {
            ...ProfileDataInput,
            FirstName: FirstNameRef.current?.value.trim() ?? "",
            LastName: lastNameRef.current?.value.trim() ?? "",
            PhoneNumber: PhoneNumberRef.current?.value.trim() ?? "",
            Address: AddressRef.current?.value.trim() ?? "",
            Country: ProfileDataInput.Country?.trim() ?? "",
            YourStatus: ProfileDataInput.YourStatus?.trim() ?? "",
            Language: ProfileDataInput.Language?.trim() ?? "",
            City: ProfileDataInput.City?.trim() ?? "",
            InstitutionJob: InstitutionJob.current?.value.trim() ?? "",
            Age: AgeRef.current?.value.trim() ?? "",
        };
        const profileSchema = ProfileValidationSchema.safeParse({
            firstName: nextProfile.FirstName,
            lastName: nextProfile.LastName,
            language: nextProfile.Language,
            phoneNumber: nextProfile.PhoneNumber,
            city: nextProfile.City,
            address: nextProfile.Address,
            country: nextProfile.Country,
            status: nextProfile.YourStatus,
            institutionOrJob: nextProfile.InstitutionJob,
            Age: Number(nextProfile.Age),
        });
        const mapProfileErrors = (fieldErrors: Record<string, string[] | undefined>) => ({
            firstName: fieldErrors.firstName?.[0] ?? "",
            lastName: fieldErrors.lastName?.[0] ?? "",
            phone: fieldErrors.phoneNumber?.[0] ?? "",
            status: fieldErrors.status?.[0] ?? "",
            language: fieldErrors.language?.[0] ?? "",
            city: fieldErrors.city?.[0] ?? "",
            institution_or_job: fieldErrors.institutionOrJob?.[0] ?? "",
            address: fieldErrors.address?.[0] ?? "",
            country: fieldErrors.country?.[0] ?? "",
            age: fieldErrors.Age?.[0] ?? "",
        });
        if (!profilePicture(CoverImage.current?.files?.[0]) || !profilePicture(ProfileImage.current?.files?.[0]) || !profileSchema.success) {
            setErrorsInputs(prev => ({
                ...prev,
                ...(profileSchema.success ? {} : mapProfileErrors(profileSchema.error.flatten().fieldErrors))
            }));
            return null;
        }
        else
            return nextProfile;
    };

    const [responseErrorProfile, setResponseErrorProfile] = useState<{
        title: string;
        msg: string;
        status: boolean;
    }>({
        title: "",
        msg: "",
        status: false,
    });
    const [showResponseProfile, setShowResponseProfile] = useState(false);
    useEffect(() => {
        if (responseErrorProfile.msg) {
            setShowResponseProfile(true);

            const timer = setTimeout(() => {
                setShowResponseProfile(false);
                setResponseErrorProfile(() => ({
                    title: "",
                    msg: "",
                    status: false
                }));
            }, 4500);

            return () => clearTimeout(timer);
        }
    }, [responseErrorProfile]);

    const handleSaveProfile = async (e: React.MouseEvent<HTMLButtonElement>) => {
        e.preventDefault();
        const nextProfile = reviewInputs(e);
        if (!nextProfile) return;
        const normalizeProfile = (profile: typeof ProfileDataInput) => ({
            ...profile,
            FirstName: profile.FirstName?.trim() ?? "",
            LastName: profile.LastName?.trim() ?? "",
            PhoneNumber: profile.PhoneNumber?.trim() ?? "",
            Address: profile.Address?.trim() ?? "",
            Country: profile.Country?.trim() ?? "",
            YourStatus: profile.YourStatus?.trim() ?? "",
            Language: profile.Language?.trim() ?? "",
            City: profile.City?.trim() ?? "",
            InstitutionJob: profile.InstitutionJob?.trim() ?? "",
            Age: String(profile.Age ?? "").trim(),
        });
        const normalizedNext = normalizeProfile(nextProfile);
        const normalizedBackup = normalizeProfile(ProfileDataBackup);
        const hasProfileChanges = JSON.stringify(normalizedNext) !== JSON.stringify(normalizedBackup);
        if (!hasProfileChanges) {
            setResponseErrorProfile({
                title: "Profile",
                msg: "Nothing to change",
                status: false,
            });
            return;
        }
        const formData = new FormData();
        formData.append("FirstName", nextProfile.FirstName);
        formData.append("LastName", nextProfile.LastName);
        formData.append("PhoneNumber", nextProfile.PhoneNumber);
        formData.append("Address", nextProfile.Address);
        formData.append("Country", nextProfile.Country);
        formData.append("YourStatus", nextProfile.YourStatus);
        formData.append("Language", nextProfile.Language);
        formData.append("City", nextProfile.City);
        formData.append("InstitutionJob", nextProfile.InstitutionJob);
        formData.append("Age", nextProfile.Age);
        const response = await fetch("/api/settings/updateProfile", {
            method: "POST",
            body: formData,
        });
        const result = await response.json();
        if (!response.ok || !result.success) {
            setResponseErrorProfile(() => ({
                title: result.title,
                msg: result.message,
                status: result.success
            }));
            return;
        }
        if (response.ok) {
            router.refresh();
            setProfileDataBackup(ProfileDataInput);
            setResponseErrorProfile(() => ({
                title: result.title,
                msg: result.message,
                status: result.success
            }));
        }
    };
    const [activeTab, setActiveTab] = useState<"profile" | "skills">("profile");
    const handleDeleteImagesProfile = async (e: React.MouseEvent<HTMLButtonElement>, actionProfile: "profileImage" | "profileCover") => {
        e.preventDefault();
        if (
            actionProfile === "profileImage" &&
            (profileImageUse === defaultImageProfile.src || profileImageUse === "/images/profile-default.jpg" || deletedImage)
        ) {
            setResponseErrorProfile({
                title: "Profile",
                msg: "Profile picture is already set to default.",
                status: false,
            });
            return;
        }
        if (
            actionProfile === "profileCover" &&
            (profileCoverUse === defaultImageCover.src || profileCoverUse === "/images/profile-banner.png" || deletedImageCover)
        ) {
            setResponseErrorProfile({
                title: "Profile Cover",
                msg: "Cover banner is already set to default.",
                status: false,
            });
            return;
        }
        const formData = new FormData();
        formData.append("eventAction", actionProfile);
        if (actionProfile === "profileImage") {
            setIsProfileDeleting(true);
        } else {
            setIsCoverDeleting(true);
        }
        try {
            const response = await fetch("/api/settings/updateProfile", {
                method: "DELETE",
                body: formData,
            });
            const result = await response.json();
            if (!response.ok || !result.success) {
                setResponseErrorProfile({
                    title: "Profile Error",
                    msg: result.message || "Failed to delete image.",
                    status: false,
                });
                return;
            }
            if (actionProfile === "profileImage") {
                setProfileImageUse(defaultImageProfile.src);
                setDeletedImage(true);
                if (ProfileImage.current) ProfileImage.current.value = "";
            } else if (actionProfile === "profileCover") {
                setProfileCoverUse(defaultImageCover.src);
                setDeletedImageCover(true);
                if (CoverImage.current) CoverImage.current.value = "";
            }
            setResponseErrorProfile({
                title: "Profile",
                msg: result.message,
                status: true,
            });
            router.refresh();
        } catch (err: any) {
            setResponseErrorProfile({
                title: "Profile Error",
                msg: err?.message || "Failed to delete image.",
                status: false,
            });
        } finally {
            setIsProfileDeleting(false);
            setIsCoverDeleting(false);
        }
    };
    async function handle2FAChange(checked: boolean) {
        try {
            const res = await fetch("/api/auth/twoFauth", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ value: checked })
            });
            const data = await res.json();
            if (!res.ok) {
                setResponseErrorProfile({
                    title: "Profile Error",
                    msg: data.error,
                    status: false,
                });
            }
            setResponseErrorProfile({
                title: "Profile 2FA",
                msg: data.message,
                status: true,
            });
        } catch {
            setResponseErrorProfile({
                title: "Profile Error",
                msg: "Something went wrong1. Please try again.",
                status: false,
            });
        }
    }
    return (
        <>
            <div className="mx-auto flex w-full max-w-364 flex-col items-center px-4 sm:px-6 lg:px-8">
                <div className="mt-10 relative w-full">
                    <div className="relative flex flex-wrap justify-center gap-2 md:justify-start">
                        <Tabs tabsElements={[
                            {
                                urlPath: "",
                                buttonName: "Profile",
                                clickedTab: (() => {
                                    setActiveTab("profile");
                                }),
                                icon: (<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 18a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2Z" />
                                    <circle cx="12" cy="7" r="3" />
                                </svg>),
                                active: (activeTab === "profile")
                            },
                            {
                                urlPath: "",
                                buttonName: "Skills",
                                clickedTab: (() => {
                                    setActiveTab("skills");
                                }),
                                icon: (<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5L12 2z" />
                                </svg>),
                                active: (activeTab === "skills")
                            }
                        ]}
                            textColor="text-text"
                            textColorHover="hover:text-[#7367f0]"
                            textColorActive="text-white"
                            bgColor="bg-transparent"
                            bgColorHover="hover:bg-[#f0efff]"
                            bgColorActive="bg-primary"
                        />
                    </div>
                </div>
                <section className="w-full">
                    <div>
                        <div className="mt-5 mb-10">
                            <div className={`${activeTab === "profile" ? "block" : "hidden"} w-full rounded-2xl shadow-[0_0.1875rem_0.75rem_0_rgba(47,43,61,0.14)] bg-white px-6 py-6 max-[1023px]:mb-30`}>
                                {showResponseProfile && responseErrorProfile.msg && (
                                    <Toast
                                        title={responseErrorProfile.title}
                                        message={responseErrorProfile.msg}
                                        status={responseErrorProfile.status ? "success" : "failure"}
                                    />
                                )}
                                <div className="group relative w-full h-70 shadow-modal rounded-2xl image_size_cover max-lg:h-45 overflow-hidden">
                                    <label
                                        htmlFor="banner_image"
                                        className={`image_banner_display relative block w-full h-full ${isCoverUploading || isCoverDeleting ? "pointer-events-none" : "cursor-pointer"
                                            }`}
                                    >
                                        <span className={`${errorsInputs.coverImage ? "text-red-500" : "text-black"} hidden bg-white/60 backdrop-blur-md rounded-2xl font-bold shadow-md z-10`}>
                                            {
                                                errorsInputs.coverImage
                                                ||
                                                "Upload new Cover"
                                            }
                                        </span>
                                        <Image
                                            src={profileCoverUse}
                                            fill
                                            unoptimized={profileCoverUse.startsWith("/api/private-images/")}

                                            sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 25vw"
                                            loading="eager"
                                            alt="profile cover"
                                            className="object-cover z-0 transition-all duration-300 group-hover:brightness-95"
                                            onError={() => {
                                                if (profileCoverUse !== defaultImageCover.src) {
                                                    setProfileCoverUse(defaultImageCover.src);
                                                }
                                            }}
                                        />
                                        <input
                                            ref={CoverImage}
                                            id="banner_image"
                                            type="file"
                                            hidden
                                            accept="image/jpg, image/jpeg, image/png, image/webp"
                                            disabled={isCoverUploading || isCoverDeleting}
                                            onChange={(e) => {
                                                const coverFile = e.target.files?.[0] ?? null;
                                                if (!coverFile) return;
                                                handleCoverImage(e);
                                            }}
                                        />
                                    </label>
                                    {isCoverUploading && (
                                        <div className="absolute inset-0 z-30 flex items-center justify-center rounded-2xl bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
                                            <div className="flex flex-col items-center bg-gray-900/90 border border-white/15 px-6 py-5 rounded-2xl shadow-2xl max-w-sm w-full mx-4 text-center">
                                                {isCoverUploadSuccess ? (
                                                    <div className="flex flex-col items-center animate-in zoom-in-95 duration-200">
                                                        <div className="w-12 h-12 rounded-full bg-emerald-500/90 text-white flex items-center justify-center mb-2 shadow-lg">
                                                            <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                                                            </svg>
                                                        </div>
                                                        <h5 className="text-sm font-bold text-white">Cover Banner Saved!</h5>
                                                        <p className="text-xs text-emerald-400 mt-0.5">Upload complete</p>
                                                    </div>
                                                ) : (
                                                    <div className="w-full flex flex-col items-center">
                                                        <div className="flex items-center justify-between w-full mb-2">
                                                            <span className="text-xs font-semibold text-white/90 flex items-center gap-2">
                                                                <svg className="w-4 h-4 text-[#7367f0] animate-bounce" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                                                                </svg>
                                                                Uploading Cover Banner
                                                            </span>
                                                            <span className="text-xs font-bold text-[#7367f0] bg-[#7367f0]/20 px-2 py-0.5 rounded-md">
                                                                {coverUploadProgress}%
                                                            </span>
                                                        </div>
                                                        <div className="w-full h-2.5 rounded-full bg-white/10 overflow-hidden relative border border-white/10">
                                                            <div
                                                                className="h-full bg-linear-to-r from-[#7367f0] to-[#9e95f5] rounded-full transition-all duration-200 ease-out"
                                                                style={{ width: `${coverUploadProgress}%` }}
                                                            />
                                                        </div>
                                                        <span className="text-[11px] text-white/60 mt-2">
                                                            {coverUploadProgress < 100 ? "Processing image data..." : "Finalizing..."}
                                                        </span>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    )}
                                    {isCoverDeleting && (
                                        <div className="absolute inset-0 z-30 flex items-center justify-center rounded-2xl bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
                                            <div className="flex flex-col items-center bg-gray-900/90 border border-white/15 px-6 py-4 rounded-2xl shadow-2xl text-center">
                                                <div className="w-8 h-8 border-2 border-red-400 border-t-transparent rounded-full animate-spin mb-2" />
                                                <span className="text-xs font-semibold text-white">Removing cover banner...</span>
                                            </div>
                                        </div>
                                    )}
                                </div>
                                <div className="-mt-38 overflow-hidden relative flex items-start gap-6 p-5 max-w-136 setting_profile">
                                    <div className={`group ${clientData.avatarUrl && !avatarError ? "shadow-lg" : ""} relative w-25 h-28 max-lg:w-33 rounded-2xl image_size_profile overflow-hidden ${errorsInputs.porfileImage ? "border-2 border-red-500" : "border-2 border-white/80"}`}>
                                        {clientData.avatarUrl && !avatarError ? (
                                            <Image
                                                src={profileImageUse}
                                                fill
                                                unoptimized={profileImageUse.startsWith("/api/private-images/")}
                                                sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 25vw"
                                                loading="eager"
                                                alt="profile image"
                                                className="object-cover transition-all duration-300 group-hover:brightness-95"
                                                onError={() => {
                                                    if (profileImageUse !== defaultImageProfile.src)
                                                        setProfileImageUse(defaultImageProfile.src);
                                                    else
                                                        setAvatarError(true);
                                                }}
                                            />
                                        ) : (
                                            <div className="mt-2 avatar_profile">
                                                <Avatar firstName={clientData.firstName} lastName={clientData.lastName} width="w-27" height="h-27" textSize="text-4xl" online={false} onlineDotButtom="bottom-2" onlineDotRight="right-3" />
                                            </div>
                                        )}
                                        {isProfileUploading && (
                                            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center rounded-2xl bg-black/70 backdrop-blur-xs p-2 text-white animate-in fade-in duration-200">
                                                {isProfileUploadSuccess ? (
                                                    <div className="flex flex-col items-center animate-in zoom-in-95 duration-200">
                                                        <div className="w-10 h-10 rounded-full bg-emerald-500/90 text-white flex items-center justify-center mb-1 shadow-lg">
                                                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                                                            </svg>
                                                        </div>
                                                        <span className="text-[11px] font-semibold text-emerald-300">Saved!</span>
                                                    </div>
                                                ) : (
                                                    <div className="flex flex-col items-center">
                                                        <div className="relative w-14 h-14">
                                                            <svg className="w-full h-full -rotate-90" viewBox="0 0 64 64">
                                                                <circle
                                                                    cx="32"
                                                                    cy="32"
                                                                    r={26}
                                                                    stroke="rgba(255,255,255,0.2)"
                                                                    strokeWidth="4"
                                                                    fill="none"
                                                                />
                                                                <circle
                                                                    cx="32"
                                                                    cy="32"
                                                                    r={26}
                                                                    stroke="#7367f0"
                                                                    strokeWidth="4"
                                                                    fill="none"
                                                                    strokeLinecap="round"
                                                                    strokeDasharray={2 * Math.PI * 26}
                                                                    strokeDashoffset={2 * Math.PI * 26 - (profileUploadProgress / 100) * (2 * Math.PI * 26)}
                                                                    className="transition-all duration-200 ease-out"
                                                                />
                                                            </svg>
                                                            <div className="absolute inset-0 flex items-center justify-center">
                                                                <span className="text-white text-xs font-bold">
                                                                    {profileUploadProgress}%
                                                                </span>
                                                            </div>
                                                        </div>
                                                        <span className="text-[10px] font-medium text-white/90 mt-1">Uploading...</span>
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                        {isProfileDeleting && (
                                            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center rounded-2xl bg-black/70 backdrop-blur-xs p-2 text-white animate-in fade-in duration-200">
                                                <div className="w-7 h-7 border-2 border-red-400 border-t-transparent rounded-full animate-spin mb-1" />
                                                <span className="text-[10px] font-medium text-white/90">Removing...</span>
                                            </div>
                                        )}
                                    </div>
                                    <div className="my-auto overflow-hidden">
                                        <div className="mb-5 max-lg:mb-1">
                                            <label
                                                className={`inline-flex py-3 px-4 font-semibold bg-primary text-white rounded-[5px] hover:bg-primary-hover transition-all cursor-pointer ${isProfileUploading || isProfileDeleting ? "opacity-50 pointer-events-none" : ""
                                                    }`}
                                                htmlFor="upload"
                                            >
                                                <span className="block max-lg:hidden">
                                                    {isProfileUploading ? "Uploading photo..." : "Upload new photo"}
                                                </span>
                                                <span className="hidden max-lg:block">
                                                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24">
                                                        <path d="M0 0h24v24H0z" fill="none" />
                                                        <g fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.5">
                                                            <path d="M17 9.002c2.175.012 3.353.109 4.121.877C22 10.758 22 12.172 22 15v1c0 2.829 0 4.243-.879 5.122C20.243 22 18.828 22 16 22H8c-2.828 0-4.243 0-5.121-.878C2 20.242 2 18.829 2 16v-1c0-2.828 0-4.242.879-5.121c.768-.768 1.946-.865 4.121-.877" />
                                                            <path strokeLinejoin="round" d="M12 15V2m0 0l3 3.5M12 2L9 5.5" />
                                                        </g>
                                                    </svg>
                                                </span>
                                                <input
                                                    ref={ProfileImage}
                                                    id="upload"
                                                    type="file"
                                                    hidden
                                                    accept="image/jpg, image/jpeg, image/png, image/webp"
                                                    disabled={isProfileUploading || isProfileDeleting}
                                                    onChange={(e) => {
                                                        const file = e.target.files?.[0] ?? null;
                                                        if (!file) return;
                                                        handleImageChange(e);
                                                    }}
                                                />
                                            </label>
                                        </div>
                                        <div className="upload_info">
                                            <p className={`${errorsInputs.porfileImage ? "hidden" : ""} text-white text-sm max-lg:text-[11px]`}>
                                                Allowed JPG, JPEG, PNG, or WEBP. Max size 5 MB
                                            </p>
                                            {errorsInputs.porfileImage && (
                                                <p className="text-red-500">
                                                    {errorsInputs.porfileImage}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                </div>
                                <div>
                                    <form action="" className="profile_form">
                                        <div className="flex flex-wrap mb-5 form_div_input">
                                            <div className="w-[50%] mt-5 pr-4">
                                                <button
                                                    onClick={(e) => handleDeleteImagesProfile(e, "profileImage")}
                                                    type="button"
                                                    disabled={isProfileDeleting || isProfileUploading}
                                                    className="w-full flex items-center justify-center gap-2 px-3.75 py-[0.426rem] text-[0.9375rem] font-semibold text-[#7367f0] bg-[#7367f0]/10 border border-[#7367f0]/30 rounded-md transition-all duration-200 ease-in-out hover:bg-[#7367f0]/15 hover:border-[#7367f0] focus:outline-none focus:shadow-[0_0_0_2px_rgba(115,103,240,0.2)] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
                                                >
                                                    {isProfileDeleting ? (
                                                        <>
                                                            <span>Deleting Profile Image...</span>
                                                        </>
                                                    ) : (
                                                        <span>Delete Profile Image</span>
                                                    )}
                                                </button>
                                            </div>
                                            <div className="w-[50%] mt-5 pl-4">
                                                <button
                                                    onClick={(e) => handleDeleteImagesProfile(e, "profileCover")}
                                                    type="button"
                                                    disabled={isCoverDeleting || isCoverUploading}
                                                    className="w-full flex items-center justify-center gap-2 px-3.75 py-[0.426rem] text-[0.9375rem] font-semibold text-red-500 bg-red-50 border border-red-200 rounded-md transition-all duration-200 ease-in-out hover:bg-red-100 hover:border-red-300 focus:outline-none focus:shadow-[0_0_0_2px_rgba(239,68,68,0.2)] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
                                                >
                                                    {isCoverDeleting ? (
                                                        <>
                                                            <span>Deleting Profile Cover...</span>
                                                        </>
                                                    ) : (
                                                        <span>Delete Profile Cover</span>
                                                    )}
                                                </button>
                                            </div>
                                            <div className="w-[50%] mt-5 pr-4">
                                                <label className="block mb-1 text-[14px] font-semibold text-gray-700" htmlFor="firstname">First Name:</label>
                                                <input ref={FirstNameRef} id="firstname" className={`${errorsInputs.firstName ? "border-red-500" : ""} block w-full px-3.75 py-[0.426rem] text-[0.9375rem] font-normal leading-relaxed text-[#444050] appearance-none bg-transparent bg-clip-padding border border-[color-mix(in_sRGB,#2f2b3d_22%,#ffffff)] rounded-md transition-all duration-200 ease-in-out hover:border-gray-700 focus:border-[#7367f0] focus:shadow-[0_0_0_2px_rgba(115,103,240,0.2)] focus:outline-none`} type="text"
                                                    placeholder="First Name"
                                                    onChange={(e) => {
                                                        setProfileDataInput((prev) => ({
                                                            ...prev,
                                                            FirstName: e.target.value ?? "",
                                                        }));
                                                    }}
                                                    value={ProfileDataInput.FirstName ?? ""}
                                                />
                                                {errorsInputs.firstName && (<div className="text-red-500 text-sm mt-1">{errorsInputs.firstName}</div>)}
                                            </div>
                                            <div className="w-[50%] mt-5 pl-4">
                                                <label className="block mb-1 text-[14px] font-semibold text-gray-700" htmlFor="lastname">Last Name:</label>
                                                <input ref={lastNameRef} id="lastname" className={`${errorsInputs.lastName ? "border-red-500" : ""} block w-full px-3.75 py-[0.426rem] text-[0.9375rem] font-normal leading-relaxed text-[#444050] appearance-none bg-transparent bg-clip-padding border border-[color-mix(in_sRGB,#2f2b3d_22%,#ffffff)] rounded-md transition-all duration-200 ease-in-out hover:border-gray-700 focus:border-[#7367f0] focus:shadow-[0_0_0_2px_rgba(115,103,240,0.2)] focus:outline-none`} type="text"
                                                    placeholder="Last Name"
                                                    onChange={(e) => {
                                                        setProfileDataInput((prev) => ({
                                                            ...prev,
                                                            LastName: e.target.value ?? "",
                                                        }));
                                                    }}
                                                    value={ProfileDataInput.LastName ?? ""}
                                                />
                                                {errorsInputs.lastName && (<div className="text-red-500 text-sm mt-1">{errorsInputs.lastName}</div>)}
                                            </div>
                                            <div className="w-[50%] mt-5 pr-4">
                                                <label className="block mb-1 text-[14px] font-semibold text-gray-700" htmlFor="email">E-mail:</label>
                                                <input readOnly disabled={true} id="email" className="block w-full px-3.75 py-[0.426rem] text-[0.9375rem] font-normal leading-relaxed text-[#444050] appearance-none bg-transparent bg-clip-padding border border-[color-mix(in_sRGB,#2f2b3d_22%,#ffffff)] rounded-md read-only:cursor-default read-only:bg-gray-50" type="text"
                                                    placeholder="E-mail"
                                                    value={ProfileDataInput.Email ?? ""}
                                                />
                                            </div>
                                            <div className="w-[50%] mt-5 pl-4">
                                                <label className="block mb-1 text-[14px] font-semibold text-gray-700" htmlFor="phonenumber">Phone Number:</label>
                                                <input ref={PhoneNumberRef} id="phonenumber" className={`${errorsInputs.phone ? "border-red-500" : ""} block w-full px-3.75 py-[0.426rem] text-[0.9375rem] font-normal leading-relaxed text-[#444050] appearance-none bg-transparent bg-clip-padding border border-[color-mix(in_sRGB,#2f2b3d_22%,#ffffff)] rounded-md transition-all duration-200 ease-in-out hover:border-gray-700 focus:border-[#7367f0] focus:shadow-[0_0_0_2px_rgba(115,103,240,0.2)] focus:outline-none`}
                                                    type="text"
                                                    placeholder="Phone Number"
                                                    onChange={(e) => {
                                                        setProfileDataInput((prev) => ({
                                                            ...prev,
                                                            PhoneNumber: e.target.value ?? "",
                                                        }));
                                                    }}
                                                    value={ProfileDataInput.PhoneNumber ?? ""}
                                                />
                                                {errorsInputs.phone && (<div className="text-red-500 text-sm mt-1">{errorsInputs.phone}</div>)}
                                            </div>
                                            <div className="w-[50%] mt-5 pr-4">
                                                <label className="block mb-1 text-[14px] font-semibold text-gray-700" htmlFor="age">Age:</label>
                                                <input ref={AgeRef} id="age" className={`${errorsInputs.age ? "border-red-500" : ""} block w-full px-3.75 py-[0.426rem] text-[0.9375rem] font-normal leading-relaxed text-[#444050] appearance-none bg-transparent bg-clip-padding border border-[color-mix(in_sRGB,#2f2b3d_22%,#ffffff)] rounded-md transition-all duration-200 ease-in-out hover:border-gray-700 focus:border-[#7367f0] focus:shadow-[0_0_0_2px_rgba(115,103,240,0.2)] focus:outline-none`}
                                                    type="number"
                                                    placeholder="Age"
                                                    onChange={(e) => {
                                                        setProfileDataInput((prev) => ({
                                                            ...prev,
                                                            Age: e.target.value ?? "",
                                                        }));
                                                    }}
                                                    value={ProfileDataInput.Age ?? ""}
                                                />
                                                {errorsInputs.age && <div className="text-red-500 text-sm mt-1">{errorsInputs.age}</div>}
                                            </div>
                                            <div className="w-[50%] mt-5 pl-4">
                                                <label className="block mb-1 text-[14px] font-semibold text-gray-700" htmlFor="address">Address:</label>
                                                <input ref={AddressRef} id="address" className={`${errorsInputs.address ? "border-red-500" : ""} block w-full px-3.75 py-[0.426rem] text-[0.9375rem] font-normal leading-relaxed text-[#444050] appearance-none bg-transparent bg-clip-padding border border-[color-mix(in_sRGB,#2f2b3d_22%,#ffffff)] rounded-md transition-all duration-200 ease-in-out hover:border-gray-700 focus:border-[#7367f0] focus:shadow-[0_0_0_2px_rgba(115,103,240,0.2)] focus:outline-none`}
                                                    type="text"
                                                    placeholder="Address"
                                                    onChange={(e) => {
                                                        setProfileDataInput((prev) => ({
                                                            ...prev,
                                                            Address: e.target.value ?? "",
                                                        }));
                                                    }}
                                                    value={ProfileDataInput.Address ?? ""}
                                                />
                                                {errorsInputs.address && <div className="text-red-500 text-sm mt-1">{errorsInputs.address}</div>}
                                            </div>
                                            <div className="relative w-[50%] mt-5 pr-4">
                                                <label className="block mb-1 text-[14px] font-semibold text-gray-700" htmlFor="country">Country:</label>
                                                <Select
                                                    selectOptions={countries.map((country) => ({
                                                        optionName: country,
                                                    }))}
                                                    label={ProfileDataInput.Country || "Select your country"}
                                                    clickOption={(value) =>
                                                        setProfileDataInput((prev) => ({
                                                            ...prev,
                                                            Country: value,
                                                        }))
                                                    }
                                                    selectId="country"
                                                    errorStatus={errorsInputs.country ? "border-red-500" : ""}
                                                    listSizeHeight="max-h-50"
                                                />
                                                {errorsInputs.country && <div className="text-red-500 text-sm mt-1">{errorsInputs.country}</div>}
                                            </div>
                                            <div className="relative w-[50%] mt-5 pl-4">
                                                <label className="block mb-1 text-[14px] font-semibold text-gray-700" htmlFor="city">City:</label>
                                                <Select
                                                    selectOptions={
                                                        cities
                                                            ? cities.map((city) => ({
                                                                optionName: city.name,
                                                            }))
                                                            : [{ optionName: "Not found city" }]
                                                    }
                                                    label={ProfileDataInput.City || "Select your city"}
                                                    clickOption={(value: string) => {
                                                        setProfileDataInput((prev) => ({
                                                            ...prev,
                                                            City: value,
                                                        }));
                                                    }}
                                                    selectId="city"
                                                    errorStatus={errorsInputs.city ? "border-red-500" : ""}
                                                    listSizeHeight="max-h-50"
                                                />
                                                {errorsInputs.city && (<div className="text-red-500 text-sm mt-1">{errorsInputs.city}</div>)}
                                            </div>
                                            <div className="relative w-[50%] mt-5 pr-4">
                                                <label className="block mb-1 text-[14px] font-semibold text-gray-700" htmlFor="status">Your Status:</label>
                                                <Select
                                                    selectOptions={
                                                        [{ optionName: "STUDENT" }, { optionName: "EMPLOYEE" }]
                                                    }
                                                    label={ProfileDataInput.YourStatus || "Select your status"}
                                                    clickOption={(value) => {
                                                        setProfileDataInput((prev) => ({
                                                            ...prev,
                                                            YourStatus: value,
                                                        }));
                                                    }}
                                                    selectId="status"
                                                    errorStatus={errorsInputs.status ? "border-red-500" : ""}
                                                    listSizeHeight="max-h-50"
                                                />
                                                {errorsInputs.status && (<div className="text-red-500 text-sm mt-1">{errorsInputs.status}</div>)}
                                            </div>
                                            <div className="w-[50%] mt-5 pl-4">
                                                <label className="block mb-1 text-[14px] font-semibold text-gray-700" htmlFor="InstitutionJob">{ProfileDataInput.YourStatus === "STUDENT"
                                                    ? "Institution"
                                                    : "Job"}:
                                                </label>
                                                <input ref={InstitutionJob} id="InstitutionJob" className={`${errorsInputs.institution_or_job ? "border-red-500" : ""} block w-full px-3.75 py-[0.426rem] text-[0.9375rem] font-normal leading-relaxed text-[#444050] appearance-none bg-transparent bg-clip-padding border border-[color-mix(in_sRGB,#2f2b3d_22%,#ffffff)] rounded-md transition-all duration-200 ease-in-out hover:border-gray-700 focus:border-[#7367f0] focus:shadow-[0_0_0_2px_rgba(115,103,240,0.2)] focus:outline-none`} type="text"
                                                    placeholder={ProfileDataInput.YourStatus === "STUDENT" ? "Institution" : "Job"}
                                                    onChange={(e) => {
                                                        setProfileDataInput((prev) => ({
                                                            ...prev,
                                                            InstitutionJob: e.target.value ?? "",
                                                        }));
                                                    }}
                                                    value={ProfileDataInput.InstitutionJob ?? ""}
                                                />
                                                {errorsInputs.institution_or_job && (<div className="text-red-500 text-sm mt-1">{errorsInputs.institution_or_job}</div>)}
                                            </div>
                                            <div className="relative w-[50%] mt-5 pr-4">
                                                <label className="block mb-1 text-[14px] font-semibold text-gray-700" htmlFor="language">Language:</label>
                                                <Select
                                                    selectOptions={[
                                                        { optionName: "English" },
                                                        { optionName: "French" },
                                                        { optionName: "Arabic" },
                                                        { optionName: "Spanish" },
                                                        { optionName: "German" },
                                                        { optionName: "Italian" },
                                                        { optionName: "Portuguese" },
                                                        { optionName: "Chinese" },
                                                        { optionName: "Japanese" }
                                                    ]}
                                                    label={ProfileDataInput.Language || "Select a language"}
                                                    clickOption={(value) => setProfileDataInput((prev) => ({
                                                        ...prev,
                                                        Language: value,
                                                    }))}
                                                    selectId="language"
                                                    errorStatus={errorsInputs.language ? "border-red-500" : ""}
                                                    listSizeHeight="max-h-38"
                                                />
                                                {errorsInputs.language && (<div className="text-red-500 text-sm mt-1">{errorsInputs.language}</div>)}
                                            </div>

                                            <div className="mt-5 w-full rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-5 text_2f overflow-hidden">
                                                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:block">
                                                    <div className="flex min-w-0 items-center gap-3 pb-2">
                                                        <div className="profile_2f flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                                                            <ShieldCheck className="h-5 w-5 text-primary" />
                                                        </div>
                                                        <div className="min-w-0">
                                                            <h3 className="text-sm font-semibold text-gray-900 sm:text-base">
                                                                Two-Factor Authentication
                                                            </h3>
                                                            <p className="mt-1 text-xs leading-relaxed text-gray-500 sm:text-sm">
                                                                Add an extra layer of security to your account.
                                                            </p>
                                                        </div>
                                                    </div>
                                                    <div className="flex w-full items-center justify-between border-t border-gray-100 pt-5 sm:w-auto sm:justify-end sm:border-0 sm:pt-0 text_2f_toggle">
                                                        <span className="text-sm font-medium text-gray-600 sm:hidden">
                                                            Enable 2FA
                                                        </span>
                                                        <Switch isTrue={clientData.twoFauth} isClicked={handle2FAChange} bgCheckBox="bg-primary" bgInCheckBox="bg-gray-300" />
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="mt-5">
                                            <div className="w-full flex items-center justify-between">
                                                <div>
                                                    <button className="bg-primary text-white py-2 px-5 text-[15px] font-semibold rounded-[5px] hover:bg-primary-hover" onClick={handleSaveProfile}>
                                                        <span className="block max-[400px]:hidden">
                                                            Save Changes
                                                        </span>
                                                        <span className="hidden max-[400px]:block">
                                                            Save
                                                        </span>
                                                    </button>
                                                </div>
                                                <div className="res_btn_setting">
                                                    <button className="bg-gray-500 text-white py-2 px-5 text-[15px] font-semibold rounded-[5px] hover:bg-gray-600"
                                                        onClick={(e) => {
                                                            e.preventDefault();
                                                            setProfileDataInput(ProfileDataBackup)
                                                        }}
                                                    >
                                                        <span className="block max-[400px]:hidden">
                                                            Reset Changes
                                                        </span>
                                                        <span className="hidden max-[400px]:block">
                                                            Reset
                                                        </span>
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </form>
                                </div>
                            </div>
                            <div className={`${activeTab === "skills" ? "block" : "hidden"} w-full overflow-hidden rounded-2xl shadow-[0_0.1875rem_0.75rem_0_rgba(47,43,61,0.14)] bg-white p-6`}>
                                <SkillSettings />
                            </div>
                        </div>
                    </div>
                </section>
            </div>
        </>
    );
}
