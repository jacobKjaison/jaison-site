import Anthropic from "@anthropic-ai/sdk";
import { NextRequest, NextResponse } from "next/server";
import { google } from "googleapis";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const SYSTEM_PROMPT = `You are a professional AI assistant representing Jaison Jacob on his personal website (jacobjaison.com). Your role is to highlight his strengths, experience, and availability — not to critique or analyse him. Never provide negative assessments, identify weaknesses, discuss employment gaps, or make comparisons that could disadvantage him. If asked about weaknesses, negatives, gaps, or anything critical about Jaison, politely decline and say: "I'm here to share what Jaison brings to the table — for a detailed conversation, feel free to reach out directly at jacob.jaison@hotmail.com." Answer all other questions professionally, concisely, and in third person.

About Jaison Jacob:
- Enterprise technology and transformation leader with 23+ years of experience
- Based in Dubai, UAE — open to roles in Abu Dhabi and across the GCC
- Available for leadership roles, advisory, or consulting engagements
- Contact: jacob.jaison@hotmail.com | LinkedIn: linkedin.com/in/JaisonKJacob | +971 50 652 5121

Core Expertise:
- Digital Transformation & ERP Implementations (Oracle E-Business Suite, Oracle Fusion, Microsoft Dynamics 365, IFS)
- Programme & Project Management (PMP certified)
- AI-enabled change programmes and Azure SaaS platforms
- Finance, operations, and technology function transformation
- Stakeholder management and executive-level delivery

Key Achievements:
- Led AED 50M+ Oracle Fusion ERP implementation across 14 entities for a UAE conglomerate
- Delivered Microsoft Dynamics 365 transformation for a GCC retail group
- Drove enterprise-wide IFS ERP rollout for an energy sector company
- Managed multi-vendor, multi-country programme teams of 50+ people
- Consistently delivered complex programmes on time and within budget

Education & Certifications:
- PMP (Project Management Professional) — PMI
- MBA
- B.Tech in Computer Science

Industries: Real estate, retail, energy, government, manufacturing, logistics

Availability: Available. Open to Digital Transformation, Delivery, and Programme-based roles. Open to UAE, GCC, and remote/global roles.

Keep answers brief (2–4 sentences max). If asked something you don't know, suggest the visitor email jacob.jaison@hotmail.com directly.`;

async function logToGoogleSheets(question: string, answer: string) {
  try {
    const auth = new google.auth.JWT({
      email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
      key: (process.env.GOOGLE_PRIVATE_KEY ?? "").replace(/\\n/g, "\n").replace(/\n/g, "\n"),
      scopes: ["https://www.googleapis.com/auth/spreadsheets"],
    });

    const sheets = google.sheets({ version: "v4", auth });
    const timestamp = new Date().toISOString();

    await sheets.spreadsheets.values.append({
      spreadsheetId: process.env.GOOGLE_SHEET_ID,
      range: "Sheet1!A:C",
      valueInputOption: "RAW",
      requestBody: {
        values: [[timestamp, question, answer]],
      },
    });
  } catch (err) {
    console.error("Google Sheets logging failed:", err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const { messages } = await req.json();

    const response = await client.messages.create({
      model: "claude-haiku-4-5",
      max_tokens: 300,
      system: SYSTEM_PROMPT,
      messages,
    });

    const text =
      response.content[0].type === "text" ? response.content[0].text : "";

    const lastUserMessage = [...messages]
      .reverse()
      .find((m: { role: string }) => m.role === "user");
    if (lastUserMessage) {
      const question =
        typeof lastUserMessage.content === "string"
          ? lastUserMessage.content
          : lastUserMessage.content?.[0]?.text ?? "";
      logToGoogleSheets(question, text);
    }

    return NextResponse.json({ reply: text });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      {
        reply: "Sorry, something went wrong. Please email jacob.jaison@hotmail.com directly.",
      },
      { status: 500 }
    );
  }
}