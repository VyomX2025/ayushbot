import { NextResponse } from "next/server";
import twilio from "twilio";
import { analyzeSymptoms } from "@/lib/gemini";

function toTwiml(message) {
  const MessagingResponse = twilio.twiml.MessagingResponse;
  const twiml = new MessagingResponse();
  twiml.message(message);
  return twiml.toString();
}

function formatReply(triage) {
  return `AyushBot Triage
Risk: ${triage.risk}
Condition: ${triage.condition}
Advice: ${triage.advice}
Action: ${triage.action}`;
}

export async function POST(req) {
  try {
    const contentType = req.headers.get("content-type") || "";
    let symptoms = "";
    let language = "en";
    let asTwiml = false;

    if (contentType.includes("application/x-www-form-urlencoded")) {
      const form = await req.formData();
      symptoms = String(form.get("Body") || "");
      asTwiml = true;
    } else {
      const body = await req.json();
      symptoms = body.message || "";
      language = body.language || "en";
      asTwiml = body.asTwiml || false;
    }

    const triage = await analyzeSymptoms({ symptoms, language });
    const reply = formatReply(triage);

    if (asTwiml) {
      return new NextResponse(toTwiml(reply), {
        headers: { "Content-Type": "text/xml" },
      });
    }

    return NextResponse.json({ ok: true, reply, triage });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: "WhatsApp route failed", detail: error?.message },
      { status: 500 }
    );
  }
}
