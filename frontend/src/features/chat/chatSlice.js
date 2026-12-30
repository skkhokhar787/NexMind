import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import * as api from "../../services/chat";
import { logout, signingOut } from "../auth/authSlice";

function chatRequest(name, request) {
  return createAsyncThunk("chat/" + name, async (arg, { dispatch, getState, requestId }) => {
    const user = getState().auth.user;
    try {
      return await request(arg, { dispatch, requestId });
    } catch (error) {
      if ([401, 422].includes(error.status) && user === getState().auth.user) {
        dispatch(logout());
      }
      throw error;
    }
  });
}

export const loadModels = chatRequest("models", api.getModels);
export const loadHistory = chatRequest("history", api.getConversations);
export const loadMessages = chatRequest("messages", api.getMessages);
export const createChat = chatRequest("create", api.createConversation);
export const renameChat = chatRequest("rename", api.renameConversation);
export const deleteChat = chatRequest("delete", api.deleteConversation);
export const sendMessage = chatRequest("send", (arg, { dispatch, requestId }) =>
  api.sendMessage(arg, content => {
    dispatch(chat.actions.chunkReceived({ id: arg.id, requestId, content }));
  })
);

const initialState = {
  models: [], model: "", conversations: [], threads: {}, drafts: {},
  modelError: "", historyError: "", createError: "",
};

function moveToTop(state, conversation) {
  state.conversations = [conversation, ...state.conversations.filter(c => c.id !== conversation.id)];
}

const chat = createSlice({
  name: "chat",
  initialState,
  reducers: {
    chunkReceived(state, { payload: { id, requestId, content } }) {
      const thread = state.threads[id];
      if (thread?.sending === requestId) thread.partial += content;
    },
    selectModel(state, action) {
      state.model = action.payload;
    },
    editDraft(state, { payload: { id, text } }) {
      state.drafts[id] = text;
    },
  },
  extraReducers(builder) {
    builder.addCase(signingOut, () => initialState);

    // Ignore stale responses after logout or a newer request for the same resource.
    function track(thunk, resource, success) {
      const key = resource + "Request";
      builder.addCase(thunk.pending, (state, { meta }) => {
        state[key] = meta.requestId;
        state[resource + "Error"] = "";
      });
      builder.addCase(thunk.fulfilled, (state, { meta, payload }) => {
        if (state[key] !== meta.requestId) return;
        state[key] = null;
        success(state, payload);
      });
      builder.addCase(thunk.rejected, (state, { meta, error }) => {
        if (state[key] !== meta.requestId) return;
        state[key] = null;
        state[resource + "Error"] = error.message;
      });
    }

    track(loadModels, "model", (state, models) => {
      state.models = models;
      state.model = models.find(id => id === "openai/gpt-oss-20b") ?? models[0];
    });
    track(loadHistory, "history", (state, conversations) => {
      state.conversations = conversations;
    });
    track(createChat, "create", (state, conversation) => {
      moveToTop(state, conversation);
      state.threads[conversation.id] = { messages: [] };
      delete state.drafts.new;
    });
    track(renameChat, "rename", (state, conversation) => {
      state.historyRequest = null;
      moveToTop(state, conversation);
      const thread = state.threads[conversation.id];
      if (thread?.sending) thread.renamedTitle = conversation.title;
    });
    track(deleteChat, "delete", (state, id) => {
      state.historyRequest = null;
      state.lastDeletedId = id;
      state.conversations = state.conversations.filter(chat => chat.id !== id);
      delete state.threads[id];
      delete state.drafts[id];
    });

    builder.addCase(loadMessages.pending, (state, { meta }) => {
      state.threads[meta.arg] = { loading: meta.requestId, messages: [] };
    });
    builder.addCase(loadMessages.fulfilled, (state, { meta, payload }) => {
      if (state.threads[meta.arg]?.loading === meta.requestId) {
        state.threads[meta.arg] = { messages: payload };
      }
    });
    builder.addCase(loadMessages.rejected, (state, { meta, error }) => {
      if (state.threads[meta.arg]?.loading === meta.requestId) {
        state.threads[meta.arg] = { loadError: error.message, messages: [] };
      }
    });
    builder.addCase(sendMessage.pending, (state, { meta }) => {
      const { id, message } = meta.arg;
      const thread = state.threads[id];
      thread.sending = meta.requestId;
      thread.renamedTitle = null;
      thread.pending = message;
      thread.partial = "";
      thread.stopped = false;
      thread.error = "";
      delete state.drafts[id];
    });
    builder.addCase(sendMessage.fulfilled, (state, { meta, payload }) => {
      const thread = state.threads[meta.arg.id];
      if (thread?.sending !== meta.requestId) return;
      thread.sending = null;
      thread.pending = "";
      thread.partial = "";
      thread.messages.push(payload.user_message, payload.assistant_message);
      const conversation = payload.conversation;
      moveToTop(state, thread.renamedTitle ? { ...conversation, title: thread.renamedTitle } : conversation);
    });
    builder.addCase(sendMessage.rejected, (state, { meta, error }) => {
      const thread = state.threads[meta.arg.id];
      if (thread?.sending !== meta.requestId) return;
      state.drafts[meta.arg.id] = thread.pending;
      thread.sending = null;
      thread.stopped = meta.aborted;
      if (!meta.aborted) {
        thread.pending = "";
        thread.partial = "";
        thread.error = error.message;
      }
    });
  },
});

export const { selectModel, editDraft } = chat.actions;
export default chat.reducer;
