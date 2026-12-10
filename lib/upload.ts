import path from "path";
import { randomUUID } from "crypto";
import { mkdir, writeFile } from "fs/promises";



export async function imageProcess(
    image: File | null,
    registerPath: string
): Promise<string | null> {
    if (image && image.size > 0) {
        const allowedTypes: Record<string, string> = {
            "image/jpeg": "jpeg",
            "image/png": "png",
            "image/webp": "webp",
        };

        const extension = allowedTypes[image.type];

        if (!extension) {
            throw new Error("Invalid image type");
        }

        if (image.size > 5 * 1024 * 1024) {
            throw new Error("Image is too large");
        }

        if (!["uploads", "profileCover", "posts"].includes(registerPath)) {
            throw new Error("Invalid upload directory");
        }

        const bytes = await image.arrayBuffer();
        const buffer = Buffer.from(bytes);

        const fileName = `${randomUUID()}.${extension}`;

        const uploadDir = path.join(
            process.cwd(),
            "private_uploads",
            registerPath
        );

        await mkdir(uploadDir, { recursive: true });

        await writeFile(path.join(uploadDir, fileName), buffer);

        return `/api/private-images/${registerPath}/${fileName}`;
    }

    return null;
}
