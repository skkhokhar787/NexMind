import { configureStore } from "@reduxjs/toolkit";
import auth from "../features/auth/authSlice";
import chat from "../features/chat/chatSlice";

export const store = configureStore({ reducer: { auth, chat } });
