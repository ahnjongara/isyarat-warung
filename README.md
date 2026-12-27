# IsyaratWarung

A counter assistant for Deaf customers in Indonesia: the customer signs in ASL, Sign-Speak IRIS 5 (`iris.5.glance`, `POST /v1/sign/translations`) turns the clip into English text with timed phrases, the counter sees the English plus an Indonesian phrasebook gloss, and replies with one tap (spoken aloud + shown big).

## Run
```sh
SIGN_SPEAK_API_KEY=... npm start   # or put the key in api-key.txt (chmod 600)
```
Open http://localhost:8080, paste a public https link to a short ASL clip, press Translate.

The API key stays on the server; the browser only talks to `/api/translate` and `/api/job/:id`.

## Honest limits
IRIS 5 recognizes ASL, not BISINDO/SIBI yet. The Indonesian line is a phrasebook gloss for common counter phrases, shown only when a known phrase matches; the English IRIS result is always shown as-is.
