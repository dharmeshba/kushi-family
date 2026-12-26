# Kushi.family

Kushi.family helps men in India drink less, together with their family. He says each day whether he drank. On a dry day, his family's pixel-art characters move forward on a 30-day board, and the money he didn't spend goes into jars for goals he and his wife chose together.

Built for the Sarvam Year-End Hackathon, December 2026.

## Status

The design is being worked out in clickable prototypes. The production app has its database schema, text in six languages and server helpers, but no screens yet.

- `public/prototype/onboarding.html`: language, family, questions, and a story of what his savings could become
- `public/prototype/tracker.html`: inviting his wife, shared goals, the daily board, and help for a hard evening

Download either file and open it in a browser. They work offline. In them, the SMS, the payment, the phone call, the voice notes and his side of the talk with Meena are examples, and prices are estimates.

## Sarvam products used

| Product | Use | Code |
| --- | --- | --- |
| Bulbul v4 (text to speech) | Meena's voice in six languages | `agent/server.mjs`, `scripts/voice.mjs` |
| Saaras v4 (speech to text) | Hears what he says to Meena | `agent/server.mjs` |
| Sarvam 105B | Meena's replies, and translation of the app's text | `agent/server.mjs`, `scripts/translate.mjs` |
| Prism | Safety checks on what he says and on every reply | `agent/server.mjs` |
| Mayura (translation) | Spoken Hindi lines | `scripts/translate.mjs` |

The languages are English, Hindi, Tamil, Telugu, Kannada and Malayalam. Native speakers have not checked the translations yet.

## Run it

You need Node 22 and a [Sarvam API key](https://dashboard.sarvam.ai).

```bash
npm install
npm run dev                                  # http://localhost:3000, links to the prototypes
SARVAM_API_KEY=... node agent/server.mjs     # http://localhost:8790, talk to Meena live
```

## Safety

Meena is not a doctor and gives no medical advice. Stopping suddenly can be dangerous for someone who drinks heavily every day, so signs of withdrawal, self-harm or violence point him to a person instead. In India, Tele MANAS is free at any hour on 14416, and the emergency number is 112.
