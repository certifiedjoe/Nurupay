# Paywall Site (Next.js + Snippe Fixed Payment Link)

Simple, secure paywall for a full website.

- Front page shows teaser videos
- After 5 seconds → redirects to your fixed Snippe payment link
- After payment Snippe redirects to `/success`
- `/success` sets a secure 8-hour access cookie and sends user to `/home`
- Middleware blocks all other pages unless the cookie is valid
- Refresh keeps access for the full 8 hours

## Setup

1. **Install dependencies** (if not already done)
   ```bash
   cd paywall-site
   npm install
   ```

2. **Set a secret**
   ```bash
   cp .env.example .env.local
   ```
   Edit `.env.local` and put a long random string:
   ```
   ACCESS_SECRET=your-super-long-random-secret-at-least-32-characters-here
   ```

3. **Put your real Snippe payment link**
   Open `src/app/page.tsx` and change:
   ```ts
   const SNIPPE_PAYMENT_LINK = "https://snippe.me/p/YOUR-FIXED-LINK-HERE";
   ```

4. **Configure Snippe redirect**
   In your Snippe dashboard / payment link settings, set the **Redirect URL** (success URL) to:
   ```
   https://yourdomain.com/success
   ```
   (For local testing use something like `http://localhost:3000/success`)

5. **Run**
   ```bash
   npm run dev
   ```
   Open http://localhost:3000

## Important Notes

- Because we are **not** using the Snippe API, the only way the site knows payment succeeded is when Snippe redirects the browser to `/success`. Make sure the redirect URL is set correctly on the payment link.
- Access lasts exactly **8 hours** from the moment the cookie is set.
- The cookie is `HttpOnly` + signed with HMAC-SHA256, so users cannot forge it easily.
- Clearing cookies / using another browser / waiting > 8 hours forces payment again.
- All routes except `/` and `/success` are protected by middleware.

## Changing the duration

Edit `src/lib/auth.ts`:
```ts
const ACCESS_HOURS = 8;
```

## Production checklist

- [ ] Strong `ACCESS_SECRET` in environment variables
- [ ] Snippe redirect URL points to `https://yourdomain.com/success`
- [ ] Replace the sample videos in `src/app/page.tsx` with your real teaser videos
- [ ] Deploy (Vercel works perfectly with Next.js)
- [ ] Test the full flow: land → wait 5s → pay → land on /home → refresh → still has access

## File structure

```
src/
  app/
    page.tsx          → Landing + 5s timer + videos
    success/page.tsx  → Sets the 8h cookie then redirects to /home
    home/page.tsx     → Example protected page (full website starts here)
    layout.tsx
  lib/
    auth.ts           → Token create + verify (HMAC)
  middleware.ts       → Blocks unpaid users from all protected routes
```
