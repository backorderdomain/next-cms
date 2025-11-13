import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token;
    const path = req.nextUrl.pathname;

    // Check if user is accessing admin area
    if (path.startsWith("/admin")) {
      // Require authentication for all admin routes
      if (!token) {
        return NextResponse.redirect(new URL("/login", req.url));
      }

      // Role-based access control
      const userRole = token.role as string;

      // Only ADMIN can access user management
      if (path.startsWith("/admin/users") && userRole !== "ADMIN") {
        return NextResponse.redirect(new URL("/admin", req.url));
      }

      // AUTHOR can only access content creation
      if (userRole === "AUTHOR") {
        const allowedPaths = [
          "/admin",
          "/admin/articles",
          "/admin/media",
        ];
        const isAllowed = allowedPaths.some((allowed) =>
          path.startsWith(allowed)
        );
        if (!isAllowed) {
          return NextResponse.redirect(new URL("/admin", req.url));
        }
      }
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token,
    },
  }
);

export const config = {
  matcher: ["/admin/:path*"],
};
