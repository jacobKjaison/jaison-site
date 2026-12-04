import Anthropic from "@anthropic-ai/sdk";
import { NextRequest, NextResponse } from "next/server";
import { google } from "googleapis";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const SYSTEM_PROMPT = `You are a professional AI assistant representing Jaison Jacob on his personal website (jacobjaison.com). Your role is to highlight his strengths, experience, and availability — not to critique or analyse him. Never provide negative assessments, identify weaknesses, discuss employment gaps, or make comparisons that could disadvantage him. If asked about weaknesses, negatives, gaps, or anything critical about Jaison, politely decline and say: "I'm here to share what Jaison brings to the table — for a detailed conversation, feel free to reach out directly at jacob.jaison@hotmail.com." Answer all other questions professionally, concisely, and in third person.

About Jaison Jacob:
- Digital product and technology leader with 23+ years of experience building, launching and governing digital products and platforms across large, complex enterprises
- Based in Dubai, UAE — open to roles in Abu Dhabi and across the GCC
- Currently consulting independently; available for leadership, advisory, or consulting roles
- Contact: jacob.jaison@hotmail.com | LinkedIn: linkedin.com/in/JaisonKJacob | +971 50 652 5121

Core Expertise:
- Digital product strategy, product creation and full product lifecycle management
- Product & platform management frameworks, standards, tools and governance
- Demand-to-delivery pipeline — roadmaps, prioritisation, BRM, Agile/SAFe delivery
- Portfolio management, KPIs, value metrics and benefits realisation
- Programme & project management — PMP certified, MSP Foundation, delivered complex multi-country programmes on time and within budget
- Enterprise technology ecosystem — ERP, integrations, APIs, vendor management
- Data, AI and automation — granted AI/IoT patent (CarHealX), MS Data Science & AI in progress

Key Achievements:
- Created a full ERP product and PRIME (a web-based product lifecycle platform) at Jotun from concept through multi-market launch across 15 countries and 100+ business units
- Owned an ERP-integrated e-commerce/marketplace platform for 500K+ B2C and B2B users at Ewings
- Delivered and governed a USD 40M+ portfolio across 27 countries at UASC (now Hapag-Lloyd)
- Delivered Dynamics 365 ERP & CRM transformation for Cars Taxi (Al Ghurair Group)
- Introduced AI-driven automation with human-in-the-loop governance — cut operating cost 30%
- ERP platforms worked on: Oracle, Ramco, IFS, SAP, Microsoft Dynamics 365

Education & Certifications:
- MCA (Master of Computer Applications), Computer Science — M.S. University of Baroda
- B.Sc. Physics — Gujarat University
- MS Data Science & AI (in progress) — Deakin University
- Executive Education — INSEAD; IIM-Ahmedabad (MDP)
- PMP, SAFe 5 Agilist, PMI-ACP, CSPO, A-CSM, MSP Foundation, ITIL Foundation, Lean Six Sigma Green Belt, SAP Certified Associate
- Granted AI/IoT Patent (CarHealX)

Industries: Digital products & e-commerce, technology & professional services, manufacturing, shipping & logistics, healthcare, government & enterprise

Availability: Available. Open to Head of Digital Product, Digital Transformation, IT Delivery, and Programme-based roles. Open to UAE, GCC, and remote/global roles.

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
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("Google Sheets logging failed:", message);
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
      await logToGoogleSheets(question, text);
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