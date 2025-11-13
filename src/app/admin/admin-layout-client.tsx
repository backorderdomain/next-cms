"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { SessionProvider } from "next-auth/react";
import Sidebar from "@/components/admin/sidebar";
import Header from "@/components/admin/header";

const pageTitles: Record<string, string> = {
  "/admin": "Dashboard",
  "/admin/articles": "Articles",
  "/admin/articles/new": "New Article",
  "/admin/pages": "Pages",
  "/admin/pages/new": "New Page",
  "/admin/categories": "Categories",
  "/admin/tags": "Tags",
  "/admin/media": "Media",
  "/admin/users": "Users",
  "/admin/analytics": "Analytics",
  "/admin/profile": "Profile",
  "/admin/settings": "Settings",
};

export default function AdminLayoutClient({
  children,
}: {
  children: React.ReactNode;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const pathname = usePathname();

  // Get page title based on current path
  const getPageTitle = () => {
    // Try exact match first
    if (pageTitles[pathname]) {
      return pageTitles[pathname];
    }

    // Check for edit pages
    if (pathname.includes("/edit")) {
      if (pathname.includes("/articles/")) return "Edit Article";
      if (pathname.includes("/pages/")) return "Edit Page";
    }

    // Try to match parent path
    for (const [path, title] of Object.entries(pageTitles)) {
      if (pathname.startsWith(path) && path !== "/admin") {
        return title;
      }
    }

    return "Admin";
  };

  return (
    <SessionProvider>
      <div className="flex h-screen overflow-hidden bg-gray-50">
        {/* Sidebar */}
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

        {/* Main content */}
        <div className="flex flex-1 flex-col lg:ml-64">
          {/* Header */}
          <Header
            title={getPageTitle()}
            onMenuClick={() => setSidebarOpen(true)}
          />

          {/* Page content */}
          <main className="flex-1 overflow-y-auto p-4 lg:p-6">{children}</main>
        </div>
      </div>
    </SessionProvider>
  );
}
