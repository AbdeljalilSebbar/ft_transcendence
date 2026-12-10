"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import Avatar from "./avatar";
import { useEffect, useState } from "react";
import { useConnections } from "@/context/ConnectionsContext";
import { User } from "@/app/(main)/connections/types";


interface Tags {
	Totalnumber: number;
	subject: string;
}

interface ConnectionsProps {
	id: string;
	email: string;
	userName: string;
	imagePath: string;
	userFirstName: string;
	userLastName: string;
	userJob: string;
	userSkills?: string[];
	userTags: Tags[];
	isOwner: Boolean;
	friendShepStatus: string;
	profileCover: string;
}

export default function Connections({ id, email, userName, imagePath, userFirstName, userLastName, userJob, userSkills = [], userTags = [], isOwner, friendShepStatus, profileCover }: ConnectionsProps) {
	const router = useRouter();
	const [isLoading, setIsLoading] = useState(false);
	const [localStatus, setLocalStatus] = useState(friendShepStatus);
	const [imagePathError, setImagePathError] = useState(false);

	useEffect(() => {
		setLocalStatus(friendShepStatus);
	}, [friendShepStatus]);

	const handleProfileClick = () => {
		router.push(`/profile/${userName}`);
	};

	const { handleConnect } = useConnections();
	const userRequest: User = {
		id,
		email,
		first_name: userFirstName,
		last_name: userLastName,
	}

	const handleConnectClick = async (
		e: React.MouseEvent<HTMLButtonElement>
	) => {
		e.stopPropagation();

		if (isOwner) {
			router.push("/profile");
			return;
		}
		if (isLoading || localStatus === "PENDING" || localStatus === "ACCEPTED") return;
		setIsLoading(true);
		try {
			await handleConnect(userRequest);
			setLocalStatus("PENDING");
			router.refresh();
		} catch (error) {
			console.error("Connection request failed:", error);
		} finally {
			setIsLoading(false);
		}
	};

	return (
		<div
			className="group truncate w-full max-w-82 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl cursor-pointer">
			<div className="relative px-6 pt-7 pb-5 text-center">
				{profileCover ?
					<div className="absolute inset-x-0 top-0 h-30">
						<Image
							src={profileCover}
							fill
							unoptimized={profileCover.startsWith("/api/private-images/")}
							sizes="(max-width: 1024px) 100vw, 1200px"
							loading="eager"
							alt="Profile cover"
						/>
					</div>
					: <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-r from-primary/15 via-primary/10 to-primary/10" />
				}
				<div className="relative mx-auto mb-4 mt-4 h-30 w-30">
					<div className="absolute -inset-1 rounded-full bg-primary/25 transition-transform duration-300 group-hover:scale-110" />
					{imagePath && !imagePathError ?
						<Image
							src={imagePath}
							fill
							unoptimized={imagePath.startsWith("/api/private-images/")}
							sizes="100px"
							alt={`${userFirstName} ${userLastName}'s profile picture`}
							className=" relative rounded-full border-4 border-white object-cover shadow-md"
							onClick={handleProfileClick}
							onError={() => {
								setImagePathError(true);
							}}
							loading="eager"
						/>
						:
						<div className="mt-2" onClick={handleProfileClick}>
							<Avatar firstName={userFirstName} lastName={userLastName} width="w-27" height="h-27 mt-[6px]" textSize="text-4xl" online={true} onlineDotButtom="bottom-2" onlineDotRight="right-3" />
						</div>
					}
				</div>
				<h3 className="truncate px-2 text-lg font-bold text-[#444050]" onClick={handleProfileClick}>
					{userFirstName} {userLastName}
				</h3>
				<p className="mt-1 truncate px-2 text-sm text-gray-500" title={userJob}>
					{userJob || "Role not specified"}
				</p>
			</div>
			{userSkills.length > 0 ? (
				<div className="px-6 pb-5">
					<div className="flex flex-wrap justify-center gap-2">
						{userSkills.slice(0, 3).map((skill) => (
							<span key={skill} className="rounded-full bg-gray-50 px-3 py-1.5 text-xs font-medium  text-gray-600 ring-1 ring-gray-100">
								{skill}
							</span>
						))}
						{userSkills.length > 3 && (
							<span className="rounded-full bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary">
								+{userSkills.length - 3}
							</span>
						)}
					</div>
				</div>
			) :
				<div className="px-6 pb-5">
					<div className="flex flex-wrap justify-center gap-2">

						<span className="rounded-full bg-gray-50 px-3 py-1.5 text-xs font-medium  text-gray-600 ring-1 ring-gray-100">
							Skills not specified
						</span>
					</div>
				</div>
			}
			{userTags.length > 0 && (
				<div className={`${!userSkills || userSkills.length === 0 ? "" : ""} mx-6 border-t border-gray-100 pt-5`}>
					<div className="flex items-center justify-center">
						{userTags.slice(0, 3).map((tag, index) => (
							<div key={`${tag.subject}-${index}`} className={`flex-1 text-center ${index !== 0 ? "border-l border-gray-100" : ""}`}>
								<p className="text-base font-bold text-[#444050]">
									{tag.Totalnumber < 100 ? tag.Totalnumber : '+'+99}
								</p>
								<p className="mt-0.5 text-xs text-gray-400">
									{tag.subject}
								</p>
							</div>
						))}
					</div>
				</div>
			)}
			<div className={`${!userSkills || userSkills.length === 0 ? "" : ""} p-6`}>
				<a href={undefined}>
					<button
						type="button"
						disabled={
							isLoading ||
							localStatus === "PENDING" ||
							localStatus === "ACCEPTED"
						}
						onClick={(e) => {
							handleConnectClick(e);
						}}
						className={`flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition-all duration-200 active:scale-[0.98] cursor-pointer
        						${isOwner ? "cursor-default border border-gray-200 bg-gray-50 text-gray-500 shadow-none"
								: localStatus === "PENDING"
									? "text-amber-700"
									: localStatus === "ACCEPTED"
										? "text-green-700"
										: isLoading ? "bg-white border border-primary/20"
											: "border border-primary/20 bg-primary text-white shadow-sm hover:bg-primary-hover hover:shadow-md"
							}`}>
						{isLoading ?
							<span className="inline-flex justify-center items-center">
								<svg xmlns={`http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24`} className="text-primary w-6 h-6">
									<path fill="currentColor" d="M12,1A11,11,0,1,0,23,12,11,11,0,0,0,12,1Zm0,19a8,8,0,1,1,8-8A8,8,0,0,1,12,20Z" opacity={0.25}></path>
									<path fill="currentColor" d="M12,4a8,8,0,0,1,7.89,6.7A1.53,1.53,0,0,0,21.38,12h0a1.5,1.5,0,0,0,1.48-1.75,11,11,0,0,0-21.72,0A1.5,1.5,0,0,0,2.62,12h0a1.53,1.53,0,0,0,1.49-1.3A8,8,0,0,1,12,4Z">
										<animateTransform attributeName="transform" dur="0.75s" repeatCount="indefinite" type="rotate" values="0 12 12;360 12 12"></animateTransform>
									</path>
								</svg>
							</span>
							: isOwner ? (
								<>
									<svg
										xmlns="http://www.w3.org/2000/svg"
										width="20"
										height="20"
										viewBox="0 0 24 24"
										fill="none"
										stroke="currentColor"
										strokeWidth="1.8"
										strokeLinecap="round"
										strokeLinejoin="round"
									>
										<circle cx="12" cy="8" r="4" />
										<path d="M5 21v-2a7 7 0 0 1 14 0v2" />
									</svg>
									<span>My Profile</span>
								</>
							) : localStatus === "PENDING" ? (
								<>
									<svg
										xmlns="http://www.w3.org/2000/svg"
										width="20"
										height="20"
										viewBox="0 0 24 24"
										fill="none"
										stroke="currentColor"
										strokeWidth="1.8"
										strokeLinecap="round"
										strokeLinejoin="round"
									>
										<circle cx="12" cy="12" r="9" />
										<path d="M12 7v5l3 2" />
									</svg>
									<span>Pending</span>
								</>
							) : localStatus === "ACCEPTED" ? (
								<>
									<svg
										xmlns="http://www.w3.org/2000/svg"
										width="20"
										height="20"
										viewBox="0 0 24 24"
										fill="none"
										stroke="currentColor"
										strokeWidth="1.8"
										strokeLinecap="round"
										strokeLinejoin="round"
									>
										<path d="m5 12 4 4L19 6" />
									</svg>
									<span>Friends</span>
								</>
							) : (
								<>
									<svg
										xmlns="http://www.w3.org/2000/svg"
										width="20"
										height="20"
										viewBox="0 0 24 24"
										fill="none"
										stroke="currentColor"
										strokeWidth="1.8"
										strokeLinecap="round"
										strokeLinejoin="round"
									>
										<path d="M15 12h6" />
										<path d="M18 9v6" />
										<circle cx="9" cy="8" r="3" />
										<path d="M3 20c0-3.3 2.7-6 6-6 1.7 0 3.2.7 4.3 1.8" />
									</svg>
									<span>Connect</span>
								</>
							)
						}
					</button>
				</a>
			</div>
		</div>
	);
}
