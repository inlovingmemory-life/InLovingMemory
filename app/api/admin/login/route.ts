import { NextRequest, NextResponse } from "next/server"
import bcrypt from "bcryptjs"
import { createAdminSession, SESSION_COOKIE, SESSION_MAX_AGE } from "@/lib/auth/admin"
import { rateLimit } from "@/lib/utils/rateLimit"

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") || "unknown"
  const { allowed } = rateLimit(`admin-login:${ip}`, 5, 60_000 * 15) // 5 per 15 min
  if (!allowed) {
    return NextResponse.json({ error: "Too many attempts" }, { status: 429 })
  }

  const body = await req.json()
  const { email, password } = body

  const adminEmail = process.env.ADMIN_EMAIL
  const adminHash = process.env.ADMIN_PASSWORD_HASH

  if (!email || !password || !adminEmail || !adminHash) {
    return NextResponse.json({ error: "Invalid credentials" }, { status: 401 })
  }

  if (email.toLowerCase() !== adminEmail.toLowerCase()) {
    return NextResponse.json({ error: "Invalid credentials" }, { status: 401 })
  }

  const valid = await bcrypt.compare(password, adminHash)
  if (!valid) {
    return NextResponse.json({ error: "Invalid credentials" }, { status: 401 })
  }

  const token = await createAdminSession()

  const response = NextResponse.json({ ok: true })
  response.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: SESSION_MAX_AGE,
    path: "/",
  })

  return response
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true })
  response.cookies.set(SESSION_COOKIE, "", { maxAge: 0, path: "/" })
  return response
}
