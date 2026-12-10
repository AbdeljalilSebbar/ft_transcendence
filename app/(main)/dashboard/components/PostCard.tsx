
"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import {
    Heart,
    MessageCircle,
    Share2,
    Bookmark,
    MoreHorizontal,
    Send,
    Check,
    Pencil,
    Trash2,
    X,
    Image as ImageIcon,
} from "lucide-react";
import { Post } from "./types";
import { CurrentUser } from "@/hooks/useCurrentUser";
import {updateCommentSchema, updatePostSchema, validateImageFile } from "@/validations/auth.schema";
import { createPortal } from "react-dom";
import Toast from "@/components/ui/Toast";
import { useRouter } from "next/navigation";
import Input from "@/components/ui/input";

interface PostCardProps {
    post: Post;
    currentUser: CurrentUser | null;
    onLikeToggle: (postId: string) => void;
    onAddComment: (postId: string, commentText: string) => void;
    onUpdatePost: (postId: string, newContent: string, newImage?: File | null) => Promise<void>;
    onDeletePost: (postId: string) => Promise<void>;
    onUpdateComment: (postId: string, commentId: string, newContent: string) => Promise<void>;
    onDeleteComment: (postId: string, commentId: string) => Promise<void>;
}

export default function PostCard({
    post,
    currentUser,
    onLikeToggle,
    onAddComment,
    onUpdatePost,
    onDeletePost,
    onUpdateComment,
    onDeleteComment,
}: PostCardProps) {
    const [showComments, setShowComments] = useState(false);
    const [commentInput, setCommentInput] = useState("");
    const [showPostMenu, setShowPostMenu] = useState(false);
    const [isEditingPost, setIsEditingPost] = useState(false);
    const [editedPostContent, setEditedPostContent] = useState(post.content);
    const [isSavingPost, setIsSavingPost] = useState(false);

    const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
    const [editedCommentContent, setEditedCommentContent] = useState("");
    const [isSavingComment, setIsSavingComment] = useState(false);

    const [editedImageFile, setEditedImageFile] = useState<File | null>(null);
    const editFileInputRef = useRef<HTMLInputElement>(null);
    const [editedImagePreview, setEditedImagePreview] = useState<string | null>(post.image || null);
    const [isImageRemoved, setIsImageRemoved] = useState(false);

    const [error_inputComment, seterror_inputComment] = useState({ message: "", count: 1 });
    const [error_inputPost, seterror_inputPost] = useState({ message: "", count: 0 });


    const handleEditImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            if (editedImagePreview && editedImagePreview.startsWith("blob:")) {
                URL.revokeObjectURL(editedImagePreview);
            }
            setEditedImageFile(file);
            setEditedImagePreview(URL.createObjectURL(file));
            setIsImageRemoved(false);
        }
    };

    const handleRemoveEditImage = () => {
        setEditedImageFile(null);
        if (editedImagePreview && editedImagePreview.startsWith("blob:")) {
            URL.revokeObjectURL(editedImagePreview);
        }
        setEditedImagePreview(null);
        setIsImageRemoved(true);
        if (editFileInputRef.current) {
            editFileInputRef.current.value = "";
        }
    };

    const handleCancelEdit = () => {
        if (editedImagePreview && editedImagePreview.startsWith("blob:")) {
            URL.revokeObjectURL(editedImagePreview);
        }
        setEditedPostContent(post.content);
        setEditedImageFile(null);
        setEditedImagePreview(post.image || null);
        setIsImageRemoved(false);
        if (editFileInputRef.current) {
            editFileInputRef.current.value = "";
        }
        seterror_inputPost({ message: "", count: 0 });
        seterror_inputComment({ message: "", count: 1 });
        setIsEditingPost(false);
    };

    const handleSavePostEdit = async () => {
        if (!editedPostContent.trim() && !editedImagePreview) {
            return;
        }
        setIsSavingPost(true);
        const imagePayload: File | null | undefined = editedImageFile
            ? editedImageFile
            : isImageRemoved
                ? null
                : undefined;

        const parsce_input = updatePostSchema.safeParse({ content: editedPostContent, image: imagePayload });
        if (!parsce_input.success) {
            seterror_inputPost((prev) => ({
                message: parsce_input?.error?.flatten().fieldErrors.content?.[0]
                    || parsce_input?.error?.flatten().fieldErrors.image?.[0] || "invalid input", count: prev.count + 1
            }));
            setIsSavingPost(false);
            return;
        }
        if (imagePayload) {
            const parsce_image = validateImageFile(imagePayload);
            if (parsce_image) {
                seterror_inputPost((prev) => ({ message: parsce_image, count: prev.count + 1 }));
                setIsSavingPost(false);
                return;
            }
        }
        await onUpdatePost(post.id, editedPostContent.trim(), imagePayload);

        if (editedImagePreview && editedImagePreview.startsWith("blob:")) {
            URL.revokeObjectURL(editedImagePreview);
        }
        seterror_inputPost({ message: "", count: 0 });
        setEditedImageFile(null);
        setIsImageRemoved(false);
        setIsSavingPost(false);
        setIsEditingPost(false);
    };


    const isPostAuthor = Boolean(currentUser?.id && post.authorId === currentUser.id);

    const handleCommentSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!commentInput.trim()) return;
        const parse = updateCommentSchema.safeParse({ content: commentInput.trim() });
        if (!parse.success) {
            seterror_inputComment((prev) => ({ message: parse.error.flatten().fieldErrors?.content?.[0] || "Invalid comment", count: prev.count + 1 }));
            seterror_inputPost({ message: "", count: 0 });
            return;
        }
        onAddComment(post.id, commentInput.trim());
        setCommentInput("");
    };

    const handleDeletePostClick = async () => {
        setShowPostMenu(false);
        await onDeletePost(post.id);
    };

    const startEditingComment = (commentId: string, currentText: string) => {
        setEditingCommentId(commentId);
        setEditedCommentContent(currentText);
    };

    const handleSaveCommentEdit = async (commentId: string) => {
        if (!editedCommentContent.trim()) return;
        const parse = updateCommentSchema.safeParse({ content: editedCommentContent.trim() });
        if (!parse.success) {
            seterror_inputComment((prev) => ({ message: parse.error.flatten().fieldErrors?.content?.[0] || "Invalid Input", count: prev.count + 1 }));
            return;
        }
        setIsSavingComment(true);
        await onUpdateComment(post.id, commentId, editedCommentContent.trim());
        setIsSavingComment(false);
        setEditingCommentId(null);
    };
    const router = useRouter();
    const handleProfileClick = () => {
        router.push(`/profile/${post.authorUsername}`);
    };

    return (
        <article className="bg-white rounded-3xl p-5 sm:p-6 shadow-[0_4px_20px_-4px_rgba(47,43,61,0.06)] border border-gray-100/90 transition-all duration-200 hover:shadow-[0_8px_30px_-6px_rgba(47,43,61,0.08)]">
            <div className="flex items-center justify-between gap-3 mb-3.5">
                <div className="flex items-center gap-3">
                    <div onClick={handleProfileClick} className="hover:cursor-pointer relative w-10 h-10 sm:w-11 sm:h-11 rounded-2xl overflow-hidden shrink-0 border border-gray-100 bg-gray-50 shadow-2xs">
                        <Image
                            unoptimized={post?.authorAvatar?.startsWith("/api/private-images/")}
                            src={post.authorAvatar || "/images/profile-default.jpg"}
                            alt={post.authorName}
                            fill
                            sizes="100px"
                            className="object-cover hover:opacity-75"
                        />
                    </div>
                    <div>
                        <div className="flex items-center gap-2">
                            <h3 onClick={handleProfileClick} className="hover:cursor-pointer text-sm sm:text-[15px] font-semibold text-gray-900 tracking-tight leading-tight hover:text-text">
                                {post.authorName}
                            </h3>
                            <span className="text-xs text-gray-400 font-normal">
                                @{post.authorUsername}
                            </span>
                        </div>
                        <p className="text-xs text-gray-500 font-medium mt-0.5 flex items-center gap-1.5">
                            <span>{post.authorRole || "PeerLearner"}</span>
                            <span>•</span>
                            <span className="text-gray-400 font-normal">{post.createdAt}</span>
                        </p>
                    </div>
                </div>

                {isPostAuthor && (
                    <div className="relative">
                        <button
                            type="button"
                            onClick={() => setShowPostMenu((prev) => !prev)}
                            aria-label="Post options"
                            className="p-1.5 rounded-xl text-gray-400 hover:text-gray-600 hover:bg-gray-100/70 transition-colors cursor-pointer"
                        >
                            <MoreHorizontal className="w-5 h-5" />
                        </button>

                        {showPostMenu && (
                            <div className="absolute right-0 mt-1.5 w-36 bg-white rounded-2xl shadow-lg border border-gray-100 py-1.5 z-20">
                                <button
                                    type="button"
                                    onClick={() => {

                                        setEditedPostContent(post.content);
                                        setEditedImageFile(null);
                                        setEditedImagePreview(post.image || null);
                                        setIsImageRemoved(false);
                                        setIsEditingPost(true);
                                        setShowPostMenu(false);
                                    }}
                                    className="w-full flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50 cursor-pointer"
                                >
                                    <Pencil className="w-3.5 h-3.5 text-[#7367f0]" />
                                    <span>Edit Post</span>
                                </button>
                                <button
                                    type="button"
                                    onClick={handleDeletePostClick}
                                    className="w-full flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50/70 cursor-pointer"
                                >
                                    <Trash2 className="w-3.5 h-3.5" />
                                    <span>Delete Post</span>
                                </button>
                            </div>
                        )}
                    </div>
                )}
            </div>
            <div className="space-y-3 mb-4">
                {isEditingPost ? (<>
                    <div className="space-y-2.5">
                        <textarea
                            value={editedPostContent}
                            onChange={(e) => setEditedPostContent(e.target.value)}
                            rows={3}
                            className="w-full text-sm text-gray-800 p-3 rounded-2xl bg-gray-50/80 border border-gray-200 focus:bg-white focus:border-[#7367f0] focus:ring-2 focus:ring-[#7367f0]/15 outline-none resize-none"
                        />
                        <div>
                            <input
                                ref={editFileInputRef}
                                type="file"
                                accept="image/*"
                                onChange={handleEditImageSelect}
                                className="hidden"
                            />
                            {editedImagePreview && (
                                <div className="relative rounded-2xl overflow-hidden border border-gray-100 bg-gray-50/50 max-h-72 w-full flex items-center justify-center mb-2">
                                    <img
                                        src={editedImagePreview}
                                        alt="Edited preview"
                                        className="w-full h-auto max-h-72 object-cover rounded-2xl"
                                    />
                                    <button
                                        type="button"
                                        onClick={handleRemoveEditImage}
                                        className="absolute top-2.5 right-2.5 p-1.5 rounded-xl bg-black/60 hover:bg-black/80 text-white cursor-pointer"
                                    >
                                        <X className="w-4 h-4" />
                                    </button>
                                </div>
                            )}
                            <button
                                type="button"
                                onClick={() => editFileInputRef.current?.click()}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-gray-600 hover:text-[#7367f0] hover:bg-[#7367f0]/8 cursor-pointer"
                            >
                                <ImageIcon className="w-4 h-4 text-emerald-500" />
                                <span>{editedImagePreview ? "Change Photo" : "Add Photo"}</span>
                            </button>
                        </div>
                        <div className="flex items-center justify-end gap-2">
                            <button
                                type="button"
                                onClick={handleCancelEdit}
                                className="px-3 py-1.5 rounded-xl text-xs font-medium text-gray-600 hover:bg-gray-100 cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={handleSavePostEdit}
                                disabled={(!(editedPostContent).trim() && !editedImagePreview) || isSavingPost}
                                className="px-3.5 py-1.5 rounded-xl text-xs font-medium bg-[#7367f0] hover:bg-[#5e50ee] text-white disabled:opacity-40 cursor-pointer"
                            >
                                {isSavingPost ? "Saving..." : "Save"}
                            </button>
                        </div>
                    </div></>
                ) : (
                    <>
                        <p className="text-sm wrap-break-word whitespace-normal sm:text-[15px] text-gray-800 leading-relaxed whitespace-pre-line">
                            {post.content}
                        </p>


                        {post.tags && post.tags.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 pt-0.5">
                                {post.tags.map((tag) => (
                                    <span
                                        key={tag}
                                        className="text-xs font-medium text-[#7367f0] hover:underline cursor-pointer"
                                    >
                                        {tag}
                                    </span>
                                ))}
                            </div>
                        )}

                        {post.image && (
                            <div className="relative mt-3 rounded-2xl overflow-hidden border border-gray-100 bg-gray-50/50 max-h-96 w-full flex items-center justify-center">
                                <img
                                    src={post.image}
                                    alt="Post image"
                                    className="w-full h-auto max-h-96 object-cover rounded-2xl"
                                />
                            </div>
                        )} </>)}
            </div>



            <div className="flex items-center justify-between pt-3.5 border-t border-gray-100/90 text-gray-500">
                <div className="flex items-center gap-4 sm:gap-6">
                    <button
                        type="button"
                        onClick={() => onLikeToggle(post.id)}
                        className={`inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium transition-colors cursor-pointer active:scale-95 ${post.isLiked
                            ? "text-rose-600"
                            : "text-gray-600 hover:text-rose-600"
                            }`}
                    >
                        <Heart
                            className={`w-4 h-4 sm:w-4.5 sm:h-4.5 transition-transform duration-200 ${post.isLiked
                                ? "fill-rose-500 text-rose-500 scale-110"
                                : "text-gray-500 hover:scale-105"
                                }`}
                        />
                        <span>{post.likesCount}</span>
                    </button>

                    <button
                        type="button"
                        onClick={() => setShowComments(!showComments)}
                        className={`inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium transition-colors cursor-pointer active:scale-95 ${showComments
                            ? "text-[#7367f0]"
                            : "text-gray-600 hover:text-[#7367f0]"
                            }`}
                    >
                        <MessageCircle className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
                        <span>{post.comments.length}</span>
                    </button>
      
                </div>

            </div>
            {showComments && (
                <div className="mt-4 pt-4 border-t border-gray-100/90 space-y-3.5 animate-in fade-in duration-200">
                    <form onSubmit={handleCommentSubmit} className="flex items-center gap-2.5">
                        <div onClick={handleProfileClick} className="relative w-8 h-8 rounded-xl overflow-hidden shrink-0 border border-gray-100 bg-gray-50 hover:cursor-pointer">
                            <Image
                                src={currentUser?.avatarUrl || "/images/profile-default.jpg"}
                                unoptimized={currentUser?.avatarUrl?.startsWith("/api/private-images/")}
                                alt="Your avatar"
                                fill
                                className="object-cover hover:opacity-75"
                            />
                        </div>

                        <div className="flex-1 relative">
                            <Input
                                type="text"
                                value={commentInput}
                                onChange={(e) => setCommentInput(e.target.value)}
                                placeholder="Write a thoughtful comment..."
                                className="w-full text-xs sm:text-sm pl-3.5 pr-10 py-2 rounded-xl bg-gray-50/80 border border-gray-200/80 text-gray-800 placeholder:text-gray-400 focus:bg-white focus:border-[#7367f0] focus:ring-2 focus:ring-[#7367f0]/15 outline-none transition-all duration-150"
                            />
                            <button
                                type="submit"
                                disabled={!commentInput.trim()}
                                className="absolute right-1.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-white bg-[#7367f0] hover:bg-[#5e50ee] disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer"
                                aria-label="Submit comment"
                            >
                                <Send className="w-3 h-3" />
                            </button>
                        </div>
                    </form>

                    {post.comments.length > 0 ? (
                        <div className="space-y-2.5 pl-1 sm:pl-2 pt-1 max-h-64 overflow-y-auto pr-1">
                            {post.comments.map((comment) => {
                                const isCommentAuthor = Boolean(
                                    currentUser?.id && comment.authorId === currentUser.id
                                );
                                const isEditingThisComment = editingCommentId === comment.id;

                                return (
                                    <div key={comment.id} className="flex items-start gap-2.5 text-xs sm:text-sm">
                                        <div onClick={handleProfileClick} className="relative w-7 h-7 rounded-xl overflow-hidden shrink-0 border border-gray-100 bg-gray-50 mt-0.5 hover:cursor-pointer">
                                            <Image
                                                src={comment.authorAvatar || "/images/profile-default.jpg"}
                                                unoptimized={comment.authorAvatar?.startsWith("/api/private-images/")}
                                                alt={comment.authorName}
                                                fill
                                                className="object-cover hover:opacity-75"
                                            />
                                        </div>
                                        <div className="flex-1 min-w-0 bg-gray-50/70 rounded-2xl p-2.5 sm:p-3 border border-gray-100/80">
                                            <div className="flex items-center justify-between gap-2 mb-1">
                                                <span onClick={handleProfileClick} className="font-semibold text-gray-900 text-xs hover:text-text hover:cursor-pointer">
                                                    {comment.authorName}
                                                </span>
                                                <div className="flex items-center gap-2">
                                                    <span className="text-[10px] text-gray-400 font-normal">
                                                        {comment.createdAt}
                                                    </span>
                                                    {isCommentAuthor && !isEditingThisComment && (
                                                        <div className="flex items-center gap-1">
                                                            <button
                                                                type="button"
                                                                onClick={() => startEditingComment(comment.id, comment.content)}
                                                                className="p-1 text-gray-400 hover:text-[#7367f0] rounded cursor-pointer"
                                                                aria-label="Edit comment"
                                                            >
                                                                <Pencil className="w-3 h-3" />
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() => onDeleteComment(post.id, comment.id)}
                                                                className="p-1 text-gray-400 hover:text-rose-600 rounded cursor-pointer"
                                                                aria-label="Delete comment"
                                                            >
                                                                <Trash2 className="w-3 h-3" />
                                                            </button>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>

                                            {isEditingThisComment ? (
                                                <div className="flex items-center gap-1.5 mt-1">
                                                    <Input
                                                        type="text"
                                                        value={editedCommentContent}
                                                        onChange={(e) => setEditedCommentContent(e.target.value)}
                                                        className="flex-1 text-xs px-2.5 py-1.5 rounded-lg bg-white border border-gray-200 focus:border-[#7367f0] outline-none"
                                                    />
                                                    <button
                                                        type="button"
                                                        onClick={() => handleSaveCommentEdit(comment.id)}
                                                        disabled={isSavingComment || !editedCommentContent.trim()}
                                                        className="p-1.5 rounded-lg bg-[#7367f0] text-white hover:bg-[#5e50ee] disabled:opacity-40 cursor-pointer"
                                                        aria-label="Save comment"
                                                    >
                                                        <Check className="w-3 h-3" />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => setEditingCommentId(null)}
                                                        className="p-1.5 rounded-lg bg-gray-200/70 text-gray-600 hover:bg-gray-300/70 cursor-pointer"
                                                        aria-label="Cancel edit"
                                                    >
                                                        <X className="w-3 h-3" />
                                                    </button>
                                                </div>
                                            ) : (
                                                <p className="text-xs wrap-break-word whitespace-normal sm:text-[13px] text-gray-700 leading-relaxed">
                                                    {comment.content}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <p className="text-center text-xs text-gray-400 py-2">
                            No comments yet. Be the first to start the conversation!
                        </p>
                    )}
                </div>
            )}
            {typeof document !== "undefined" &&
                createPortal(
                    <>
                        {error_inputComment.message &&
                            <Toast title="Comment" message={error_inputComment.message} key={error_inputComment.count} status="failure"></Toast>}
                        {error_inputPost.message &&
                            <Toast title="Post" message={error_inputPost.message} key={error_inputPost.count} status="failure"></Toast>}
                    </>,
                    document.body
                )
            }
        </article>
    );
}