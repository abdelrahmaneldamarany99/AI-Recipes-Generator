# Send Email Edge Function

This Supabase Edge Function sends email through SMTP using Deno and `npm:emailjs`.

## Required secrets

Configure these in Supabase before deploying:

```bash
supabase secrets set SMTP_USERNAME=your-email@gmail.com
supabase secrets set SMTP_PASSWORD=your-app-password
supabase secrets set SMTP_HOST=smtp.gmail.com
supabase secrets set SMTP_PORT=587
supabase secrets set EMAIL_FROM=your-email@gmail.com
```

For Gmail, use an app password rather than the account password.

## Deploy

```bash
supabase functions deploy send-email
```

## Request

```http
POST /functions/v1/send-email
Content-Type: application/json
Authorization: Bearer <anon-or-user-jwt>
```

```json
{
  "to": "user@example.com",
  "subject": "Recipe Generator",
  "text": "Plain text body",
  "html": "<p>Optional HTML body</p>"
}
```

`email` is accepted as an alias for `to`. `subject`, `text`, and `html` are optional.

## Local test file

`test-request.http` contains REST Client-style requests. Replace `YOUR_PROJECT_REF` and `YOUR_ANON_KEY` before using it.
