import { signOutGoogle } from "../../services/firebaseAuth";
import { createSlice } from "@reduxjs/toolkit";
import { authenticate, clearSession, restoreUser } from "../../services/auth";
import { stopAllStreams } from "../../services/chat";

const auth = createSlice({
  name: "auth",
  initialState: { user: null, status: "checking", error: "" },
  reducers: {
    signingOut() {
      return { user: null, status: "signingOut", error: "" };
    },
    submitting(state, { payload }) {
      state.status = payload;
      state.error = "";
    },
    settled(_, { payload }) {
      return { user: payload, status: "idle", error: "" };
    },
    failed(state, { payload }) {
      state.status = "idle";
      state.error = payload;
    },
    clearError(state) {
      state.error = "";
    },
  },
});

const { failed } = auth.actions;
export const { signingOut } = auth.actions;
export const { submitting, settled, clearError } = auth.actions;

export const restoreSession = () => async dispatch => {
  try {
    const user = await restoreUser();
    dispatch(settled(user));
  } catch (error) {
    if ([401, 422].includes(error.status)) {
      clearSession();
      dispatch(failed("Your session expired. Please sign in again."));
    } else {
      dispatch(failed(error.message));
    }
  }
};

// Keep credentials inside the thunk so passwords never enter Redux actions.
export const submitAuth = credentials => async (dispatch, getState) => {
  if (getState().auth.status !== "idle") return;
  dispatch(submitting("submitting"));
  try {
    dispatch(settled(await authenticate(credentials)));
  } catch (error) {
    dispatch(failed(error.message));
  }
};

export const logout = () => async dispatch => {
  stopAllStreams();
  clearSession();
  dispatch(signingOut());
  try {
    await signOutGoogle();
    dispatch(settled(null));
  } catch {
    dispatch(failed("Signed out of NexMind, but Firebase sign-out failed. Please close this tab."));
  }
};

export default auth.reducer;
