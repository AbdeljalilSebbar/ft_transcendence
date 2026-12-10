
import { auth } from '@/auth';
import { NextRequest, NextResponse } from 'next/server';
import { readFile } from 'fs/promises';
import path from 'path';
import { getSessionUser } from '@/lib/auth';

export const runtime = 'nodejs';

const privateDirectory = path.join(process.cwd(), 'private_uploads');

const mimeTypes: Record<string, string> = {
    '.jpeg': 'image/jpeg',
    '.jpg': 'image/jpeg',
    '.png': 'image/png',
    '.webp': 'image/webp',
};

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ path: string[] }> }
) {
    try {
        const session = await getSessionUser();

        if (!session?.id) {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            );
        }

        const { path: imagePath } = await params;

        if (imagePath.length !== 2 || !['uploads', 'profileCover', 'posts'].includes(imagePath[0])) {
            return NextResponse.json(
                { error: 'Invalid image path' },
                { status: 400 }
            );
        }

        const folder = imagePath[0];
        const filename = imagePath[1];
        if (!/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}\.(jpeg|png|webp|jpg)$/i.test(filename)) {
            return NextResponse.json(
                { error: 'Invalid filename' },
                { status: 400 }
            );
        }
        const imageLocation = path.join(
            privateDirectory,
            folder,
            filename
        );

        const imageBuffer = await readFile(imageLocation);

        const extension = path.extname(filename).toLowerCase();

        return new NextResponse(new Uint8Array(imageBuffer), {
            status: 200,
            headers: {
                'Content-Type': mimeTypes[extension],
                'Cache-Control': 'private, no-store, max-age=0',
                'X-Content-Type-Options': 'nosniff',
            },
        });

    } catch (error) {
        if (
            error instanceof Error &&
            'code' in error &&
            error.code === 'ENOENT'
        ) {
            return NextResponse.json(
                { error: 'Image not found' },
                { status: 404 }
            );
        }

        console.error('Private image error:', error);

        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
