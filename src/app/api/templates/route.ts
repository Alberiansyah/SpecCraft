import { NextResponse } from "next/server";
import { PRD_TEMPLATES } from "@/lib/templates";

export async function GET() {
  return NextResponse.json({ items: PRD_TEMPLATES });
}
