import { SMTPClient } from "npm:emailjs@3.2.1";

const smtpConfig = {
  user: Deno.env.get("SMTP_USERNAME"),
  password: Deno.env.get("SMTP_PASSWORD"),
  host: Deno.env.get("SMTP_HOST") ?? "smtp.gmail.com",
  port: Number(Deno.env.get("SMTP_PORT") ?? "587"),
  tls: true,
};

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { "Content-Type": "application/json" },
    });
  }

  try {
    const { to, email, subject, text, html } = await req.json();
    const recipient = to ?? email;

    if (!recipient) {
      return new Response(
        JSON.stringify({ error: "Recipient email is required" }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    const client = new SMTPClient(smtpConfig);
    const message = {
      from: Deno.env.get("EMAIL_FROM") ?? "your-email@example.com",
      to: recipient,
      subject: subject ?? "Message from Recipe Generator",
      text: text ?? "This is a test email from Recipe Generator.",
      html: html ?? "<p>This is a test email from Recipe Generator.</p>",
    };

    const rawResult = await client.send(message);
    let messageId: string | undefined;
    if (typeof rawResult === "string") {
      const match = rawResult.match(/id=([\w-]+)/i);
      if (match) messageId = match[1];
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: "Email sent successfully",
        ...(messageId ? { messageId } : { smtpResponse: rawResult }),
      }),
      { status: 200, headers: { "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Failed to send email:", error);
    return new Response(
      JSON.stringify({
        success: false,
        error: error instanceof Error ? error.message : "Failed to send email",
      }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
});
