import PageEditor from "@/components/admin/page-editor";
import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

async function getPage(id: string) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return null;
  }

  // Only ADMIN and EDITOR can access pages
  if (!["ADMIN", "EDITOR"].includes(session.user.role)) {
    return null;
  }

  const page = await prisma.page.findUnique({
    where: { id },
  });

  return page;
}

export default async function EditPagePage({
  params,
}: {
  params: { id: string };
}) {
  const page = await getPage(params.id);

  if (!page) {
    notFound();
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Edit Page</h1>
        <p className="text-muted-foreground">Update your page</p>
      </div>
      <PageEditor page={page} />
    </div>
  );
}
