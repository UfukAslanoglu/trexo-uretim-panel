import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req) {
    const { pathname } = req.nextUrl;
    const role = req.nextauth.token?.role;

    if (pathname.startsWith("/dashboard") && role !== "CEO") {
      return NextResponse.redirect(new URL("/production", req.url));
    }
    if (pathname.startsWith("/team") && role !== "CEO") {
      return NextResponse.redirect(new URL("/production", req.url));
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token,
    },
    pages: {
      signIn: "/login",
    },
  }
);

export const config = {
  matcher: ["/dashboard/:path*", "/production/:path*", "/stock/:path*", "/employee/:path*", "/team/:path*"],
};
