import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { writeFile, mkdir } from "fs/promises";
import { existsSync } from "fs";
import path from "path";
import sharp from "sharp";
import { randomBytes } from "crypto";

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/gif", "image/webp"];
const ALLOWED_VIDEO_TYPES = ["video/mp4", "video/webm"];
const ALLOWED_TYPES = [...ALLOWED_IMAGE_TYPES, ...ALLOWED_VIDEO_TYPES];

// POST /api/media/upload - Upload media file
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json(
        { error: "No file provided" },
        { status: 400 }
      );
    }

    // Validate file type
    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json(
        { error: "Invalid file type. Allowed: images (jpg, png, gif, webp), videos (mp4, webm)" },
        { status: 400 }
      );
    }

    // Validate file size
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: "File size exceeds 10MB limit" },
        { status: 400 }
      );
    }

    // Generate unique filename
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const uniqueId = randomBytes(16).toString("hex");
    const fileExtension = path.extname(file.name);
    const filename = `${uniqueId}${fileExtension}`;
    const uploadDir = path.join(process.cwd(), "public", "uploads");
    const filePath = path.join(uploadDir, filename);

    // Ensure upload directory exists
    if (!existsSync(uploadDir)) {
      await mkdir(uploadDir, { recursive: true });
    }

    // Save original file
    await writeFile(filePath, buffer);

    // Generate thumbnail for images
    let thumbnailUrl: string | null = null;
    if (ALLOWED_IMAGE_TYPES.includes(file.type)) {
      try {
        const thumbnailFilename = `thumb_${filename}`;
        const thumbnailPath = path.join(uploadDir, thumbnailFilename);

        await sharp(buffer)
          .resize(300, 300, {
            fit: "cover",
            position: "center",
          })
          .toFile(thumbnailPath);

        thumbnailUrl = `/uploads/${thumbnailFilename}`;
      } catch (error) {
        console.error("Error generating thumbnail:", error);
        // Continue without thumbnail if generation fails
      }
    }

    // Save media metadata to database
    const media = await prisma.media.create({
      data: {
        filename,
        originalName: file.name,
        mimetype: file.type,
        size: file.size,
        url: `/uploads/${filename}`,
        thumbnailUrl,
        uploaderId: session.user.id,
      },
      include: {
        uploader: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    return NextResponse.json(media, { status: 201 });
  } catch (error) {
    console.error("Error uploading media:", error);
    return NextResponse.json(
      { error: "Failed to upload media" },
      { status: 500 }
    );
  }
}
