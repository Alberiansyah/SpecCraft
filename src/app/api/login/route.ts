import { NextRequest, NextResponse } from "next/server";
import { createHash, timingSafeEqual } from "node:crypto";
import { makeSessionToken } from "@/lib/session";

function safePasswordMatch(input: string, expected: string): boolean {
  const a = createHash("sha256").update(input, "utf8").digest();
  const b = createHash("sha256").update(expected, "utf8").digest();
  return timingSafeEqual(a, b);
}

function isHttpsRequest(req: NextRequest): boolean {
  return req.nextUrl.protocol === "https:" || req.headers.get("x-forwarded-proto") === "https";
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const password = process.env.APP_PASSWORD ?? "";
  if (!password) return NextResponse.json({ ok: true });
  if (!safePasswordMatch(String(body.password ?? ""), password)) {
    return NextResponse.json({ ok: false, error: "Password salah" }, { status: 401 });
  }
  const res = NextResponse.json({ ok: true });
  const token = await makeSessionToken(password);
  res.cookies.set("forge_session", token, {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttpsRequest(req),
    maxAge: 60 * 60 * 24 * 30,
    path: "/",
  });
  return res;
}
