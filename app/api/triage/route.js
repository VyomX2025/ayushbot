import { NextResponse } from "next/server";
import { analyzeSymptoms } from "@/lib/gemini";

export async function POST(req) {
  try {
    const body = await req.json();
    const triage = await analyzeSymptoms({
      symptoms: body.symptoms,
      language: body.language || "en",
    });
    return NextResponse.json({ ok: true, triage });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: "Failed triage processing", detail: error?.message },
      { status: 500 }
    );
  }
}
