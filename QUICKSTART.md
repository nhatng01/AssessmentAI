# Quick Start Guide

## What You Have

A fully functional AI-powered assignment management platform with:
- ✅ Admin authentication (Google OAuth)
- ✅ Create assignments with Q&A database
- ✅ AI chatbot for candidates (Together AI)
- ✅ Submission tracking
- ✅ Email notifications (optional)

## Next Steps to Get Running

### 1. Get Google OAuth Credentials (Required)

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create new project or select existing one
3. Enable "Google+ API"
4. Go to Credentials → Create Credentials → OAuth 2.0 Client ID
5. Application type: "Web application"
6. Authorized redirect URIs: Add `http://localhost:3000/api/auth/callback/google`
7. Copy Client ID and Client Secret

Update your `.env` file:
```bash
GOOGLE_CLIENT_ID="your-client-id-here"
GOOGLE_CLIENT_SECRET="your-client-secret-here"
```

### 2. Get Together AI Key (Required)

1. Sign up at [Together AI](https://api.together.xyz)
2. Get your API key from dashboard
3. Add to `.env`:
```bash
TOGETHER_API_KEY="your-together-key-here"
```

### 3. Generate NextAuth Secret (Required)

```bash
openssl rand -base64 32
```

Copy the output to `.env`:
```bash
NEXTAUTH_SECRET="paste-generated-secret-here"
```

### 4. Email Setup (Optional - Skip for Now)

If you want email notifications when AI can't answer questions:

1. Sign up at [Resend](https://resend.com)
2. Get API key
3. Configure domain or use test mode
4. Update `.env`:
```bash
RESEND_API_KEY="your-resend-key"
ADMIN_EMAIL="your-email@example.com"
```

Also edit `lib/email.ts` line 23 to use your verified domain:
```typescript
from: "Assessment AI <noreply@yourdomain.com>",
```

**For testing, you can skip this** - the app will work without emails.

### 5. Start the App

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### 6. First Steps in the App

1. **Sign in** with your Google account
2. **Create an assignment**:
   - Click "Create Assignment"
   - Fill in company name, assignment details, compensation, time
   - Add Q&A pairs (questions candidates might ask + answers)
   - Click "Publish Assignment"
3. **Copy the public link** and test it in another browser/incognito window
4. **As a candidate**:
   - Ask questions to the AI
   - Fill out the submission form
   - Submit your work
5. **Back in admin**:
   - View submissions
   - Review chat history
   - Check unanswered questions

## Project Structure

```
/app
  /admin                 # Admin dashboard (protected)
  /assignment/[id]       # Public candidate pages
  /api                   # Backend endpoints
/lib
  /prisma.ts            # Database client
  /email.ts             # Email utilities
  /auth.ts              # Auth configuration
/prisma
  /schema.prisma        # Database schema
```

## Common Issues

**Google OAuth Error**
- Make sure redirect URI in Google Console exactly matches
- Check GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET are correct

**AI Chat Not Working**
- Verify TOGETHER_API_KEY is set correctly
- Check you have credits in Together AI account

**Email Not Sending**
- This is optional - app works without it
- Make sure RESEND_API_KEY is valid
- Configure your domain in Resend dashboard

## What's Next?

Your Phase 1 MVP is complete! You can now:

1. **Test locally** with real data
2. **Deploy to Vercel** (see README.md for deployment instructions)
3. **Share with beta users**

### Future Enhancements (Phase 2/3)
- Rating system for submissions
- Edit assignments after creation
- Update Q&A from admin panel
- Analytics dashboard
- Export to CSV

## Need Help?

- Check the main [README.md](README.md) for detailed documentation
- Review `.env.example` for all configuration options
- All code has comments explaining what it does

## Quick Commands

```bash
npm run dev         # Start development server
npm run build       # Build for production
npm start           # Run production build
npx prisma studio   # View database in browser
npx prisma migrate dev  # Apply database changes
```

Enjoy your AI-powered assignment platform! 🚀