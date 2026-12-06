# VedicAstro Combined

VedicAstro is a browser-based astrology application with local profile management, optional personal cloud sync, optional AI-assisted predictions, and optional AstrologyAPI integration for more precise calculation data.

## First-time setup

When you first open the app, the Profile page displays a setup checklist. You can also open it again from the Profile page using **Show first-time setup guide**.

1. **Sign in with Google for personal Firebase storage.** On the Profile page, choose **Sign in with Google** and authorize your Google account. This connects profile syncing to your personal Firebase storage. You can continue using local profiles without signing in.
2. **Get a Google Gemini API key for AI-assisted predictions.** Create a free key in [Google AI Studio](https://aistudio.google.com/app/apikey). Paid usage may be available by enabling billing in your Google account. In the app, open **API Settings**, paste the key under **Google Gemini API Key**, and save it.
3. **Get AstrologyAPI credentials for more precise calculations.** Create an account at [AstrologyAPI.com](https://astrologyapi.com/) and obtain your **User ID** and **API Key**. Open **API Settings**, enter both values under **AstrologyAPI.com Credentials**, and save them.

Google sign-in and both API integrations are optional. Without the Gemini key, AI-assisted predictions are unavailable; without AstrologyAPI credentials, calculations use the app's built-in engine. API keys are saved in your browser's local storage.

## Run locally

Requirements: Node.js and npm.

```sh
npm install
npm run dev
```

To create and preview a production build:

```sh
npm run build
npm run preview
```
