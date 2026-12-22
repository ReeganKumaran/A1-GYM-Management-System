import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";
import { getHomeForRole } from "@/components/navLinks";

export default withAuth(
  function middleware(req) {
    const { pathname } = req.nextUrl;
    const home = getHomeForRole(req.nextauth.token?.role);

    // Signed in, but in another role's area: send them to their own dashboard
    // rather than back to the login page.
    if (pathname.split("/")[1] !== home.split("/")[1]) {
      return NextResponse.redirect(new URL(home, req.url));
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token,
    },
    pages: {
      signIn: "/auth/login",
    },
  }
);

export const config = {
  matcher: ["/admin/:path*", "/member/:path*", "/user/:path*"],
};
