# Vercel Environment Variables Setup

This guide explains how to configure environment variables in Vercel for secure API key management.

## Required Environment Variables

### Core API Keys (Required)

1. **RAPIDAPI_KEY**
   - Your RapidAPI key for Amazon product data
   - Get it from: https://rapidapi.com/real-time-amazon-data/api/real-time-amazon-data
   - Example: `b0b1d5c3ddmsh27658ba61b30c6ap1dbd0djsn53407b162b4c`

2. **RAPIDAPI_HOST**
   - RapidAPI host (usually already set as default)
   - Value: `real-time-amazon-data.p.rapidapi.com`

3. **OPENAI_API_KEY**
   - Your OpenAI API key for ChatGPT integration
   - Get it from: https://platform.openai.com/api-keys
   - Format: `sk-proj-...`

### Firebase Configuration (Required)

These are automatically configured via Firebase SDK, but if you need to override:

- `NEXT_PUBLIC_FIREBASE_API_KEY`
- `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
- `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
- `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`
- `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`
- `NEXT_PUBLIC_FIREBASE_APP_ID`

### Optional API Keys

- `BEST_BUY_API_KEY` - For Best Buy product search (optional)
- `STRIPE_PUBLISHABLE_KEY` - For payments (optional)
- `STRIPE_SECRET_KEY` - For payments (optional)
- `STRIPE_WEBHOOK_SECRET` - For payments (optional)

## How to Set Environment Variables in Vercel

### Method 1: Via Vercel Dashboard (Recommended)

1. Go to your Vercel project: https://vercel.com/dashboard
2. Select your project (GifterAI)
3. Click on **Settings** tab
4. Click on **Environment Variables** in the sidebar
5. Add each variable:
   - **Name**: `RAPIDAPI_KEY`
   - **Value**: Your actual API key
   - **Environment**: Select all (Production, Preview, Development)
   - Click **Save**
6. Repeat for all required variables

### Method 2: Via Vercel CLI

```bash
# Install Vercel CLI if not already installed
npm i -g vercel

# Login to Vercel
vercel login

# Link your project
vercel link

# Set environment variables
vercel env add RAPIDAPI_KEY
vercel env add OPENAI_API_KEY
vercel env add RAPIDAPI_HOST
```

### Method 3: Via Vercel Dashboard Bulk Import

1. Go to **Settings** → **Environment Variables**
2. Click **Import** button
3. Paste your `.env.local` file contents (without sensitive values)
4. Fill in the actual values in the UI

## Environment Variable Names

Make sure to use these exact names (case-sensitive):

```
RAPIDAPI_KEY
RAPIDAPI_HOST
OPENAI_API_KEY
```

## After Adding Variables

1. **Redeploy your application**:
   - Go to **Deployments** tab
   - Click the **⋯** menu on the latest deployment
   - Click **Redeploy**
   - Or push a new commit to trigger automatic deployment

2. **Verify variables are loaded**:
   - Check deployment logs for any "API key not configured" warnings
   - Test the application to ensure APIs are working

## Security Best Practices

✅ **DO:**
- Store all API keys in Vercel Environment Variables
- Use different keys for Production vs Preview environments if needed
- Rotate keys periodically
- Never commit `.env.local` to git (already in .gitignore)

❌ **DON'T:**
- Hardcode API keys in source code
- Commit `.env.local` files
- Share API keys in screenshots or documentation
- Use production keys in development

## Troubleshooting

### "API key not configured" error

1. Check that the environment variable name matches exactly (case-sensitive)
2. Verify the variable is set for the correct environment (Production/Preview/Development)
3. Redeploy after adding variables
4. Check deployment logs for errors

### Variables not updating

1. Make sure you redeployed after adding/changing variables
2. Clear Vercel build cache if needed
3. Check that you're looking at the correct environment

### Local development

For local development, create a `.env.local` file in the project root:

```bash
RAPIDAPI_KEY=your_key_here
RAPIDAPI_HOST=real-time-amazon-data.p.rapidapi.com
OPENAI_API_KEY=your_key_here
```

**Important**: `.env.local` is already in `.gitignore` and will NOT be committed to git.

## Quick Setup Checklist

- [ ] Add `RAPIDAPI_KEY` to Vercel
- [ ] Add `RAPIDAPI_HOST` to Vercel (or use default)
- [ ] Add `OPENAI_API_KEY` to Vercel
- [ ] Redeploy application
- [ ] Verify APIs are working
- [ ] Test recommendation generation

## Need Help?

- Vercel Docs: https://vercel.com/docs/concepts/projects/environment-variables
- Check deployment logs in Vercel dashboard
- Verify API keys are valid and have proper permissions
