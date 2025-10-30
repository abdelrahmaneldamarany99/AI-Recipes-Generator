# Email Edge Function - Supabase

This edge function allows you to send emails using SMTP through Supabase Edge Functions.

## Features

- ✅ Send emails via SMTP
- ✅ CORS support for web applications
- ✅ Email validation
- ✅ Customizable subject and content
- ✅ Error handling and logging
- ✅ Free tier compatible

## Setup Instructions

### 1. Environment Variables

Create a `.env` file in the `send-email` directory with your SMTP credentials:

```bash
# Gmail SMTP (Recommended for testing)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
SMTP_FROM=your-email@gmail.com

# Alternative: Outlook/Hotmail
# SMTP_HOST=smtp-mail.outlook.com
# SMTP_PORT=587
# SMTP_USER=your-email@outlook.com
# SMTP_PASS=your-password
# SMTP_FROM=your-email@outlook.com
```

**Important for Gmail:**
- Enable 2-Factor Authentication
- Generate an App Password (not your regular password)
- Use the App Password in `SMTP_PASS`

### 2. Deploy the Function

```bash
# Deploy to your Supabase project
supabase functions deploy send-email

# Or deploy locally (requires Docker)
supabase start
supabase functions serve send-email
```

### 3. Test with Postman

#### Request Details:
- **Method:** POST
- **URL:** `https://your-project-ref.supabase.co/functions/v1/send-email`
- **Headers:**
  ```
  Content-Type: application/json
  Authorization: Bearer your-anon-key
  ```

#### Request Body Examples:

**Basic Email:**
```json
{
  "email": "test@example.com"
}
```

**Custom Email:**
```json
{
  "email": "user@example.com",
  "subject": "Welcome to Recipe Generator!",
  "content": "Thank you for joining our platform. We're excited to have you!"
}
```

#### Expected Responses:

**Success (200):**
```json
{
  "success": true,
  "message": "✅ Email sent successfully to test@example.com",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

**Error (400/500):**
```json
{
  "error": "Failed to send email",
  "details": "SMTP connection failed",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

## Free Tier Compatibility

✅ **Supabase Free Tier:**
- Edge Functions: 500,000 invocations/month
- 50MB function size limit
- 10 second timeout

✅ **SMTP Services:**
- Gmail: Free (with App Password)
- Outlook: Free
- SendGrid: 100 emails/day free
- Mailgun: 5,000 emails/month free

## Troubleshooting

### Common Issues:

1. **"Cannot find module" errors:**
   - Ensure you're using the correct Deno version
   - Check import URLs are accessible

2. **SMTP connection failed:**
   - Verify SMTP credentials
   - Check if your email provider allows SMTP
   - Ensure firewall isn't blocking port 587

3. **CORS errors:**
   - Function includes CORS headers
   - Check if your frontend is sending proper headers

4. **Function timeout:**
   - Free tier has 10-second limit
   - Optimize SMTP connection handling

## Testing Checklist

- [ ] Function deployed successfully
- [ ] Environment variables set
- [ ] Postman request configured
- [ ] Email received in inbox
- [ ] Error handling tested
- [ ] CORS working from frontend

## Next Steps

Once this is working:
1. Integrate with your frontend application
2. Add email templates
3. Implement email verification
4. Add rate limiting
5. Set up email analytics
