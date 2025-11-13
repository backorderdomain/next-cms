import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { tagSchema } from "@/lib/validation";
import slugify from "slugify";

/**
 * GET /api/tags
 * Get all tags with article count
 * Supports auto-suggest with ?search=query parameter
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const search = searchParams.get("search");

    const tags = await prisma.tag.findMany({
      where: search
        ? {
            OR: [
              { name: { contains: search, mode: "insensitive" } },
              { slug: { contains: search, mode: "insensitive" } },
            ],
          }
        : undefined,
      orderBy: { name: "asc" },
      include: {
        _count: {
          select: { articles: true },
        },
      },
    });

    const tagsWithCount = tags.map((tag) => ({
      id: tag.id,
      name: tag.name,
      slug: tag.slug,
      createdAt: tag.createdAt,
      updatedAt: tag.updatedAt,
      articleCount: tag._count.articles,
    }));

    return NextResponse.json({
      success: true,
      data: tagsWithCount,
    });
  } catch (error) {
    console.error("Error fetching tags:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Gagal mengambil data tag",
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

/**
 * POST /api/tags
 * Create a new tag
 * Requires ADMIN or EDITOR role
 */
export async function POST(request: NextRequest) {
  try {
    // Check authentication
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorized",
        },
        { status: 401 }
      );
    }

    // Check authorization (only ADMIN and EDITOR can create tags)
    if (session.user.role !== "ADMIN" && session.user.role !== "EDITOR") {
      return NextResponse.json(
        {
          success: false,
          message: "Forbidden - hanya ADMIN dan EDITOR yang dapat membuat tag",
        },
        { status: 403 }
      );
    }

    const body = await request.json();

    // Validate input
    const validationResult = tagSchema.safeParse(body);
    if (!validationResult.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Validasi gagal",
          error: validationResult.error.errors,
        },
        { status: 400 }
      );
    }

    const { name, slug: providedSlug } = validationResult.data;

    // Generate slug from name if not provided, or use provided slug
    let slug = providedSlug || slugify(name, { lower: true, strict: true });

    // Ensure slug is unique by appending number if needed
    let finalSlug = slug;
    let counter = 1;
    while (await prisma.tag.findUnique({ where: { slug: finalSlug } })) {
      finalSlug = `${slug}-${counter}`;
      counter++;
    }

    // Create tag
    const tag = await prisma.tag.create({
      data: {
        name,
        slug: finalSlug,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Tag berhasil dibuat",
        data: tag,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating tag:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Gagal membuat tag",
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
