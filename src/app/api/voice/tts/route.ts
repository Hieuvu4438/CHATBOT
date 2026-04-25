import { NextResponse } from "next/server";
import { synthesizeSpeech } from "@/lib/azure-speech";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { text?: string };
    const text = body.text?.trim() ?? "";

    if (!text) {
      return NextResponse.json({ error: "Vui lòng gửi nội dung để đọc." }, { status: 400 });
    }

    const audio = await synthesizeSpeech(text.slice(0, 2000));
    return new NextResponse(audio, {
      status: 200,
      headers: {
        "Content-Type": "audio/mpeg",
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Không thể gọi Azure Text-to-Speech.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
