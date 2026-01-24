
// import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
// import api from "../../services/axios";

// /* =========================
//    FETCH BILLS
// ========================= */
// export const fetchBills = createAsyncThunk(
//   "bill/fetch",
//   async (_, { rejectWithValue }) => {
//     try {
//       const res = await api.get("/bills");
//       return res.data;
//     } catch (err) {
//       return rejectWithValue(
//         err.response?.data || { message: "Fetch bills failed" }
//       );
//     }
//   }
// );

// /* =========================
//    CREATE BILL
// ========================= */
// export const createBill = createAsyncThunk(
//   "bill/create",
//   async (payload, { rejectWithValue }) => {
//     try {
//       const res = await api.post("/bills", payload);
//       return res.data;
//     } catch (err) {
//       return rejectWithValue(
//         err.response?.data || { message: "Create bill failed" }
//       );
//     }
//   }
// );

// /* =========================
//    SLICE
// ========================= */
// const billSlice = createSlice({
//   name: "bill",
//   initialState: {
//     bills: [],
//     loading: false,
//     error: null,
//   },
//   reducers: {},
//   extraReducers: (builder) => {
//     builder

//       /* ---------- FETCH ---------- */
//       .addCase(fetchBills.pending, (state) => {
//         state.loading = true;
//         state.error = null;
//       })
//       .addCase(fetchBills.fulfilled, (state, action) => {
//         state.loading = false;
//         state.bills = action.payload;
//       })
//       .addCase(fetchBills.rejected, (state, action) => {
//         state.loading = false;
//         state.error = action.payload;
//       })

//       /* ---------- CREATE ---------- */
//       .addCase(createBill.pending, (state) => {
//         state.loading = true;
//         state.error = null;
//       })
//       .addCase(createBill.fulfilled, (state, action) => {
//         state.loading = false;

//         // 🔐 DUPLICATE SAFE INSERT
//         const exists = state.bills.find(
//           (b) => b._id === action.payload._id
//         );

//         if (!exists) {
//           state.bills.unshift(action.payload);
//         }
//       })
//       .addCase(createBill.rejected, (state, action) => {
//         state.loading = false;
//         state.error = action.payload;
//       });
//   },
// });

// export default billSlice.reducer;
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../services/axios";

/* =========================
   FETCH BILLS
========================= */
export const fetchBills = createAsyncThunk(
  "bill/fetch",
  async (_, { rejectWithValue }) => {
    try {
      const res = await api.get("/bills");
      return res.data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data || { message: "Fetch bills failed" }
      );
    }
  }
);

/* =========================
   CREATE BILL
========================= */
export const createBill = createAsyncThunk(
  "bill/create",
  async (payload, { rejectWithValue }) => {
    try {
      const res = await api.post("/bills", payload);
      return res.data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data || { message: "Create bill failed" }
      );
    }
  }
);

/* =========================
   SLICE
========================= */
const billSlice = createSlice({
  name: "bill",
  initialState: {
    bills: [],
    loading: false,
    error: null,
  },
  reducers: {
    /* ---------- CLEAR ERROR ---------- */
    clearBillError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder

      /* ---------- FETCH ---------- */
      .addCase(fetchBills.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchBills.fulfilled, (state, action) => {
        state.loading = false;

        // latest bills first (ERP style)
        state.bills = action.payload.sort(
          (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
        );
      })
      .addCase(fetchBills.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      /* ---------- CREATE ---------- */
      .addCase(createBill.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createBill.fulfilled, (state, action) => {
        state.loading = false;

        // 🔐 DUPLICATE SAFE INSERT
        const exists = state.bills.find(
          (b) => b._id === action.payload._id
        );

        if (!exists) {
          state.bills.unshift(action.payload);
        }
      })
      .addCase(createBill.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

/* =========================
   EXPORTS
========================= */
export const { clearBillError } = billSlice.actions;
export default billSlice.reducer;
