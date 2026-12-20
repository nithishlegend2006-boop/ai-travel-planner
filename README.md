# Roam — AI Travel Planner

A responsive final-year project built with Next.js App Router, React, OpenAI and Google Maps. The project includes a self-contained offline demo, curated destinations, a live server-side itinerary endpoint and local trip persistence.

## Run locally

1. Install Node.js 20.9+ (Node 22 LTS recommended).
2. Extract the ZIP and open a terminal in `ai-travel-planner`.
3. Run `npm install`.
4. Copy `.env.example` to `.env.local` (`cp .env.example .env.local` on macOS/Linux; `copy .env.example .env.local` in Windows Command Prompt).
5. Run `npm run dev` and visit `http://localhost:3000`.

No API key is needed for the curated demo. The standalone `demo.html` also opens directly in a browser without Node or internet; map links need internet. The standalone demo cannot call the Next.js API.

## Enable real AI and maps

- Create an OpenAI API key in your own OpenAI developer account and set `OPENAI_API_KEY`. API billing is separate from ChatGPT. `OPENAI_MODEL` defaults to `gpt-4.1-mini`; choose a model available to your account that supports structured outputs via Chat Completions.
- In Google Cloud, create a project, enable billing, and enable **Places API (New)** and **Maps Embed API**. Set `GOOGLE_PLACES_API_KEY` to a server-only key restricted to Places API (New). Set `NEXT_PUBLIC_GOOGLE_MAPS_EMBED_KEY` to a separate browser key restricted to Maps Embed API and authorized HTTP referrers (include `http://localhost:3000/*` for development and your deployment domain). Never put a server key in a public variable.
- Restart the dev server after editing `.env.local`. The browser map key is compiled into the client bundle, so rebuild after changing it in production.
- Google Maps links work without API keys. Live place lookup is optional and is used only during AI generation. Without the embed key, the Map tab shows a schematic placeholder and opens real Google Maps links instead.

## Features

- Destination, total budget, currency (INR/USD/EUR/GBP), 1–10 days, 1–8 travelers, optional start date, travel interests.
- AI-generated day-by-day itinerary with restaurants, sightseeing and separate recommendation tabs.
- Budget allocation across accommodation, food, local transport, activities and contingency; totals exactly match the entered budget.
- Google Places text search for contextual attractions and restaurants; Google Maps Embed API for interactive place viewing, plus external Maps links.
- Save, reopen and delete trips using browser localStorage. Print all itinerary days, restaurants and budget as a PDF using the browser print dialog.
- Offline fallback for eight curated destinations (Goa, Jaipur, Chennai, Kochi, Manali, Paris, Tokyo, Bali). Other destinations get a clearly labeled generic planning template.

## Architecture

```text
Browser / Next.js client page
  ├─ Travel UI + shared validation / offline planner
  ├─ localStorage (saved trips)
  ├─ Google Maps Embed (optional browser key)
  └─ POST /api/plan
       ├─ Validate request
       ├─ Google Places API (optional, server key)
       ├─ OpenAI Chat Completions (structured JSON, server key)
       ├─ Validate response / allocate budget
       └─ Return itinerary or offline fallback
```

`app/page.js` mounts the reusable client UI inside a React component. `lib/travel-ui.cjs` implements the shared browser interface so the offline HTML demo and Next.js application use the same logic. `lib/travel-core.cjs` implements validation, sample data, allocation and map URL generation. `app/api/plan/route.js` handles live generation and API secrets. `app/globals.css` contains the responsive styling. `tests/core.test.cjs` covers the shared planning logic; `tests/api.test.cjs` checks API validation and mocked provider responses.

### API example

```json
{
  "destination": "Goa",
  "budget": 25000,
  "currency": "INR",
  "days": 3,
  "travelers": 2,
  "startDate": "",
  "interests": ["Nature", "Food"]
}
```

POST to `/api/plan` with `Content-Type: application/json`. A successful response includes `input`, `destination`, `summary`, `days`, `restaurants`, `places`, `budget`, `source` (`ai`, `demo`, or `template`), and `createdAt`. Google Places results may appear in `grounded`. Invalid input returns HTTP 400; oversized input returns 413. Provider failures fall back to a labeled demo.

## Testing and deployment

- `npm test` runs the dependency-free unit tests.
- `npm run build` creates the production build; `npm start` serves it.
- Deploy the Next.js project to a Node-compatible hosting provider, set the environment variables, and restrict API keys. The standalone HTML is only a demo and does not replace the server.
- Before exposing the API publicly, add authentication, rate limiting, per-user quotas, and monitoring to prevent unexpected API costs. Configure Google Cloud budget alerts and OpenAI spending limits.

## Scope and limitations

- Trips are saved in the current browser only; no account login, server database or cross-device sync. Clearing browser storage removes saved trips. This is a deliberate minimal project architecture, not a production multi-user service.
- Budget figures are allocations, not quotes or confirmed affordability. Travel to/from the destination is excluded. Offline sample activities may repeat on longer trips and are not route-optimized. No bookings, live opening hours, route durations or live pricing are provided. Check all suggestions before traveling.
- API keys and live service access are not included. The offline demo and shared tests can run without them. Install dependencies and verify the Next.js build and live API calls in your own environment.

## Suggested final-year demonstration

1. Select Goa, INR 25,000, 3 days, 2 travelers and Nature/Food.
2. Generate an itinerary and switch between days.
3. Open Places, Restaurants, Budget and Map tabs.
4. Save the trip, reload, and reopen it from Saved trips.
5. Print the itinerary to PDF.
6. If keys are configured, demonstrate AI mode and Google Maps Embed; explain the server-side validation and offline fallback.
