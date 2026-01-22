
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../services/axios";

/* =========================
   FETCH ALL RECIPES
========================= */
export const fetchRecipes = createAsyncThunk(
  "recipe/fetchAll",
  async (_, thunkAPI) => {
    try {
      const res = await api.get("/recipes");
      return res.data;
    } catch (err) {
      return thunkAPI.rejectWithValue(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to fetch recipes"
      );
    }
  }
);

/* =========================
   CREATE NEW RECIPE
   (REFETCH AFTER CREATE)
========================= */
export const createRecipe = createAsyncThunk(
  "recipe/create",
  async (data, thunkAPI) => {
    try {
      await api.post("/recipes", data);

      // 🔥 ERP STANDARD: refetch full list
      return thunkAPI.dispatch(fetchRecipes());
    } catch (err) {
      return thunkAPI.rejectWithValue(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to create recipe"
      );
    }
  }
);

/* =========================
   UPDATE RECIPE
========================= */
export const updateRecipe = createAsyncThunk(
  "recipe/update",
  async ({ id, data }, thunkAPI) => {
    try {
      await api.put(`/recipes/${id}`, data);

      // 🔄 Keep list in sync
      return thunkAPI.dispatch(fetchRecipes());
    } catch (err) {
      return thunkAPI.rejectWithValue(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to update recipe"
      );
    }
  }
);

/* =========================
   DELETE RECIPE
========================= */
export const deleteRecipe = createAsyncThunk(
  "recipe/delete",
  async (id, thunkAPI) => {
    try {
      await api.delete(`/recipes/${id}`);

      // 🔄 Refresh list
      return thunkAPI.dispatch(fetchRecipes());
    } catch (err) {
      return thunkAPI.rejectWithValue(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to delete recipe"
      );
    }
  }
);

/* =========================
   SLICE
========================= */
const recipeSlice = createSlice({
  name: "recipe",
  initialState: {
    recipes: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder

      /* ---------- FETCH ---------- */
      .addCase(fetchRecipes.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchRecipes.fulfilled, (state, action) => {
        state.loading = false;
        state.recipes = action.payload;
      })
      .addCase(fetchRecipes.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      /* ---------- CREATE ---------- */
      .addCase(createRecipe.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createRecipe.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(createRecipe.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      /* ---------- UPDATE ---------- */
      .addCase(updateRecipe.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateRecipe.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(updateRecipe.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      /* ---------- DELETE ---------- */
      .addCase(deleteRecipe.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteRecipe.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(deleteRecipe.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export default recipeSlice.reducer;
