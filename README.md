# MUNPilot

Free AI-only Model United Nations preparation workspace. Each delegate supplies their own Gemini API key. No offline generator or canned fallback.

## Included
- Supabase email/password authentication and private saved delegations
- Country-position research with Google Search grounding and source links
- 18 moderated caucus topics
- General Speakers' List and moderated caucus speeches
- Solution frameworks, rebuttal research and points of information
- Working papers and draft resolutions
- Editable saved outputs, copy, Markdown download, print/PDF and JSON export

## Stack
Static HTML/CSS/JavaScript, Supabase Auth/Postgres and the Gemini Interactions API. AI calls are made directly from the browser with the user's own key.

## Supabase project
Project: mun  
URL: https://zwkxugurfmgskoggrche.supabase.co

The Supabase publishable key is configured in app.js. It is public by design. Never add a service-role key or database password to this repository or browser code.

### One-time setup
The Composio Supabase connection returned HTTP 403 for this project, so the migration could not be applied through the connector. Open this project in Supabase Dashboard, choose SQL Editor, paste the complete contents of schema.sql and run it. It creates only munpilot_* tables and user-scoped RLS policies.

After deployment, in Supabase Authentication > URL Configuration, set Site URL to the final Render URL and add the final Render origin plus /* to Redirect URLs.

## Gemini key
Each user creates a key in Google AI Studio and enters it in Settings. The key stays in the user's browser and is sent directly to Google in the x-goog-api-key header. Requests set store:false. Do not put a shared Gemini key in Render or GitHub.

## Render
Create a Static Site from this repository:
- Branch: main
- Build command: bash build.sh
- Publish directory: public

The build reconstructs the compressed archive from munpilot-source.part-* files, extracts index.html and app.js, then checks JavaScript syntax.

## Privacy
Supabase stores account identity, delegation details and documents. Prompts go directly to Google Gemini. Verify generated legal, treaty, mandate and country-position claims against linked sources before using them in committee.
