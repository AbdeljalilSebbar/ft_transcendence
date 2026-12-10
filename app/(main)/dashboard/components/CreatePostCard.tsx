
"use client";

import { useState, useRef } from "react";
import Image from "next/image";
import { Image as ImageIcon, X, Send, Hash } from "lucide-react";
import { Post } from "./types";
import { CurrentUser } from "@/hooks/useCurrentUser";
import { createPostSchema, validateImageFile } from "@/validations/auth.schema";
import { createPortal } from "react-dom";
import Toast from "@/components/ui/Toast";
import { image } from "html2canvas/dist/types/css/types/image";

interface CreatePostCardProps {
    currentUser: CurrentUser | null;
    onPostCreated: (post: Post) => void;
}

const AVAILABLE_TAGS = ["#PeerLearning", "#Nextjs", "#Algorithms", "#TypeScript", "#ProjectShowcase"];

export default function CreatePostCard({ currentUser, onPostCreated }: CreatePostCardProps) {
    const [content, setContent] = useState("");
    const [selectedImage, setSelectedImage] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [selectedTags, setSelectedTags] = useState<string[]>([]);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [showTagPicker, setShowTagPicker] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [input_error, setinput_error] = useState({ message: "", count: 0 });
    const [success, setsuccess] = useState("");

    const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            if (previewUrl) URL.revokeObjectURL(previewUrl);

            setSelectedImage(file);
            setPreviewUrl(URL.createObjectURL(file));
        }
    };

    const handleRemoveImage = () => {
        setSelectedImage(null);
        if (previewUrl) {
            URL.revokeObjectURL(previewUrl);
            setPreviewUrl(null);
        }
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    const toggleTag = (tag: string) => {
        setSelectedTags((prev) =>
            prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
        );
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!content.trim() && !selectedImage) return;

        const parsce_input = createPostSchema.safeParse({ content: content.trim(), image: selectedImage, tags: selectedTags })
        if (!parsce_input.success) {
            setinput_error((prev) => ({
                message: parsce_input?.error?.flatten().fieldErrors.content?.[0] ||
                    parsce_input?.error?.flatten().fieldErrors.image?.[0] ||
                    parsce_input?.error?.flatten().fieldErrors.tags?.[0] || "invalid input", count: prev.count + 1
            }));
            setsuccess("");
            return;
        }
        if (selectedImage) {
            const parsce_image = validateImageFile(selectedImage);
            if (parsce_image) {
                setinput_error((prev) => ({ message: parsce_image, count: prev.count + 1 }));
                setsuccess("");
                return;
            }
        }
        setIsSubmitting(true);
        try {
            const formData = new FormData();
            formData.append("content", content.trim());

            if (selectedImage) {
                formData.append("image", selectedImage);
            }

            if (selectedTags.length > 0) {
                selectedTags.forEach((tag) => formData.append("tags", tag));
            }

            const res = await fetch("/api/posts", {
                method: "POST",
                body: formData,
            });
            if (res.ok) {
                const newPost: Post = await res.json();
                handleRemoveImage();
                onPostCreated(newPost);
                setContent("");
                setSelectedImage(null);
                setSelectedTags([]);
                setShowTagPicker(false);
                setsuccess("the post add successfully");
                setinput_error({ message: "", count: 0 });
                if (fileInputRef.current) fileInputRef.current.value = "";
            }
        } catch (error) {
            console.error("Failed to create post:", error);
            setinput_error((prev) => ({ message: "Failed to create post:" + error, count: prev.count + 1 }));
            setsuccess("");
        } finally {
            setIsSubmitting(false);
            setinput_error({ message: "", count: 0 });
        }
    };

    const authorDisplayName = currentUser?.name || "You";
    const authorAvatar = currentUser?.avatarUrl || "/images/profile-default.jpg";

    return (
        <div className="bg-white rounded-3xl p-5 sm:p-6 shadow-[0_4px_20px_-4px_rgba(47,43,61,0.06)] border border-gray-100/90 transition-all duration-200 hover:border-gray-200">
            <form onSubmit={handleSubmit}>
                <div className="flex gap-3.5 items-start">
                    <div className="relative w-10 h-10 sm:w-11 sm:h-11 rounded-2xl overflow-hidden shrink-0 border border-gray-100 bg-gray-50 shadow-2xs">
                        <Image
                            src={authorAvatar}
                            unoptimized={authorAvatar.startsWith("/api/private-images/")}
                            alt={authorDisplayName}
                            fill
                            sizes="100px"
                            className="object-cover"
                        />
                    </div>

                    <div className="flex-1 min-w-0">
                        <textarea
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                            placeholder="Share an insight, question, or what you're working on today..."
                            rows={selectedImage ? 2 : 3}
                            className="w-full text-sm sm:text-[15px] placeholder:text-gray-400 text-gray-800 bg-transparent resize-none focus:outline-none leading-relaxed"
                        />

                        {previewUrl && (
                            <div className="relative mt-2.5 rounded-2xl overflow-hidden border border-gray-100 bg-gray-50/50 max-h-72 w-full flex items-center justify-center">
                                <img
                                    src={previewUrl}
                                    alt="Upload preview"
                                    className="w-full h-auto max-h-72 object-cover rounded-2xl"
                                />
                                <button
                                    type="button"
                                    onClick={handleRemoveImage}
                                    className="absolute top-2.5 right-2.5 p-1.5 rounded-xl bg-black/60 hover:bg-black/80 text-white backdrop-blur-sm transition-colors cursor-pointer shadow-sm"
                                    aria-label="Remove image"
                                >
                                    <X className="w-4 h-4 stroke-[2]" />
                                </button>
                            </div>
                        )}

                        {selectedTags.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 mt-2.5">
                                {selectedTags.map((tag) => (
                                    <span
                                        key={tag}
                                        className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#7367f0]/10 text-[#7367f0] border border-[#7367f0]/20"
                                    >
                                        {tag}
                                        <button
                                            type="button"
                                            onClick={() => toggleTag(tag)}
                                            className="hover:text-red-500 cursor-pointer ml-0.5"
                                        >
                                            <X className="w-3 h-3" />
                                        </button>
                                    </span>
                                ))}
                            </div>
                        )}

                        {showTagPicker && (
                            <div className="flex flex-wrap gap-1.5 mt-3 pt-3 border-t border-gray-100">
                                <span className="text-xs text-gray-400 self-center mr-1">Suggestions:</span>
                                {AVAILABLE_TAGS.map((tag) => {
                                    const isSelected = selectedTags.includes(tag);
                                    return (
                                        <button
                                            key={tag}
                                            type="button"
                                            onClick={() => toggleTag(tag)}
                                            className={`text-xs px-2.5 py-1 rounded-xl transition-all cursor-pointer font-medium ${isSelected
                                                    ? "bg-[#7367f0] text-white shadow-2xs shadow-[#7367f0]/20"
                                                    : "bg-gray-100/80 text-gray-600 hover:bg-gray-200/80"
                                                }`}
                                        >
                                            {tag}
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </div>

                <div className="flex items-center justify-between pt-4 mt-3 border-t border-gray-100/90">
                    <div className="flex items-center gap-1.5 sm:gap-2">
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/*"
                            onChange={handleImageSelect}
                            className="hidden"
                            id="post-image-upload"
                        />

                        <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs sm:text-sm font-medium text-gray-600 hover:text-[#7367f0] hover:bg-[#7367f0]/8 transition-colors cursor-pointer"
                        >
                            <ImageIcon className="w-4 h-4 text-emerald-500" />
                            <span>Photo</span>
                        </button>

                        <button
                            type="button"
                            onClick={() => setShowTagPicker(!showTagPicker)}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs sm:text-sm font-medium transition-colors cursor-pointer ${showTagPicker || selectedTags.length > 0
                                    ? "text-[#7367f0] bg-[#7367f0]/10 font-semibold"
                                    : "text-gray-600 hover:text-[#7367f0] hover:bg-[#7367f0]/8"
                                }`}
                        >
                            <Hash className="w-4 h-4 text-[#7367f0]" />
                            <span>Topic</span>
                        </button>
                    </div>

                    <button
                        type="submit"
                        disabled={(!content.trim() && !selectedImage) || isSubmitting}
                        className="inline-flex items-center gap-2 px-4 sm:px-5 py-2 rounded-xl bg-[#7367f0] hover:bg-[#5e50ee] text-white text-xs sm:text-sm font-medium shadow-sm shadow-[#7367f0]/25 active:scale-[0.98] transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    >
                        <span>{isSubmitting ? "Posting..." : "Post"}</span>
                        <Send className="w-3.5 h-3.5" />
                    </button>
                </div>
            </form>
            {typeof document !== "undefined" &&
                createPortal(
                    <>
                        {input_error.message && <Toast title="Post" message={input_error.message} key={input_error.count} status="failure"></Toast>}
                        {success && <Toast title="Post" message={success} status="success"></Toast>}
                    </>
                    , document.body
                )
            }
        </div>
    );
}