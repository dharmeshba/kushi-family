# Kushi.family

Kushi.family helps men in India drink less, together with their family. He says each day whether he drank. On a dry day, his family's pixel-art characters move forward on a 30-day board, and the money he didn't spend goes into jars for goals he and his wife chose together.

Built for the Sarvam Year-End Hackathon, December 2026.

- [Live app](https://app.kushi.family)
- [Demo video, two minutes](https://drive.google.com/file/d/1U-H4SuvwRSVxe5PcVdtGRU1ouaCZfrxH/view?usp=sharing)
- [Launch post on X](https://x.com/dharmeshba/status/2137839377648919026)

## Status

The app works from his first screen to a shared board on two phones. It can be installed on an Android home screen.

- He sets up the family by tapping or speaking, then sees what his drinking money could become.
- He can use everything on his own, and invite his wife later from settings.
- If he invites her, she joins with a one-time link. Each picks up to five goals, and the app turns them into shared jars.
- Each day he says whether he drank. A dry day is green. A day he talks over with Meena is yellow. Otherwise it is red, and the family waits for him.
- "I need help" opens a five-minute distraction, the family's voice notes, Meena, a call to his wife, or a counsellor.
- His wife sees the days and the jars. She never sees what he tells Meena, his health answer or the payment.

The app runs on Render, with its data in Neon Postgres.

Invites go out as an SMS through Twilio, with a small daily limit. Past it, he shares the link himself.

Not finished: the ₹100 and ₹99 payments are in test mode, and prices are estimates. The first clickable prototypes are still in `public/prototype/`.

## Sarvam products used

| Product | Use | Code |
| --- | --- | --- |
| Bulbul v4 (text to speech) | Meena's voice in six languages | `agent/meena.mjs`, `scripts/voice.mjs` |
| Saaras v4 (speech to text) | Hears his answers and what he says to Meena | `agent/meena.mjs` |
| Sarvam 105B | Meena's replies, turning spoken answers into choices, and translation of the app's text | `agent/meena.mjs`, `src/lib/listen.ts`, `scripts/translate.mjs` |
| Prism | Safety checks on what he says and on every reply | `agent/meena.mjs` |
| Voice Agents (Samvaad) | The live call with Meena on the help screen | `src/screens/call.js`, `src/app/api/call/`, `agent/call-prompt.md` |
| Mayura (translation) | Spoken Hindi lines | `scripts/translate.mjs` |

The languages are English, Hindi, Tamil, Telugu, Kannada and Malayalam. Native speakers have not checked the translations yet.

## Run it

You need Node 22, any Postgres database, and a [Sarvam API key](https://dashboard.sarvam.ai).

```bash
npm install
export DATABASE_URL=postgres://...  SARVAM_API_KEY=...
cat supabase/migrations/*.sql | psql "$DATABASE_URL"
npm run dev                       # http://localhost:3000
node --test src/lib/game.test.ts  # the rules of the board and the jars
```

The landing page is `src/app/welcome`. `npm run build:landing` writes it to `landing/`, a static site for kushi.family that needs no server or keys.

For alerts, also set `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY` (make a pair with `npx web-push generate-vapid-keys`) and `VAPID_SUBJECT`, a web address or `mailto:` link.

For live calls, make a Voice Agents agent with the prompt in `agent/call-prompt.md` and set `SARVAM_AGENT_KEY`, `SARVAM_ORG_ID`, `SARVAM_WORKSPACE_ID`, `SARVAM_APP_ID` and `SARVAM_APP_VERSION`. Everyone together gets five minutes of calls a day (`src/lib/calls.ts`). After that, and without these settings, he talks to our own Meena.

For SMS invites, set `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN` and `SITE_URL`, the site's own address such as `https://app.kushi.family`.

## Safety

Meena is not a doctor and gives no medical advice. Stopping suddenly can be dangerous for someone who drinks heavily every day, so signs of withdrawal, self-harm or violence point him to a person instead. In India, Tele MANAS is free at any hour on 14416, and the emergency number is 112.
