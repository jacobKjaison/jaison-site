import { Resend } from "resend";
import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(req: NextRequest) {
  try {
    const { name, email } = await req.json();

    if (!name || !email) {
      return NextResponse.json(
        { error: "Name and email are required." },
        { status: 400 }
      );
    }

    // Read the PDF from the public folder
    const pdfPath = path.join(process.cwd(), "public", "Jaison-Jacob-Resume.pdf");
    const pdfBuffer = fs.readFileSync(pdfPath);
    const pdfBase64 = pdfBuffer.toString("base64");

    // Send resume to the visitor
    await resend.emails.send({
      from: "Jaison Jacob <noreply@jacobjaison.com>",
      to: email,
      subject: "Digital Transformation / Program & Project Management – Jaison Jacob",
html: `
  <div style="font-family: Georgia, serif; max-width: 620px; margin: 0 auto; color: #1a1a1a; line-height: 1.7;">
    <p>Dear ${name},</p>

    <p>Thank you for visiting my profile. Please find my resume attached for your consideration.</p>

    <p>
      I am a senior programme and transformation leader with 20+ years of experience delivering 
      large-scale digital transformation, ERP implementations, and AI-enabled change programmes 
      across the UAE and GCC. My work spans Oracle, Microsoft Dynamics 365, ERPNext, and Azure 
      SaaS platforms — driving measurable outcomes across finance, operations, and technology functions.
    </p>

    <p>
      I hold a PMP certification and am actively pursuing Director and Head-of-function roles in 
      Digital Transformation, IT Delivery, and Programme Management. I am open to opportunities 
      across the UAE, GCC, and globally.
    </p>

    <p>
      I would welcome the opportunity to connect and explore how my experience can add value 
      to your organisation. Please feel free to reach me at 
      <a href="mailto:jacob.jaison@hotmail.com" style="color: #1a1a1a;">jacob.jaison@hotmail.com</a> 
      or visit <a href="https://jacobjaison.com" style="color: #1a1a1a;">jacobjaison.com</a>.
    </p>

    <p style="margin-top: 32px;">
      Yours sincerely,<br/>
      <strong>Jaison Jacob, PMP</strong><br/>
      <span style="font-size: 13px; color: #555;">Digital Transformation &amp; Programme Delivery Leader</span><br/>
      <span style="font-size: 13px; color: #555;">Dubai, UAE</span><br/>
      <a href="https://jacobjaison.com" style="font-size: 13px; color: #555;">jacobjaison.com</a>
    </p>
  </div>
`,
      attachments: [
        {
          filename: "Jaison-Jacob-Resume.pdf",
          content: pdfBase64,
        },
      ],
    });

    // Notify Jaison that someone requested the resume
    await resend.emails.send({
      from: "Website <noreply@jacobjaison.com>",
      to: "jacob.jaison@hotmail.com",
      subject: `Resume requested by ${name}`,
      html: `
        <div style="font-family: Arial, sans-serif;">
          <h3>Resume Download Request</h3>
          <p><strong>Name:</strong> ${name}</p>
          <p><strong>Email:</strong> ${email}</p>
          <p>Resume was sent to them automatically.</p>
        </div>
      `,
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Failed to send email. Please try again." },
      { status: 500 }
    );
  }
}