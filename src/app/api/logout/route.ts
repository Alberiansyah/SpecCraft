import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const res = NextResponse.json({ ok: true });
  const secure = req.nextUrl.protocol === "https:" || req.headers.get("x-forwarded-proto") === "https";
  res.cookies.set("forge_session", "", {
    httpOnly: true,
    sameSite: "lax",
    secure,
    maxAge: 0,
    path: "/",
  });
  return res;
}
