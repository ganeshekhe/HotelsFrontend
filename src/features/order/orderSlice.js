
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../services/axios";

/* =========================
   ASYNC THUNKS
========================= */

/* FETCH ORDERS */
export const fetchOrders = createAsyncThunk(
  "order/fetch",
  async () => {
    const res = await api.get("/orders");
    return res.data;
  }
);

/* CREATE ORDER */
export const createOrder = createAsyncThunk(
  "order/create",
  async (payload) => {
    const res = await api.post("/orders", payload);
    return res.data;
  }
);

/* ADD ITEMS */
export const addItemToOrder = createAsyncThunk(
  "order/addItem",
  async ({ orderId, items }) => {
    const res = await api.post(`/orders/${orderId}/items`, {
      items,
    });
    return res.data;
  }
);

/* UPDATE STATUS */
export const updateOrderStatus = createAsyncThunk(
  "order/updateStatus",
  async ({ id, status }) => {
    const res = await api.put(`/orders/${id}/status`, { status });
    return res.data;
  }
);

/* REMOVE ITEM */
export const removeOrderItem = createAsyncThunk(
  "order/removeItem",
  async ({ orderId, itemId }) => {
    const res = await api.delete(
      `/orders/${orderId}/item/${itemId}`
    );
    return res.data;
  }
);

/* DELETE ORDER */
export const deleteOrder = createAsyncThunk(
  "order/delete",
  async (orderId) => {
    await api.delete(`/orders/${orderId}`);
    return orderId;
  }
);

/* =========================
   SLICE
========================= */
const orderSlice = createSlice({
  name: "order",
  initialState: {
    orders: [],
    loading: false,
  },

  /* 🔥 REALTIME SAFE REDUCERS */
  reducers: {
    upsertOrder: (state, action) => {
      const idx = state.orders.findIndex(
        (o) => o._id === action.payload._id
      );

      if (idx >= 0) {
        state.orders[idx] = action.payload;
      } else {
        state.orders.unshift(action.payload);
      }
    },

    clearOrders: (state) => {
      state.orders = [];
    },
  },

  extraReducers: (builder) => {
    builder

      /* FETCH */
      .addCase(fetchOrders.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchOrders.fulfilled, (state, action) => {
        state.loading = false;
        state.orders = action.payload;
      })
      .addCase(fetchOrders.rejected, (state) => {
        state.loading = false;
      })

      /* CREATE */
      .addCase(createOrder.fulfilled, (state, action) => {
        const idx = state.orders.findIndex(
          (o) => o._id === action.payload._id
        );
        if (idx >= 0) state.orders[idx] = action.payload;
        else state.orders.unshift(action.payload);
      })

      /* ADD ITEM */
      .addCase(addItemToOrder.fulfilled, (state, action) => {
        const idx = state.orders.findIndex(
          (o) => o._id === action.payload._id
        );
        if (idx >= 0) state.orders[idx] = action.payload;
      })

      /* UPDATE STATUS */
      .addCase(updateOrderStatus.fulfilled, (state, action) => {
        const idx = state.orders.findIndex(
          (o) => o._id === action.payload._id
        );
        if (idx >= 0) state.orders[idx] = action.payload;
      })

      /* REMOVE ITEM */
      .addCase(removeOrderItem.fulfilled, (state, action) => {
        const idx = state.orders.findIndex(
          (o) => o._id === action.payload._id
        );
        if (idx >= 0) state.orders[idx] = action.payload;
      })

      /* DELETE */
      .addCase(deleteOrder.fulfilled, (state, action) => {
        state.orders = state.orders.filter(
          (o) => o._id !== action.payload
        );
      });
  },
});

export const { upsertOrder, clearOrders } = orderSlice.actions;
export default orderSlice.reducer;
