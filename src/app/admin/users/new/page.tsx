"use client";

import { useSession } from "next-auth/react";
import UserForm from "@/components/admin/user-form";

export default function NewUserPage() {
  const { data: session } = useSession();

  // Check if current user is admin
  if (session?.user?.role !== "ADMIN") {
    return (
      <div className="text-center py-12">
        <h3 className="text-lg font-semibold mb-2">Access Denied</h3>
        <p className="text-muted-foreground">
          Only administrators can create users
        </p>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Create New User</h1>
        <p className="text-muted-foreground">Add a new user to the system</p>
      </div>
      <UserForm currentUserId={session?.user?.id} />
    </div>
  );
}
