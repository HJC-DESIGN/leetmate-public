export { auth as proxy } from "@/auth";

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/group/:path*",
    "/checkin/:path*",
    "/history/:path*",
    "/calendar/:path*",
    "/statistics/:path*",
    "/rewards/:path*",
    "/settings/:path*",
  ],
};
