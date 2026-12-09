# Security notes

- Supabase publishable key only; never embed service-role or secret keys.
- Supabase Row Level Security scopes each workspace and document to auth.uid().
- Each user supplies their own Gemini API key.
- Keys are held in sessionStorage by default; optional device persistence is explicit.
- Gemini requests go directly to Google and set store:false.
- Do not submit confidential committee material unless you are comfortable sending it to Google.
