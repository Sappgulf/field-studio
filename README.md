# Field

Playable beat studio in the browser. Loops, drums, keys, guitar, and scenes.

## Run

```bash
npm install
npm run dev
```

Open the app, tap **Enable sound**, then play.

## Scenes

Lofi, Hop, Trap, Under, Melt, Emo, Bounce, Det, Memph.

Stack drums, bass, keys, and guitar clips. Mix and the drum grid sit behind the extra panels.

### Server-side OAuth configuration

Provision `GROK_AUTH_CLIENT_ID` and `GROK_AUTH_CLIENT_SECRET` together through the deployment's server-side secrets. Use the app-specific registration for production, plus `BETTER_AUTH_URL` for its public origin. For sandbox preview sign-in, inject a separately provisioned preview client whose registered callbacks cover the preview host. The same variable names apply; there is no embedded or automatic shared client. Do not put either value in `VITE_*` variables, source files, or committed configuration.

If the pair is missing or incomplete, federated sign-in is unavailable and protected requests require a verified session. There is no shared development identity, even on loopback or with `VITE_AUTH_ENABLED=false`; protected local development also needs a verified session. A preview without injected credentials will not offer working federated sign-in.
