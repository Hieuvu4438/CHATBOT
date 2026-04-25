import { NextResponse } from "next/server";
import { getAzureSpeechToken } from "@/lib/azure-speech";

export async function GET() {
  try {
    const token = await getAzureSpeechToken();
    return NextResponse.json(token, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Không thể lấy Azure Speech token.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
