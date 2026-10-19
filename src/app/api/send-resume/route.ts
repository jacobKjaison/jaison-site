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
      subject: "Jaison Jacob – Resume",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #1a1a1a;">Hi ${name},</h2>
          <p style="color: #444; line-height: 1.6;">
            Thank you for your interest! Please find my resume attached to this email.
          </p>
          <p style="color: #444; line-height: 1.6;">
            I'm currently available and open to Director / Head-of-function roles in 
            Digital Transformation, IT Delivery, and Programme Management across the 
            UAE, GCC, and globally.
          </p>
          <p style="color: #444; line-height: 1.6;">
            Feel free to reach out directly at 
            <a href="mailto:jacob.jaison@hotmail.com" style="color: #2563eb;">jacob.jaison@hotmail.com</a> 
            if you'd like to connect.
          </p>
          <p style="color: #444;">
            Best regards,<br/>
            <strong>Jaison Jacob</strong><br/>
            <a href="https://jacobjaison.com" style="color: #2563eb;">jacobjaison.com</a>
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