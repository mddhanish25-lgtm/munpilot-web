# MUNPilot

Free AI-only Model United Nations preparation workspace. Each delegate supplies their own Gemini API key. No offline generator, canned draft fallback, or shared AI key.

## Features

- Supabase email/password accounts and private per-user delegation workspaces
- Country-position research with Google Search grounding and source citations
- 18 moderated caucus topics, speeches, solution frameworks, rebuttal research and POIs
- Harvard-style working papers and draft resolutions
- Editable saved outputs, source links, copy, Markdown download, print/PDF and JSON export

## Stack

- Static HTML/CSS/JavaScript hosted on Render
- Supabase Auth and Postgres
- Gemini generateContent REST API, called directly from the browser using the user's own API key
- Google Search grounding with the googleSearch tool configuration
- Model fallback order aligned with the working AI ZIP

## Gemini request structure

MUNPilot calls POST /v1beta/models/{model}:generateContent with the user's key in the x-goog-api-key header. The JSON request uses systemInstruction, contents, generationConfig, and, for grounded research, tools containing googleSearch. The response parser reads candidates[].content.parts[] and groundingMetadata.

This is the browser REST equivalent of the working Python AI's google-genai call to client.models.generate_content(model=..., contents=..., config=...). MUNPilot keeps the same underlying generate-content request structure; it does not use the separate Interactions API. The application does not store Gemini conversation sessions.

## Supabase project

Project: mun
URL: https://zwkxugurfmgskoggrche.supabase.co

The Supabase publishable key is configured in app.js for browser use. Never add a service-role key or database password to this repository or browser code.

### One-time setup

The Supabase connector returned HTTP 403 when asked to apply or inspect migrations. Open this project in Supabase Dashboard, choose SQL Editor, paste the complete contents of schema.sql and run it. It creates only munpilot_* tables and user-scoped row-level security policies.

After deployment, in Supabase Authentication > URL Configuration, set the Site URL to the Render site and add the Render URL to Redirect URLs.

## Gemini key setup

1. Create a Gemini API key in Google AI Studio.
2. Sign into MUNPilot.
3. Open Settings > Google Gemini connection.
4. Paste the key and select Save connection.
5. Select Test Gemini connection.

The key is stored in sessionStorage by default; users can explicitly choose localStorage for this browser. It goes directly to Google and is not sent to Supabase or Render. Restrict the key to the Gemini API and to the website referrer where supported. Google controls model access, quotas and usage charges. Search grounding may have separate charges.

## Render deployment

Use branch main, build command bash build.sh, and publish directory public. The build reassembles the committed archive, applies patch-gemini.cjs to produce the current generateContent implementation and matching model selector, then checks app.js syntax.

## Privacy

Supabase stores account identity, delegation data, generated documents and source URLs. Gemini keys remain in the browser. Prompts and included material are sent directly to Google Gemini. Verify treaty status, mandates, dates, national positions and source citations before using generated material in committee.
