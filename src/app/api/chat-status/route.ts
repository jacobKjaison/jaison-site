import { NextResponse } from "next/server";

export async function GET() {
  const enabled = process.env.CHAT_ENABLED === "true";
  return NextResponse.json({ enabled });
}