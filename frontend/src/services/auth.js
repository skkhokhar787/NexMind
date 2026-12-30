const sessionKey = "nexmind.auth";
let session;
let refreshing;

function readSession() {
  if (session !== undefined) return session;
  try {
    const tokens = JSON.parse(sessionStorage.getItem(sessionKey));
    session = tokens?.access && tokens.refresh ? tokens : null;
  } catch {
    session = null;
  }
  return session;
}

async function request(endpoint, { body, token, signal, stream, method } = {}) {
  let response;
  try {
    response = await fetch("/api/v1/" + endpoint, {
      method: method ?? (body ? "POST" : "GET"),
      headers: {
        ...(body && { "Content-Type": "application/json" }),
        ...(token && { Authorization: "Bearer " + token }),
        ...(stream && { Accept: "text/event-stream" }),
      },
      body: JSON.stringify(body),
      signal: signal ?? AbortSignal.timeout(15000),
    });
  } catch {
    signal?.throwIfAborted();
    throw new Error("Cannot reach NexMind. Check your connection and try again.");
  }

  if (response.ok && stream) {
    if (!response.body || !response.headers.get("content-type")?.includes("text/event-stream")) {
      throw new Error("NexMind did not return a response stream.");
    }
    return response.body;
  }

  const result = await response.json().catch(() => null);
  if (!response.ok || !result) {
    const error = new Error(result?.error || result?.msg || "NexMind is unavailable. Please try again.");
    error.status = response.status;
    throw error;
  }
  return result;
}

function saveTokens(access, refresh) {
  session = { access, refresh };
  try {
    sessionStorage.setItem(sessionKey, JSON.stringify({ access, refresh }));
  } catch {
    // The signed-in user can continue until the page closes or reloads.
  }
}

export function clearSession() {
  session = null;
  refreshing = null;
  try {
    sessionStorage.removeItem(sessionKey);
  } catch {
    // Storage can be disabled by the browser.
  }
}

async function startSession(endpoint, body) {
  const { access_token, refresh_token, user } = await request("auth/" + endpoint, { body });
  if (!user || !access_token || !refresh_token) throw new Error("Incomplete sign-in response.");
  saveTokens(access_token, refresh_token);
  return user;
}

export function authenticateGoogle(idToken) {
  return startSession("google", { id_token: idToken });
}

export async function authenticate({ username, email, password }) {
  if (username !== undefined) {
    await request("auth/register", { body: { username: username.trim(), email, password } });
  }

  try {
    return await startSession("login", { email, password });
  } catch (error) {
    if (username !== undefined) throw new Error("Account created. Please sign in to continue.");
    throw error;
  }
}

async function renewSession(tokens) {
  const result = await request("auth/refresh", { token: tokens.refresh, body: {} });
  if (session === tokens) saveTokens(result.access_token, tokens.refresh);
}

export async function authenticatedRequest(endpoint, body, options = {}) {
  const tokens = readSession();
  if (!tokens) throw Object.assign(new Error("Please sign in again."), { status: 401 });
  try {
    return await request(endpoint, { ...options, body, token: tokens.access });
  } catch (error) {
    if (error.status !== 401) throw error;
    if (session === tokens) {
      refreshing ??= renewSession(tokens).finally(() => { refreshing = null; });
      await refreshing;
    }
    if (session?.refresh !== tokens.refresh) throw error;
    return request(endpoint, { ...options, body, token: session.access });
  }
}

export async function restoreUser() {
  if (!readSession()) return null;
  const { user } = await authenticatedRequest("auth/me");
  return user;
}
