'use client';

import { useEffect, useState } from "react";
import SessionVisited from "./SessionVisited";
import SessionCenter from "./sessionCenter";
import Connections from "./Connections";
import Skills from "./skills";
import EmptyState from "./emptyState";
import ActivitesLogs from "./activiteLogs";
import ImageProfile from "@/public/images/profile-default.jpg";
import ImageBanner from "@/public/images/profile-banner.png";
import Image from "next/image";
import Tabs from "./Tabs";
import Avatar from "./avatar";
import { usePagination } from "@/hooks/usePagination";
import FilePreviewModal from "./FilePreviewModal";
import { useConnections } from "@/context/ConnectionsContext";
import type { User as ConnectionUser } from "@/app/(main)/connections/types";
import { useRouter } from "next/navigation";

import {
    Eye,
    Briefcase,
    GraduationCap,
    MapPin,
    Calendar,
    Pencil,
    UserCheck,
    Clock,
    UserPlus,
    User,
    Video,
    History,
    Users,
    CheckCircle2,
    Award,
    Globe,
    Languages,
    Phone,
    Mail,
    Sparkles,
    Activity,
    Code2,
    CalendarDays,
    UserX,
} from "lucide-react";


interface Props {
    clientData: any;
    clientSessionsCreated: any;
    clientSessionsVisited: any;
    clientFrineds: any;
    clientSkills: any;
    clientLogsActivites: any;
    isOwner: boolean;
    friendshipStatus?: string;
}

export default function ProfileClient({
    clientData,
    clientSessionsCreated,
    clientSessionsVisited,
    clientFrineds,
    clientSkills,
    clientLogsActivites,
    isOwner,
    friendshipStatus
}: Props) {
    const { handleConnect } = useConnections();
    const router = useRouter();
    const [clickedProfile, setClickedProfile] = useState(true);
    const [clickedCenter, setClickedCenter] = useState(false);
    const [clickedVisited, setClickedVisited] = useState(false);
    const [clickedConnections, setClickedConnections] = useState(false);
    const [isLoadingProfile, setIsLoadingProfile] = useState(false);
    const [localStatusProfile, setLocalStatusProfile] = useState(friendshipStatus);

    const userRequestProfile: ConnectionUser = {
        id: clientData.id,
        email: clientData.email,
        first_name: clientData.FirstName,
        last_name: clientData.LastName,
    }

    useEffect(() => {
        setLocalStatusProfile(friendshipStatus);
    }, [friendshipStatus]);

    const [profileImageCover, setProfileImageCover] = useState<string>(
        clientData?.profileCover || ImageBanner.src
    );
    const [profileImage, setProfileImage] = useState<string>(
        clientData?.avatarUrl || ImageProfile.src
    );
    const [avatarErrorProfile, setAvatarErrorProfile] = useState(false);

    const [previewModal, setPreviewModal] = useState<{
        isOpen: boolean;
        src?: string | null;
        alt?: string;
        title?: string;
        subtitle?: string;
        fallbackInitials?: {
            firstName?: string | null;
            lastName?: string | null;
        };
    }>({
        isOpen: false,
    });

    const displayName = clientData?.firstName && clientData?.lastName
        ? `${clientData.firstName} ${clientData.lastName}`
        : clientData?.name || "User";
    const handleOpenProfilePreview = () => {
        const hasCustomImage = Boolean(clientData?.avatarUrl && !avatarErrorProfile);
        setPreviewModal({
            isOpen: true,
            src: hasCustomImage ? profileImage : null,
            alt: `${displayName}'s profile photo`,
            title: displayName,
            subtitle: isOwner ? "Your Profile Photo" : "Profile Photo",
            fallbackInitials: {
                firstName: clientData?.firstName || clientData?.name || "U",
                lastName: clientData?.lastName || null,
            },
        });
    };

    const handleOpenCoverPreview = () => {
        setPreviewModal({
            isOpen: true,
            src: profileImageCover,
            alt: `${displayName}'s cover banner`,
            title: displayName,
            subtitle: isOwner ? "Your Cover Banner" : "Cover Banner",
        });
    };

    const formatDate = (dateStr: string) => {
        try {
            const date = new Date(dateStr);
            return new Intl.DateTimeFormat('en-US', {
                dateStyle: 'medium',
            }).format(date);
        } catch {
            return dateStr;
        }
    };

    const {
        currentItems: currentCenterSessions,
        currentPage: centerPage,
        setCurrentPage: setCenterPage,
        totalPages: centerTotalPage,
    } = usePagination(clientSessionsCreated ?? [], 10);

    const {
        currentItems: currentVisitedSessions,
        currentPage: visitedPage,
        setCurrentPage: setVisitedPage,
        totalPages: VisitedPageTotal,
    } = usePagination(clientSessionsVisited, 10);

    const {
        currentItems: currentConnections,
        currentPage: connectionsPage,
        setCurrentPage: setConnectionsPage,
        totalPages: connectionsTotalPages,
    } = usePagination(clientFrineds ?? [], 10);

    const countfriendsAccepted = (): number => {
        return clientFrineds?.filter(
            (friend: any) => friend.friendshipStatus === "ACCEPTED"
        ).length ?? 0;
    };

    const handleConnectClick = async (
        e: React.MouseEvent<HTMLAnchorElement>
    ) => {
        e.stopPropagation();

        if (isOwner) {
            router.push("/profile");
            return;
        }
        if (isLoadingProfile || localStatusProfile === "PENDING" || localStatusProfile === "ACCEPTED") return;
        setIsLoadingProfile(true);
        try {
            await handleConnect(userRequestProfile);
            setLocalStatusProfile("PENDING");
            router.refresh();
        } catch (error) {
            console.error("Connection request failed:", error);
        } finally {
            setIsLoadingProfile(false);
        }
    };

    return (
        <>
            <div className="mx-auto flex w-full max-w-7xl flex-col items-center px-4 sm:px-6 lg:px-8 pb-12 sm:pb-16">
                <div className="mt-6 sm:mt-10 w-full overflow-hidden rounded-2xl bg-white shadow-[0_0.1875rem_0.75rem_0_rgba(47,43,61,0.14)]">
                    <div className="group relative h-44 sm:h-60 md:h-64 w-full bg-gray-100">
                        <Image
                            src={profileImageCover}
                            unoptimized={profileImageCover.startsWith("/api/private-images/")}
                            fill
                            sizes="(max-width: 1024px) 100vw, 1200px"
                            alt="user banner"
                            onError={() => {
                                if (profileImageCover !== ImageBanner.src) {
                                    setProfileImageCover(ImageBanner.src);
                                }
                            }}
                        />
                        <button
                            type="button"
                            onClick={handleOpenCoverPreview}
                            title="Preview cover banner"
                            className="absolute top-3 right-3 sm:top-4 sm:right-6 z-10 flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-black/40 hover:bg-black/60 text-white text-xs font-medium backdrop-blur-md border border-white/20 shadow-md transition-all active:scale-95 cursor-pointer opacity-90 hover:opacity-100"
                        >
                            <Eye className="w-3.5 h-3.5" strokeWidth={2} />
                            <span className="hidden sm:inline">View Cover</span>
                        </button>
                    </div>

                    <div className="px-5 pb-6 pt-0 sm:px-8">
                        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between -mt-14 sm:-mt-16 md:-mt-7 pofile_banner_info">

                            <div className="flex flex-col items-center text-center sm:flex-row sm:items-end sm:text-left gap-4 sm:gap-6 min-w-0 profile_display">
                                <div
                                    role="button" tabIndex={0}
                                    onClick={handleOpenProfilePreview}
                                    onKeyDown={(e) => {
                                        if (e.key === "Enter" || e.key === " ") {
                                            e.preventDefault();
                                            handleOpenProfilePreview();
                                        }
                                    }}
                                    title="Click to view profile picture" aria-label="View profile photo full size"
                                    className="group relative h-30 w-30 sm:h-32 sm:w-32 shrink-0 rounded-full border-4 border-white bg-white shadow-lg overflow-hidden cursor-pointer transition-all duration-200 hover:scale-[1.03] active:scale-[0.98] focus:outline-none focus:ring-4 focus:ring-[#7367f0]/30"
                                >
                                    {clientData?.avatarUrl && !avatarErrorProfile ? (
                                        <Image
                                            src={profileImage}
                                            unoptimized={profileImage.startsWith("/api/private-images/")}
                                            sizes="128px"
                                            fill
                                            alt="user profile"
                                            className="object-cover transition-all duration-200 group-hover:brightness-95"
                                            onError={() => { setAvatarErrorProfile(true); }}
                                            loading="eager"
                                        />
                                    ) : (
                                        <div className="flex h-full w-full items-center justify-center">
                                            <Avatar
                                                firstName={clientData?.firstName || clientData?.name}
                                                lastName={clientData?.lastName || null}
                                                width="w-full"
                                                height="h-full"
                                                textSize="text-3xl sm:text-4xl"
                                                online={false}
                                            />
                                        </div>
                                    )}

                                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center transition-all duration-200 text-white backdrop-blur-[2px] rounded-full">
                                        <Eye className="w-6 h-6 sm:w-7 sm:h-7 drop-shadow-md transform scale-90 group-hover:scale-100 transition-transform duration-200" strokeWidth={2} />
                                        <span className="text-[10px] sm:text-[11px] font-semibold mt-1 tracking-wide drop-shadow-sm">
                                            View photo
                                        </span>
                                    </div>
                                </div>

                                <div className="flex flex-col min-w-0 profile_name">
                                    <h4 className="text-xl sm:text-2xl font-bold text-gray-900 truncate">
                                        {clientData?.firstName && clientData?.lastName
                                            ? `${clientData.firstName} ${clientData.lastName}`
                                            : clientData?.name || "User"}
                                    </h4>

                                    <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-4 gap-y-2 text-[14px] text-gray-500 pt-1.5">

                                        <div className="flex items-center gap-1.5 shrink-0">
                                            {clientData?.status === "STUDENT" ? (
                                                <GraduationCap className="w-4 h-4 shrink-0 text-gray-400" strokeWidth={1.8} />
                                            ) : (
                                                <Briefcase className="w-4 h-4 shrink-0 text-gray-400" strokeWidth={1.8} />
                                            )}
                                            <span className="truncate max-w-[200px] sm:max-w-[260px]" title={clientData?.institutionOrJob || "No bio added yet."}>
                                                {clientData?.institutionOrJob || "No bio added yet."}
                                            </span>
                                        </div>

                                        <div className="flex items-center gap-1.5 shrink-0">
                                            <MapPin className="w-4 h-4 shrink-0 text-gray-400" strokeWidth={1.8} />
                                            <span className="truncate max-w-[150px] sm:max-w-[200px]" title={clientData?.city}>
                                                {clientData?.city || "Unknown location"}
                                            </span>
                                        </div>

                                        <div className="flex items-center gap-1.5 shrink-0">
                                            <Calendar className="w-4 h-4 shrink-0 text-gray-400" strokeWidth={1.8} />
                                            <span className="truncate">
                                                Joined {formatDate(clientData?.createdAt)}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="flex justify-center sm:justify-start lg:justify-end shrink-0 pt-0 lg:pt-0">
                                <a
                                    href={isOwner ? "/settings" : undefined}
                                    className={`inline-flex items-center justify-center rounded-xl px-7 py-3 font-medium transition-all w-full sm:w-auto ${isOwner
                                        ? "bg-primary text-white hover:bg-primary-hover shadow-[0_0.125rem_0.375rem_0_rgba(115,103,240,0.3)]"
                                        : localStatusProfile === "ACCEPTED"
                                            ? "text-green-700 font-semibold bg-green-50 border border-green-200"
                                            : localStatusProfile === "PENDING"
                                                ? "text-amber-700 font-semibold bg-amber-50 border border-amber-200"
                                                : "bg-primary text-white hover:bg-primary-hover shadow-[0_0.125rem_0.375rem_0_rgba(115,103,240,0.3)]"
                                        }`}
                                    onClick={(e) => { handleConnectClick(e) }}
                                >
                                    <button className="flex items-center cursor-pointer border-none gap-2 font-semibold"
                                        disabled={
                                            isLoadingProfile ||
                                            localStatusProfile === "PENDING" ||
                                            localStatusProfile === "ACCEPTED"
                                        }
                                    >
                                        {isOwner ? (
                                            <>
                                                <Pencil className="w-4 h-4 shrink-0" strokeWidth={2} />
                                                <span className="font-bold">Edit Profile</span>
                                            </>
                                        ) : localStatusProfile === "ACCEPTED" ? (
                                            <>
                                                <UserCheck className="w-4 h-4 shrink-0" strokeWidth={2} />
                                                <span>Friends</span>
                                            </>
                                        ) : localStatusProfile === "PENDING" ? (
                                            <>
                                                <Clock className="w-4 h-4 shrink-0" strokeWidth={2} />
                                                <span>Pending</span>
                                            </>
                                        ) : (
                                            <>
                                                <UserPlus className="w-4 h-4 shrink-0" strokeWidth={2} />
                                                <span className="font-bold">Connect</span>
                                            </>
                                        )}
                                    </button>
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="mt-6 relative w-full">
                    <div className="flex flex-wrap justify-center gap-2 sm:gap-3 md:justify-start">
                        <Tabs
                            width="w-[calc(50%-0.25rem)] sm:w-auto sm:min-w-[140px] md:min-w-[160px]"
                            tabsElements={[
                                {
                                    urlPath: "",
                                    buttonName: "Profile",
                                    icon: <User className="w-4.5 h-4.5 shrink-0" strokeWidth={clickedProfile ? 2.2 : 1.8} />,
                                    clickedTab: () => {
                                        setClickedProfile(true);
                                        setClickedCenter(false);
                                        setClickedVisited(false);
                                        setClickedConnections(false);
                                    },
                                    active: clickedProfile
                                },
                                {
                                    urlPath: "",
                                    buttonName: "Sessions",
                                    icon: <Video className="w-4.5 h-4.5 shrink-0" strokeWidth={clickedCenter ? 2.2 : 1.8} />,
                                    clickedTab: () => {
                                        setClickedProfile(false);
                                        setClickedVisited(false);
                                        setClickedConnections(false);
                                        setClickedCenter(true);
                                    },
                                    active: clickedCenter
                                },
                                {
                                    urlPath: "",
                                    buttonName: "Visited",
                                    icon: <History className="w-4.5 h-4.5 shrink-0" strokeWidth={clickedVisited ? 2.2 : 1.8} />,
                                    clickedTab: () => {
                                        setClickedProfile(false);
                                        setClickedConnections(false);
                                        setClickedCenter(false);
                                        setClickedVisited(true);
                                    },
                                    active: clickedVisited
                                },
                                {
                                    urlPath: "",
                                    buttonName: "Connections",
                                    icon: <Users className="w-4.5 h-4.5 shrink-0" strokeWidth={clickedConnections ? 2.2 : 1.8} />,
                                    clickedTab: () => {
                                        setClickedProfile(false);
                                        setClickedVisited(false);
                                        setClickedCenter(false);
                                        setClickedConnections(true);
                                    },
                                    active: clickedConnections
                                },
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

                <div className="w-full relative">
                    <section className={`transition-all duration-300 ease-out ${clickedProfile ? "relative opacity-100 scale-100" : "hidden opacity-0 scale-95 pointer-events-none"}`}>
                        <div className="my-8 sm:my-10 flex flex-col lg:flex-row gap-6">
                            <div className="w-full lg:w-[300px] xl:w-[350px] shrink-0 flex flex-col gap-6">
                                <div className="bg-white p-6 rounded-2xl shadow-[0_0.1875rem_0.75rem_0_rgba(47,43,61,0.14)]">
                                    <h2 className="text-title mb-4 font-bold text-sm tracking-wider uppercase text-gray-500">ABOUT</h2>
                                    <div className="flex items-center text-text mb-4 text-[14px]">
                                        <div className="w-8 h-8 rounded-xl bg-gray-100/90 flex items-center justify-center shrink-0 text-gray-500 shadow-2xs">
                                            <User className="w-4 h-4" strokeWidth={1.8} />
                                        </div>
                                        <strong className="ml-3 font-semibold text-gray-700 shrink-0">Full Name:</strong>
                                        <span className="ml-2 text-title truncate min-w-0 flex-1">
                                            {clientData?.firstName && clientData?.lastName
                                                ? `${clientData.firstName.charAt(0).toUpperCase() + clientData.firstName.slice(1)} ${clientData.lastName.charAt(0).toUpperCase() + clientData.lastName.slice(1)}`
                                                : clientData?.name ? clientData.name.charAt(0).toUpperCase() + clientData.name.slice(1) : "Not specified"}
                                        </span>
                                    </div>

                                    <div className="flex items-center text-text mb-4 text-[14px]">
                                        <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100/60 flex items-center justify-center shrink-0 shadow-2xs">
                                            <CheckCircle2 className="w-4 h-4" strokeWidth={2} />
                                        </div>
                                        <strong className="ml-3 font-semibold text-gray-700 shrink-0">Status:</strong>
                                        <span className="ml-2 text-title truncate min-w-0 flex-1 font-medium">
                                            {clientData ? "Active" : "Removed"}
                                        </span>
                                    </div>
                                    <div className="flex items-center text-text mb-4 text-[14px]">
                                        <div className="w-8 h-8 rounded-xl bg-purple-50 text-[#7367f0] border border-purple-100/60 flex items-center justify-center shrink-0 shadow-2xs">
                                            <Award className="w-4 h-4" strokeWidth={2} />
                                        </div>
                                        <strong className="ml-3 font-semibold text-gray-700 shrink-0">Role:</strong>
                                        <span className="ml-2 text-title truncate min-w-0 flex-1 font-medium">
                                            {clientData?.status
                                                ? clientData.status.charAt(0).toUpperCase() + clientData.status.slice(1)
                                                : "Not specified"}
                                        </span>
                                    </div>
                                    <div className="flex items-center text-text mb-4 text-[14px]">
                                        <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 border border-blue-100/60 flex items-center justify-center shrink-0 shadow-2xs">
                                            {clientData?.status === "STUDENT" ? (
                                                <GraduationCap className="w-4 h-4" strokeWidth={1.8} />
                                            ) : (
                                                <Briefcase className="w-4 h-4" strokeWidth={1.8} />
                                            )}
                                        </div>
                                        <strong className="ml-3 font-semibold text-gray-700 shrink-0">
                                            {clientData?.status === "STUDENT" ? "Institution:" : "Job:"}
                                        </strong>
                                        <span className="ml-2 text-title truncate min-w-0 flex-1 font-medium" title={clientData?.institutionOrJob || "Not specified"}>
                                            {clientData?.institutionOrJob || "Not specified"}
                                        </span>
                                    </div>
                                    <div className="flex items-center text-text mb-4 text-[14px]">
                                        <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 border border-amber-100/60 flex items-center justify-center shrink-0 shadow-2xs">
                                            <Globe className="w-4 h-4" strokeWidth={1.8} />
                                        </div>
                                        <strong className="ml-3 font-semibold text-gray-700 shrink-0">Country:</strong>
                                        <span className="ml-2 text-title truncate min-w-0 flex-1 font-medium">
                                            {clientData?.country || clientData?.city || "Unknown location"}
                                        </span>
                                    </div>
                                    <div className="flex items-center text-text text-[14px]">
                                        <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100/60 flex items-center justify-center shrink-0 shadow-2xs">
                                            <Languages className="w-4 h-4" strokeWidth={1.8} />
                                        </div>
                                        <strong className="ml-3 font-semibold text-gray-700 shrink-0">Language:</strong>
                                        <span className="ml-2 text-title truncate min-w-0 flex-1 font-medium">
                                            {clientData?.language ? clientData.language.charAt(0).toUpperCase() + clientData.language.slice(1) : "Not specified"}
                                        </span>
                                    </div>
                                </div>
                                <div className="bg-white p-6 rounded-2xl shadow-[0_0.1875rem_0.75rem_0_rgba(47,43,61,0.14)]">
                                    <h2 className="text-title mb-4 font-bold text-sm tracking-wider uppercase text-gray-500">CONTACTS</h2>
                                    <div className="flex items-center text-text mb-4 text-[14px]">
                                        <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100/60 flex items-center justify-center shrink-0 shadow-2xs">
                                            <Phone className="w-4 h-4" strokeWidth={1.8} />
                                        </div>
                                        <strong className="ml-3 font-semibold text-gray-700 shrink-0">Contact:</strong>
                                        <span className="ml-2 text-title truncate min-w-0 flex-1 font-medium">
                                            {clientData?.phoneNumber || "Not specified"}
                                        </span>
                                    </div>
                                    <div className="flex items-center text-text text-[14px]">
                                        <div className="w-8 h-8 rounded-xl bg-sky-50 text-sky-600 border border-sky-100/60 flex items-center justify-center shrink-0 shadow-2xs">
                                            <Mail className="w-4 h-4" strokeWidth={1.8} />
                                        </div>
                                        <strong className="ml-3 font-semibold text-gray-700 shrink-0">Email:</strong>
                                        <span className="ml-2 text-title truncate min-w-0 flex-1 font-medium" title={clientData?.email}>
                                            {clientData?.email || "Not specified"}
                                        </span>
                                    </div>
                                </div>
                                <div className="bg-white p-6 rounded-2xl shadow-[0_0.1875rem_0.75rem_0_rgba(47,43,61,0.14)]">
                                    <h2 className="text-title mb-4 font-bold text-sm tracking-wider uppercase text-gray-500">OVERVIEW</h2>
                                    <div className="flex items-center text-text mb-4 text-[14px]">
                                        <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 border border-amber-100/60 flex items-center justify-center shrink-0 shadow-2xs">
                                            <Sparkles className="w-4 h-4" strokeWidth={1.8} />
                                        </div>
                                        <strong className="ml-3 font-semibold text-gray-700 shrink-0">Total Session:</strong>
                                        <span className="ml-2 text-title truncate min-w-0 flex-1 font-medium">
                                            {(clientSessionsCreated?.length + clientSessionsVisited?.length) 
                                            || 0}
                                        </span>
                                    </div>
                                    <div className="flex items-center text-text mb-4 text-[14px]">
                                        <div className="w-8 h-8 rounded-xl bg-purple-50 text-[#7367f0] border border-purple-100/60 flex items-center justify-center shrink-0 shadow-2xs">
                                            <Video className="w-4 h-4" strokeWidth={1.8} />
                                        </div>
                                        <strong className="ml-3 font-semibold text-gray-700 shrink-0">Sessions Created:</strong>
                                        <span className="ml-2 text-title truncate min-w-0 flex-1 font-medium">
                                            {clientSessionsCreated?.length || 0}
                                        </span>
                                    </div>
                                    <div className="flex items-center text-text text-[14px]">
                                        <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100/60 flex items-center justify-center shrink-0 shadow-2xs">
                                            <Users className="w-4 h-4" strokeWidth={1.8} />
                                        </div>
                                        <strong className="ml-3 font-semibold text-gray-700 shrink-0">Connections:</strong>
                                        <span className="ml-2 text-title truncate min-w-0 flex-1 font-medium">
                                            {countfriendsAccepted()}
                                        </span>
                                    </div>
                                </div>
                            </div>
                            <div className="w-full flex-1 min-w-0 flex flex-col gap-6">
                                <div className="bg-white p-6 rounded-2xl shadow-[0_0.1875rem_0.75rem_0_rgba(47,43,61,0.14)]">
                                    <h2 className="inline-flex items-center gap-2 text-title mb-4 font-bold text-sm tracking-wider uppercase text-gray-500">
                                        <Activity className="w-4.5 h-4.5 text-[#7367f0]" strokeWidth={2} />
                                        Activity Timeline
                                    </h2>

                                    {clientLogsActivites && clientLogsActivites.length > 0 ? (
                                        <div className="flex flex-col gap-4">
                                            {clientLogsActivites.map((log: any) => (
                                                <ActivitesLogs
                                                    key={log.id}
                                                    action={log.action}
                                                    title={log.action}
                                                    createdAt={log.createdAt}
                                                    description={log.description}
                                                    entityType={log.entityType}
                                                />
                                            )
                                            )}
                                        </div>
                                    ) : (
                                        <EmptyState
                                            icon={<Activity className="w-12 h-12 stroke-[1.6]" />}
                                            errorMsg="No Activity Timeline yet"
                                            errorDescription={isOwner ? `Add Skills or Create A Session To See Your Activity Timeline` : `${clientData?.firstName ? clientData.firstName.charAt(0).toUpperCase() + clientData.firstName.slice(1) : clientData?.name?.charAt(0).toUpperCase() + clientData?.name?.slice(1)} hasn't done any Activity Timeline to display yet.`}
                                            linkToNav="/sessions"
                                            profileOwner={isOwner}
                                            navName="Create New Session"
                                            hintMsg="Your Activity Timeline will appear here."
                                        />
                                    )}
                                </div>
                                <div className="bg-white p-6 rounded-2xl shadow-[0_0.1875rem_0.75rem_0_rgba(47,43,61,0.14)] max-h-64 overflow-y-hidden">
                                    <h2 className="text-title mb-4 font-bold text-sm tracking-wider uppercase text-gray-500">SKILLS</h2>
                                    <div className="grid w-full grid-cols-1 gap-[18px] max-h-40 overflow-y-scroll">
                                        {clientSkills && clientSkills.length !== 0 ? (
                                            clientSkills.map((skill: any) => (
                                                <Skills
                                                    key={skill.skillName}
                                                    SkillName={skill.skillName}
                                                    SkillRate={skill.proficiencyStars}
                                                    YearSkillEx={skill.YearsOfExperience}
                                                />
                                            ))
                                        ) : (
                                            <EmptyState
                                                icon={<Code2 className="w-12 h-12 stroke-[1.6]" />}
                                                errorMsg="No skills yet"
                                                errorDescription={isOwner ? `Share your skills and experiences with us.` : `${clientData?.firstName ? clientData.firstName.charAt(0).toUpperCase() + clientData.firstName.slice(1) : clientData?.name?.charAt(0).toUpperCase() + clientData?.name?.slice(1)} hasn't added any skills to display yet.`}
                                                linkToNav="/settings"
                                                profileOwner={isOwner}
                                                navName="Create New Skills"
                                                hintMsg="Your created Skills will appear here."
                                            />
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>
                    <section className={`transition-all duration-300 ease-out ${clickedCenter ? "relative opacity-100 scale-100" : "hidden opacity-0 scale-95 pointer-events-none"}`}>
                        <div className="my-8 sm:my-10">
                            <div className={`${!clientSessionsCreated || clientSessionsCreated.length === 0 ? "flex justify-center items-center" : "grid grid-cols-1 md:grid-cols-2 gap-5"}`}>
                                {clientSessionsCreated && clientSessionsCreated.length !== 0 ? (
                                    currentCenterSessions.map((session: any) => {
                                        const averageRating =
                                            session.reviews.length > 0
                                                ? session.reviews.reduce(
                                                    (sum: any, review: any) => sum + review.rating,
                                                    0
                                                ) / session.reviews.length
                                                : 0;

                                        return (
                                            <SessionCenter
                                                key={session.id}
                                                sessionId={String(session.id)}
                                                sessionTitle={session.title}
                                                sessionSubject={session.topic}
                                                createdName={
                                                    [session.host.firstName, session.host.lastName]
                                                        .filter(Boolean)
                                                        .join(" ") || session.host.name
                                                }
                                                createdTime={session.date}
                                                sessionTime={session.time}
                                                endTime={session.endTime ?? undefined}
                                                status={session.status}
                                                ratingFeedback={averageRating}
                                            />
                                        );
                                    })
                                ) : (
                                    <EmptyState
                                        icon={<CalendarDays className="w-12 h-12 stroke-[1.6]" />}
                                        errorMsg="No sessions yet"
                                        errorDescription={isOwner ? `You haven't created any sessions yet. Start a new session to connect, collaborate, and share your knowledge with others.` : `${clientData?.firstName ? clientData.firstName.charAt(0).toUpperCase() + clientData.firstName.slice(1) : clientData?.name?.charAt(0).toUpperCase() + clientData?.name?.slice(1)} hasn't created any sessions to display yet.`}
                                        linkToNav="/sessions"
                                        profileOwner={isOwner}
                                        navName="Create New Session"
                                        hintMsg="Your created sessions will appear here."
                                    />
                                )}
                            </div>

                            {clientSessionsCreated && clientSessionsCreated.length > 10 && (
                                <div className="mt-8 flex items-center justify-center gap-4">
                                    <button
                                        disabled={centerPage === 1}
                                        onClick={() => setCenterPage((page) => page - 1)}
                                        className="rounded-lg border border-[#4F46E5] bg-white px-5 py-2 text-sm font-semibold text-[#4F46E5] transition-all duration-200 hover:bg-[#4F46E5] hover:text-white active:scale-95 disabled:cursor-not-allowed disabled:border-gray-200 disabled:bg-gray-100 disabled:text-gray-400 disabled:opacity-60 disabled:active:scale-100"
                                    >
                                        Previous
                                    </button>
                                    <span className="text-sm font-medium text-gray-600">
                                        Page <span className="font-bold text-[#4F46E5]">{centerPage}</span> of {centerTotalPage}
                                    </span>
                                    <button
                                        disabled={centerPage === centerTotalPage}
                                        onClick={() => setCenterPage((page) => page + 1)}
                                        className="rounded-lg border border-[#4F46E5] bg-white px-5 py-2 text-sm font-semibold text-[#4F46E5] transition-all duration-200 hover:bg-[#4F46E5] hover:text-white active:scale-95 disabled:cursor-not-allowed disabled:border-gray-200 disabled:bg-gray-100 disabled:text-gray-400 disabled:opacity-60 disabled:active:scale-100"
                                    >
                                        Next
                                    </button>
                                </div>
                            )}
                        </div>
                    </section>
                    <section className={`transition-all duration-300 ease-out ${clickedVisited ? "relative opacity-100 scale-100" : "hidden opacity-0 scale-95 pointer-events-none"}`}>
                        <div className="my-8 sm:my-10">
                            <div className={`${!clientSessionsVisited || clientSessionsVisited.length === 0 ? "flex justify-center items-center" : "grid grid-cols-1 md:grid-cols-2 gap-5"}`}>
                                {clientSessionsVisited && clientSessionsVisited.length !== 0 ? (
                                    currentVisitedSessions.map((sessionVisite: any) => {
                                        const ratingAverage =
                                            sessionVisite.session.reviews?.length > 0
                                                ? sessionVisite.session.reviews.reduce(
                                                    (sum: number, review: any) => sum + review.rating,
                                                    0
                                                ) / sessionVisite.session.reviews.length
                                                : 0;

                                        return (
                                            <SessionVisited
                                                key={sessionVisite.session.id}
                                                sessionTitle={sessionVisite.session.title}
                                                sessionSubject={sessionVisite.session.topic}
                                                createdName={
                                                    [
                                                        sessionVisite.session.host?.firstName,
                                                        sessionVisite.session.host?.lastName,
                                                    ]
                                                        .filter(Boolean)
                                                        .join(" ") || sessionVisite.session.host?.name
                                                }
                                                createdTime={sessionVisite.session.date}
                                                ratingFeedback={ratingAverage}
                                                sessionId={sessionVisite.session.id}
                                                userName={sessionVisite?.session?.host?.userName}
                                            />
                                        );
                                    })
                                ) : (
                                    <EmptyState
                                        icon={<History className="w-12 h-12 stroke-[1.6]" />}
                                        errorMsg="No sessions yet"
                                        errorDescription={isOwner ? `You haven't visited any sessions yet. Explore available sessions to connect, collaborate, and learn from others.` : `${clientData?.firstName ? clientData.firstName.charAt(0).toUpperCase() + clientData.firstName.slice(1) : clientData?.name?.charAt(0).toUpperCase() + clientData?.name?.slice(1)} hasn't visited any sessions to display yet.`}
                                        linkToNav="/sessions"
                                        profileOwner={isOwner}
                                        navName="Explore Sessions"
                                        hintMsg="Your visited sessions will appear here."
                                    />
                                )}
                            </div>

                            {clientSessionsVisited && clientSessionsVisited.length > 10 && (
                                <div className="mt-8 flex items-center justify-center gap-4">
                                    <button
                                        disabled={visitedPage === 1}
                                        onClick={() => setVisitedPage((page) => page - 1)}
                                        className="rounded-lg border border-[#4F46E5] bg-white px-5 py-2 text-sm font-semibold text-[#4F46E5] transition-all duration-200 hover:bg-[#4F46E5] hover:text-white active:scale-95 disabled:cursor-not-allowed disabled:border-gray-200 disabled:bg-gray-100 disabled:text-gray-400 disabled:opacity-60 disabled:active:scale-100"
                                    >
                                        Previous
                                    </button>
                                    <span className="text-sm font-medium text-gray-600">
                                        Page <span className="font-bold text-[#4F46E5]">{visitedPage}</span> of {VisitedPageTotal}
                                    </span>
                                    <button
                                        disabled={visitedPage === VisitedPageTotal}
                                        onClick={() => setVisitedPage((page) => page + 1)}
                                        className="rounded-lg border border-[#4F46E5] bg-white px-5 py-2 text-sm font-semibold text-[#4F46E5] transition-all duration-200 hover:bg-[#4F46E5] hover:text-white active:scale-95 disabled:cursor-not-allowed disabled:border-gray-200 disabled:bg-gray-100 disabled:text-gray-400 disabled:opacity-60 disabled:active:scale-100"
                                    >
                                        Next
                                    </button>
                                </div>
                            )}
                        </div>
                    </section>
                    <section className={`transition-all duration-300 ease-out ${clickedConnections ? "relative opacity-100 scale-100" : "hidden opacity-0 scale-95 pointer-events-none"}`}>
                        <div className="my-8 sm:my-10">
                            <div className={`${!clientFrineds || clientFrineds.length === 0 ? "flex justify-center items-center" : "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 justify-items-center"}`}>
                                {clientFrineds && clientFrineds.length !== 0 ? (
                                    currentConnections.map(
                                        (friend: any) => (
                                            <Connections
                                                key={friend.id}
                                                userName={friend.userName}
                                                imagePath={friend.avatarUrl || ImageProfile.src}
                                                userFirstName={friend.firstName ?? friend.name}
                                                userLastName={friend.lastName ?? ""}
                                                userJob={friend.institutionOrJob}
                                                userSkills={friend.userSkills.map(
                                                    (skill: any) => skill.skillName
                                                )}
                                                userTags={[
                                                    {
                                                        Totalnumber: friend.quizzesCount,
                                                        subject: "Quizzes",
                                                    },
                                                    {
                                                        Totalnumber: friend.friendsCount,
                                                        subject: "Followers",
                                                    },
                                                    {
                                                        Totalnumber: friend.sessions.length,
                                                        subject: "Sessions",
                                                    },
                                                ]}
                                                isOwner={friend.isOwnerFriend}
                                                friendShepStatus={friend.friendshipStatus}
                                                id={friend.id}
                                                email={friend.email}
                                                profileCover={friend.profileCover}
                                            />
                                        )
                                    )
                                ) : (
                                    <EmptyState
                                        icon={<UserX className="w-12 h-12 stroke-[1.6]" />}
                                        errorMsg="No connections yet"
                                        errorDescription={isOwner ? `Discover people, connect with other learners, and build your network to share knowledge and grow together.` : `${clientData?.firstName ? clientData.firstName.charAt(0).toUpperCase() + clientData.firstName.slice(1) : clientData?.name?.charAt(0).toUpperCase() + clientData?.name?.slice(1)} hasn't added any connections yet.`}
                                        linkToNav="/friends"
                                        profileOwner={isOwner}
                                        navName="Find Connection"
                                        hintMsg="Your connections will appear here."
                                    />
                                )}
                            </div>

                            {clientFrineds && clientFrineds.length > 10 && (
                                <div className="mt-8 flex items-center justify-center gap-4">
                                    <button
                                        disabled={connectionsPage === 1}
                                        onClick={() => setConnectionsPage((page) => page - 1)}
                                        className="rounded-lg border border-[#4F46E5] bg-white px-5 py-2 text-sm font-semibold text-[#4F46E5] transition-all duration-200 hover:bg-[#4F46E5] hover:text-white active:scale-95 disabled:cursor-not-allowed disabled:border-gray-200 disabled:bg-gray-100 disabled:text-gray-400 disabled:opacity-60 disabled:active:scale-100"
                                    >
                                        Previous
                                    </button>
                                    <span className="text-sm font-medium text-gray-600">
                                        Page <span className="font-bold text-[#4F46E5]">{connectionsPage}</span> of {connectionsTotalPages}
                                    </span>
                                    <button
                                        disabled={connectionsPage === connectionsTotalPages}
                                        onClick={() => setConnectionsPage((page) => page + 1)}
                                        className="rounded-lg border border-[#4F46E5] bg-white px-5 py-2 text-sm font-semibold text-[#4F46E5] transition-all duration-200 hover:bg-[#4F46E5] hover:text-white active:scale-95 disabled:cursor-not-allowed disabled:border-gray-200 disabled:bg-gray-100 disabled:text-gray-400 disabled:opacity-60 disabled:active:scale-100"
                                    >
                                        Next
                                    </button>
                                </div>
                            )}
                        </div>
                    </section>
                </div>
            </div>
            <FilePreviewModal
                isOpen={previewModal.isOpen}
                onClose={() => setPreviewModal((prev) => ({ ...prev, isOpen: false }))}
                src={previewModal.src}
                alt={previewModal.alt}
                title={previewModal.title}
                subtitle={previewModal.subtitle}
                fallbackInitials={previewModal.fallbackInitials}
            />
        </>
    );
}
