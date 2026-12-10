export const uploadFileWithProgress = (file: File, action: "uploadProfileImage" | "uploadProfileCover", onProgress: (percent: number) => void): Promise<{ success: boolean; avatarUrl?: string; profileCover?: string; message: string }> => {
    return new Promise((resolve, reject) => {
        const formData = new FormData();
        formData.append("eventAction", action);
        if (action === "uploadProfileImage") {
            formData.append("ProfileImage", file);
        } else {
            formData.append("CoverImage", file);
        }
        const xhr = new XMLHttpRequest();
        xhr.open("POST", "/api/settings/updateProfile");
        xhr.upload.onprogress = (event) => {
            if (event.lengthComputable) {
                const percent = Math.min(Math.round((event.loaded / event.total) * 90), 90); 
                onProgress(percent);
            }
        };

        xhr.onload = () => {
            try {
                const result = JSON.parse(xhr.responseText);
                if (xhr.status >= 200 && xhr.status < 300 && result.success) {
                    onProgress(100);
                    resolve(result);
                } else {
                    reject(new Error(result.message || "Upload failed."));
                }
            } catch {
                reject(new Error("Unexpected server response."));
            }
        };

        xhr.onerror = () => {
            reject(new Error("Network connection error."));
        };

        xhr.send(formData);
    });
};