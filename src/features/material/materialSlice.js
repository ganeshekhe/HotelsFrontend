

import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../services/axios";

/* =========================
   FETCH MATERIALS
========================= */
export const fetchMaterials = createAsyncThunk(
  "material/fetchAll",
  async (_, thunkAPI) => {
    try {
      const res = await api.get("/materials");
      return res.data;
    } catch (err) {
      return thunkAPI.rejectWithValue(
        err.response?.data?.message || "Failed to fetch materials"
      );
    }
  }
);

/* =========================
   CREATE MATERIAL
========================= */
export const createMaterial = createAsyncThunk(
  "material/create",
  async (data, thunkAPI) => {
    try {
      await api.post("/materials", data);
      // 🔥 ALWAYS refetch after create
      return thunkAPI.dispatch(fetchMaterials());
    } catch (err) {
      return thunkAPI.rejectWithValue(
        err.response?.data?.message || "Failed to create material"
      );
    }
  }
);

/* =========================
   UPDATE MATERIAL
========================= */
export const updateMaterial = createAsyncThunk(
  "material/update",
  async ({ id, updateData }, thunkAPI) => {
    try {
      await api.put(`/materials/${id}`, updateData);
      // 🔥 ALWAYS refetch after update
      return thunkAPI.dispatch(fetchMaterials());
    } catch (err) {
      return thunkAPI.rejectWithValue(
        err.response?.data?.message || "Failed to update material"
      );
    }
  }
);

/* =========================
   DELETE MATERIAL
========================= */
export const deleteMaterial = createAsyncThunk(
  "material/delete",
  async (id, thunkAPI) => {
    try {
      await api.delete(`/materials/${id}`);
      // 🔥 ALWAYS refetch after delete
      return thunkAPI.dispatch(fetchMaterials());
    } catch (err) {
      return thunkAPI.rejectWithValue(
        err.response?.data?.message || "Failed to delete material"
      );
    }
  }
);

/* =========================
   SLICE
========================= */
const materialSlice = createSlice({
  name: "material",
  initialState: {
    materials: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder

      .addCase(fetchMaterials.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchMaterials.fulfilled, (state, action) => {
        state.loading = false;
        state.materials = action.payload;
      })
      .addCase(fetchMaterials.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export default materialSlice.reducer;
