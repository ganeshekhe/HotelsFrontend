import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

import api from "../../services/axios";
// 🟢 Fetch all purchases
export const fetchPurchases = createAsyncThunk("purchase/fetchAll", async (_, thunkAPI) => {
  try {
    const res = await api.get("/purchases");
    return res.data;
  } catch (err) {
    return thunkAPI.rejectWithValue(err.response?.data?.message || "Failed to fetch purchases");
  }
});

// 🟢 Create new purchase
export const createPurchase = createAsyncThunk("purchase/create", async (data, thunkAPI) => {
  try {
    const res = await api.post("/purchases", data);
    return res.data;
  } catch (err) {
    return thunkAPI.rejectWithValue(err.response?.data?.message || "Failed to create purchase");
  }
});

const purchaseSlice = createSlice({
  name: "purchase",
  initialState: {
    purchases: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      // Fetch
      .addCase(fetchPurchases.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchPurchases.fulfilled, (state, action) => {
        state.loading = false;
        state.purchases = action.payload;
      })
      .addCase(fetchPurchases.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Create
      .addCase(createPurchase.fulfilled, (state, action) => {
        state.purchases.unshift(action.payload);
      });
  },
});

export default purchaseSlice.reducer;
