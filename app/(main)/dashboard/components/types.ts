export interface PostComment {
    id: string;
    authorId: string;
    authorName: string;
    authorAvatar: string;
    authorUsername: string;
    content: string;
    createdAt: string;
}

export interface Post {
    id: string;
    authorId?: string;
    authorName: string;
    authorAvatar?: string;
    authorUsername: string;
    authorRole?: string;
    content: string;
    image?: string;
    tags?: string[];
    createdAt: string;
    likesCount: number;
    isLiked: number | boolean;
    comments: PostComment[];
    isBookmarked?: boolean;
}

export interface DashboardSession {
    id: string;
    title: string;
    topic: string;
    hostName: string;
    hostAvatar?: string;
    date: string;
    time: string;
    attendeesCount?: number;
    mode?: "online" | "presentiel";
}

export interface DashboardQuiz {
    id: string;
    title: string;
    category: string;
    difficulty: "Beginner" | "Intermediate" | "Advanced";
    questionsCount: number;
    xp: number;
}

export interface SuggestedPeer {
    id: string;
    name: string;
    username: string;
    avatarUrl?: string;
    role?: string;
    mutualCount?: number;
    isConnected?: boolean;
    isPending?: boolean;
}