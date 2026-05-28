import { NextRequest, NextResponse } from "next/server"
import { verifyAdminSession } from "@/lib/auth/admin"

const SESSION_COOKIE = "ilm_admin_session"

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl

  // Protect /admin routes (but not /admin/login)
  if (pathname.startsWith("/admin") && !pathname.startsWith("/admin/login")) {
    const token = req.cookies.get(SESSION_COOKIE)?.value
    if (!token || !(await verifyAdminSession(token))) {
      return NextResponse.redirect(new URL("/admin/login", req.url))
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/admin/:path*"],
}
