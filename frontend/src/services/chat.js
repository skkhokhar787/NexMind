import { authenticatedRequest } from "./auth";

export async function getModels() {
  const { data } = await authenticatedRequest("models");
  const models = data
    .filter(model => model.active !== false && !/whisper|orpheus|guard|tts/i.test(model.id))
    .map(model => model.id);
  if (!models.length) throw new Error("No chat models are available.");
  return models;
}

export async function getConversations() {
  const { conversations } = await authenticatedRequest("conversations");
  return conversations;
}

export async function createConversation() {
  const { conversation } = await authenticatedRequest("conversations", {});
  return conversation;
}

export async function renameConversation({ id, title }) {
  const { conversation } = await authenticatedRequest(
    `conversations/${id}`, { title: title.trim() }, { method: "PATCH" },
  );
  return conversation;
}

export async function deleteConversation(id) {
  await authenticatedRequest(`conversations/${id}`, undefined, { method: "DELETE" });
  stopGenerating(id);
  return id;
}

export async function getMessages(id) {
  const { messages } = await authenticatedRequest(`conversations/${id}/messages`);
  return messages;
}

// A Fetch read can contain part of an event or several events at once.
async function readEvents(body, onChunk) {
  const reader = body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = "";
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) throw new Error("The response ended early. Please try again.");
      const frames = (buffer + value).split(/\r?\n\r?\n/);
      buffer = frames.pop();
      for (const frame of frames) {
        const lines = frame.split(/\r?\n/);
        const event = lines.find(line => line.startsWith("event:"))?.slice(6).trim();
        const data = lines.filter(line => line.startsWith("data:")).map(line => line.slice(5)).join("\n");
        if (!data) continue;
        const payload = JSON.parse(data);
        if (event === "chunk") onChunk(payload.content);
        if (event === "error") throw new Error(payload.message || "Generation failed.");
        if (event === "done") return payload;
      }
    }
  } finally {
    await reader.cancel().catch(() => {});
  }
}

const streams = new Map();

export function stopGenerating(id) {
  streams.get(id)?.abort();
}

export function stopAllStreams() {
  for (const controller of streams.values()) controller.abort();
}

export async function sendMessage({ id, model, message }, onChunk) {
  stopGenerating(id);
  const controller = new AbortController();
  streams.set(id, controller);
  const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(120000)]);
  try {
    const body = await authenticatedRequest(
      `conversations/${id}/messages/stream`, { model, message }, { stream: true, signal },
    );
    return await readEvents(body, onChunk);
  } catch (error) {
    signal.throwIfAborted();
    throw error;
  } finally {
    if (streams.get(id) === controller) streams.delete(id);
  }
}
