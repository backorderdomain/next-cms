import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { tagSchema } from "@/lib/validation";
import slugify from "slugify";

/**
 * GET /api/tags/[id]
 * Get a single tag by ID
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const tag = await prisma.tag.findUnique({
      where: { id: params.id },
      include: {
        _count: {
          select: { articles: true },
        },
      },
    });

    if (!tag) {
      return NextResponse.json(
        {
          success: false,
          message: "Tag tidak ditemukan",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        ...tag,
        articleCount: tag._count.articles,
      },
    });
  } catch (error) {
    console.error("Error fetching tag:", error);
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
 * PUT /api/tags/[id]
 * Update a tag
 * Requires ADMIN or EDITOR role
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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

    // Check authorization
    if (session.user.role !== "ADMIN" && session.user.role !== "EDITOR") {
      return NextResponse.json(
        {
          success: false,
          message: "Forbidden - hanya ADMIN dan EDITOR yang dapat mengubah tag",
        },
        { status: 403 }
      );
    }

    // Check if tag exists
    const existingTag = await prisma.tag.findUnique({
      where: { id: params.id },
    });

    if (!existingTag) {
      return NextResponse.json(
        {
          success: false,
          message: "Tag tidak ditemukan",
        },
        { status: 404 }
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

    // Generate slug from name if not provided
    let slug = providedSlug || slugify(name, { lower: true, strict: true });

    // Ensure slug is unique (except for current tag)
    let finalSlug = slug;
    let counter = 1;
    while (true) {
      const existingSlug = await prisma.tag.findUnique({
        where: { slug: finalSlug },
      });
      if (!existingSlug || existingSlug.id === params.id) {
        break;
      }
      finalSlug = `${slug}-${counter}`;
      counter++;
    }

    // Update tag
    const tag = await prisma.tag.update({
      where: { id: params.id },
      data: {
        name,
        slug: finalSlug,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Tag berhasil diperbarui",
      data: tag,
    });
  } catch (error) {
    console.error("Error updating tag:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Gagal memperbarui tag",
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/tags/[id]
 * Delete a tag
 * Requires ADMIN or EDITOR role
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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

    // Check authorization
    if (session.user.role !== "ADMIN" && session.user.role !== "EDITOR") {
      return NextResponse.json(
        {
          success: false,
          message: "Forbidden - hanya ADMIN dan EDITOR yang dapat menghapus tag",
        },
        { status: 403 }
      );
    }

    // Check if tag exists
    const existingTag = await prisma.tag.findUnique({
      where: { id: params.id },
      include: {
        _count: {
          select: { articles: true },
        },
      },
    });

    if (!existingTag) {
      return NextResponse.json(
        {
          success: false,
          message: "Tag tidak ditemukan",
        },
        { status: 404 }
      );
    }

    // Check if tag has articles
    if (existingTag._count.articles > 0) {
      return NextResponse.json(
        {
          success: false,
          message: `Tag tidak dapat dihapus karena masih memiliki ${existingTag._count.articles} artikel`,
        },
        { status: 400 }
      );
    }

    // Delete tag
    await prisma.tag.delete({
      where: { id: params.id },
    });

    return NextResponse.json({
      success: true,
      message: "Tag berhasil dihapus",
    });
  } catch (error) {
    console.error("Error deleting tag:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Gagal menghapus tag",
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
