# StreamHarbor — Video Hub & App Store

A GitHub Pages-ready creator video streaming, downloading, and verified HTTPS App Store link-sharing web application with Firebase Firestore & Multi-Provider Authentication (Google, Facebook, Telegram).

## Deploy on GitHub Pages (2 Easy Options)

### Option A: GitHub Actions (Recommended)
1. Push this repository to GitHub (`main` or `master` branch).
2. Open your repository **Settings → Pages**.
3. Under **Build and deployment → Source**, choose **GitHub Actions**.
4. The workflow in `.github/workflows/deploy.yml` builds and publishes your site automatically.

### Option B: Deploy directly from `/docs` branch folder
1. Open your repository **Settings → Pages**.
2. Under **Build and deployment → Source**, choose **Deploy from a branch**.
3. Select branch **`main`** and folder **`/docs`**, then click **Save**.

## Firebase & Auth Setup
1. Open Firebase Console → **Authentication → Settings → Authorized domains** and add `<your-username>.github.io`.
2. Enable **Google** and **Facebook** under **Authentication → Sign-in method**.
3. For **Telegram** login, configure your public `@bot_username` in the sign-in dialog (never place secret Bot Tokens in client code).

## Clearing a Google Safe Browsing ("Deceptive site ahead") False Positive on `github.io`
Newly deployed `*.github.io` sites that include OAuth login buttons and download links are sometimes auto-flagged by Safe Browsing heuristics. This repository already eliminates common triggers (no password forms, official Firebase OAuth disclosure, transparent Privacy & Terms modal, `robots.txt`, `SECURITY.md`, zero 404/broken download links, and strict `https://`-only link validation).

If your `github.io` URL was already cached as flagged before pushing these updates:
1. Push this updated repository and wait for GitHub Pages to finish deploying.
2. Submit a false-positive review at **Google Safe Browsing Report Error**: `https://safebrowsing.google.com/safebrowsing/report_error/`
3. Optionally verify your `https://<username>.github.io/<repo>/` URL in **Google Search Console** (paste the `<meta name="google-site-verification" ...>` tag into `index.html`, rebuild `npm run build && npm run build:docs`), open **Security Issues**, and click **Request a review**.
