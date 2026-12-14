type Env = Readonly<Record<string, string | undefined>>;

export function readBrokerClient(env: Env): { clientId: string; clientSecret: string } | null {
  if (env.VITE_AUTH_ENABLED?.trim() === "false") return null;
  const clientId = env.GROK_AUTH_CLIENT_ID?.trim();
  const clientSecret = env.GROK_AUTH_CLIENT_SECRET?.trim();
  return clientId && clientSecret ? { clientId, clientSecret } : null;
}
