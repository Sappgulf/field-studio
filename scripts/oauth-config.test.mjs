import { stripTypeScriptTypes } from "node:module";
import { runInNewContext } from "node:vm";
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { readBrokerClient } from "../src/lib/auth/auth-policy.ts";

const configured = {
  GROK_AUTH_CLIENT_ID: " test-only-client ",
  GROK_AUTH_CLIENT_SECRET: " test-only-placeholder ",
  VITE_AUTH_ENABLED: "true",
  NODE_ENV: "production",
};

test("a complete explicit production broker pair is selected", () => {
  assert.deepEqual(readBrokerClient(configured), {
    clientId: "test-only-client", clientSecret: "test-only-placeholder",
  });
});

test("omitted, partial, whitespace, and explicitly disabled pairs do not configure a broker", () => {
  for (const env of [{}, { ...configured, GROK_AUTH_CLIENT_SECRET: undefined },
    { ...configured, GROK_AUTH_CLIENT_ID: " " }, { ...configured, VITE_AUTH_ENABLED: "false" }]) {
    assert.equal(readBrokerClient(env), null);
  }
});

const verify = stripTypeScriptTypes(readFileSync(new URL("../src/lib/auth/verify.server.ts", import.meta.url), "utf8"))
  .replace(/^import .*;$/gm, "")
  .replace(/^export \{ authConfigured \};$/gm, "")
  .replace(/^export /gm, "");

function requestAuth({ request, authConfigured = false, session = null }) {
  return runInNewContext(verify + "\nrequireUserId", {
    authConfigured,
    gateIdentityEnabled: () => false,
    getRequest: () => request,
    auth: { api: { getSession: async () => session } },
    process: { env: { NODE_ENV: "development", VITE_AUTH_ENABLED: "false" } },
    Headers, console,
  });
}

test("disabled auth never grants an identity based on hosted, loopback or forwarded origins", async () => {
  const scenarios = [
    new Request("https://public-preview.example.invalid"),
    new Request("https://public-preview.example.invalid", { headers: {
      "x-forwarded-host": "localhost", "x-forwarded-for": "127.0.0.1", "origin": "http://localhost:8080",
    } }),
    new Request("http://127.0.0.1:8080"),
    new Request("http://192.0.2.10"),
  ];
  for (const request of scenarios) {
    await assert.rejects(() => requestAuth({ request })(), { name: "UnauthorizedError", status: 401 });
  }
});

test("a configured app requires a session and returns only its verified user", async () => {
  const request = new Request("https://app.example.invalid");
  await assert.rejects(() => requestAuth({ request, authConfigured: true })(), { status: 401 });
  assert.equal(await requestAuth({ request, authConfigured: true, session: { user: { id: "verified-test-user" } } })(), "verified-test-user");
});
