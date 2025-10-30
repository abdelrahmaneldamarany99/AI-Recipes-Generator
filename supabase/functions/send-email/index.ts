// Edge Function: إرسال بريد إلكتروني عبر SMTP (محدّثة)
// المتغيّرات البيئية المطلوبة في Supabase:
//   SMTP_USERNAME, SMTP_PASSWORD, SMTP_HOST, SMTP_PORT, EMAIL_FROM

import { SMTPClient } from "npm:emailjs@3.2.1";

const smtpConfig = {
  user: Deno.env.get("SMTP_USERNAME"),
  password: Deno.env.get("SMTP_PASSWORD"),
  host: Deno.env.get("SMTP_HOST") ?? "smtp.gmail.com",
  port: Number(Deno.env.get("SMTP_PORT") ?? "587"),
  tls: true,
};

Deno.serve(async (req: Request) => {
  // قبول طلبات POST فقط
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { "Content-Type": "application/json" },
    });
  }

  try {
    const { to, subject, text, html } = await req.json();

    if (!to) {
      return new Response(
        JSON.stringify({ error: "Recipient email (to) is required" }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    // إنشاء عميل SMTP
    const client = new SMTPClient(smtpConfig);

    // تكوين الرسالة
    const message = {
      from: Deno.env.get("EMAIL_FROM") ?? "your-email@example.com",
      to,
      subject: subject ?? "Message from Supabase Edge Function",
      text: text ?? "This is a test email from Supabase Edge Function",
      html: html ?? "<p>This is a test email from Supabase Edge Function</p>",
    };

    // الدالة الصحيحة في emailjs هي send()
    // تُعيد Promise<string> (نص الاستجابة من خادم SMTP)
    const rawResult = await client.send(message);

    // استخراج معرف الرسالة إذا كان موجودًا في الاستجابة
    let messageId: string | undefined;
    if (typeof rawResult === "string") {
      const match = rawResult.match(/id=([\w-]+)/i);
      if (match) messageId = match[1];
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: "Email sent successfully",
        // إرجاع معرف الرسالة إذا توفّر، وإلا إرجاع الاستجابة الكاملة للتصحيح
        ...(messageId ? { messageId } : { smtpResponse: rawResult }),
      }),
      { status: 200, headers: { "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Failed to send email:", error);
    return new Response(
      JSON.stringify({
        success: false,
        error: error?.message ?? "Failed to send email",
      }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
});
