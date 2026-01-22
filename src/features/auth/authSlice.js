
import { createSlice } from "@reduxjs/toolkit";

let savedAuth = null;

try {
  savedAuth = JSON.parse(localStorage.getItem("auth"));
} catch {
  savedAuth = null;
}

const initialState = {
  user: savedAuth?.user || null,
  accessToken: savedAuth?.accessToken || null,
  isAuthenticated: !!(savedAuth?.accessToken && savedAuth?.user),
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setAccessToken: (state, action) => {
      state.accessToken = action.payload;
      state.isAuthenticated = !!(action.payload && state.user);

      const existing = JSON.parse(localStorage.getItem("auth")) || {};
      localStorage.setItem(
        "auth",
        JSON.stringify({
          ...existing,
          accessToken: action.payload,
        })
      );
    },

    setUser: (state, action) => {
      state.user = action.payload;
      state.isAuthenticated = !!(state.accessToken && action.payload);

      const existing = JSON.parse(localStorage.getItem("auth")) || {};
      localStorage.setItem(
        "auth",
        JSON.stringify({
          ...existing,
          user: action.payload,
        })
      );
    },

    logout: (state) => {
      state.user = null;
      state.accessToken = null;
      state.isAuthenticated = false;
      localStorage.removeItem("auth");
    },

    // 🔥 ERP SAFE RESET (token expired / tenant switch)
    resetAuth: () => {
      localStorage.removeItem("auth");
      return {
        user: null,
        accessToken: null,
        isAuthenticated: false,
      };
    },
  },
});

export const {
  setAccessToken,
  setUser,
  logout,
  resetAuth,
} = authSlice.actions;

export default authSlice.reducer;
