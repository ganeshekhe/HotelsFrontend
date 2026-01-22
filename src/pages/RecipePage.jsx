
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchRecipes,
  createRecipe,
} from "../features/recipe/recipeSlice";
import { fetchMenuItems } from "../features/menuItem/menuItemSlice";
import { fetchMaterials } from "../features/material/materialSlice";
import DashboardLayout from "../layouts/DashboardLayout";

export default function RecipePage() {
  const dispatch = useDispatch();
  const { recipes = [], loading } = useSelector((s) => s.recipe || {});
  const { items = [] } = useSelector((s) => s.menuItem || {});
  const { materials = [] } = useSelector((s) => s.material || {});

  const [menuItem, setMenuItem] = useState("");
  const [materialId, setMaterialId] = useState("");
  const [quantity, setQuantity] = useState("");
  const [selectedMaterials, setSelectedMaterials] = useState([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    dispatch(fetchRecipes());
    dispatch(fetchMenuItems());
    dispatch(fetchMaterials());
  }, [dispatch]);

  /* ================= ADD MATERIAL ================= */
  const handleAddMaterial = () => {
    if (!materialId || Number(quantity) <= 0) {
      alert("Select material & enter valid quantity");
      return;
    }

    const exists = selectedMaterials.find(
      (m) => m.material === materialId
    );
    if (exists) {
      alert("Material already added");
      return;
    }

    setSelectedMaterials((prev) => [
      ...prev,
      { material: materialId, quantity: Number(quantity) },
    ]);

    setMaterialId("");
    setQuantity("");
  };

  /* ================= REMOVE MATERIAL ================= */
  const removeMaterial = (id) => {
    setSelectedMaterials((prev) =>
      prev.filter((m) => m.material !== id)
    );
  };

  /* ================= SAVE RECIPE ================= */
  const handleSubmit = async () => {
    if (!menuItem) return alert("Select menu item");
    if (selectedMaterials.length === 0)
      return alert("Add at least one material");

    const alreadyMapped = recipes.find(
      (r) => r.menuItem?._id === menuItem
    );
    if (alreadyMapped) {
      return alert("Recipe already exists for this menu item");
    }

    try {
      setSaving(true);
      await dispatch(
        createRecipe({
          menuItem,
          materials: selectedMaterials,
        })
      ).unwrap();

      alert("✅ Recipe saved");
      setMenuItem("");
      setSelectedMaterials([]);
    } catch (err) {
      alert(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout>
      <h1 className="text-2xl font-bold mb-6">
        🍳 Recipe Mapping
      </h1>

      {/* FORM */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-6">
        <select
          value={menuItem}
          onChange={(e) => setMenuItem(e.target.value)}
          className="border rounded px-3 py-2"
        >
          <option value="">Select Menu Item</option>
          {items.map((i) => (
            <option key={i._id} value={i._id}>
              {i.name}
            </option>
          ))}
        </select>

        <select
          value={materialId}
          onChange={(e) => setMaterialId(e.target.value)}
          className="border rounded px-3 py-2"
        >
          <option value="">Select Material</option>
          {materials.map((m) => (
            <option key={m._id} value={m._id}>
              {m.name} ({m.unit})
            </option>
          ))}
        </select>

        <input
          type="number"
          placeholder="Qty"
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
          className="border rounded px-3 py-2"
        />

        <button
          onClick={handleAddMaterial}
          className="bg-gray-700 text-white rounded px-4"
        >
          ➕ Add
        </button>

        <button
          disabled={saving || !menuItem || selectedMaterials.length === 0}
          onClick={handleSubmit}
          className={`md:col-span-4 rounded py-2 ${
            saving
              ? "bg-gray-400"
              : "bg-blue-600 text-white"
          }`}
        >
          {saving ? "Saving..." : "💾 Save Recipe"}
        </button>
      </div>

      {/* SELECTED MATERIALS */}
      {selectedMaterials.length > 0 && (
        <div className="mb-6 bg-gray-50 p-4 rounded border">
          <h2 className="font-semibold mb-2">
            Selected Materials
          </h2>
          <ul className="space-y-1">
            {selectedMaterials.map((m) => {
              const mat = materials.find(
                (x) => x._id === m.material
              );
              return (
                <li
                  key={m.material}
                  className="flex justify-between"
                >
                  <span>
                    {mat?.name} – {m.quantity} {mat?.unit}
                  </span>
                  <button
                    onClick={() => removeMaterial(m.material)}
                    className="text-red-600 text-sm"
                  >
                    ❌
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {/* RECIPE LIST */}
      {loading ? (
        <p>Loading recipes...</p>
      ) : recipes.length === 0 ? (
        <p>No recipes defined</p>
      ) : (
        <table className="min-w-full border">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-2 border">Menu Item</th>
              <th className="p-2 border">Materials</th>
              <th className="p-2 border">Materials Count</th>
            </tr>
          </thead>
          <tbody>
            {recipes.map((r) => (
              <tr key={r._id}>
                <td className="p-2 border">
                  {r.menuItem?.name}
                </td>
                <td className="p-2 border">
                  {r.materials
                    ?.map(
                      (m) =>
                        `${m.material?.name} (${m.quantity})`
                    )
                    .join(", ")}
                </td>
                <td className="p-2 border text-center">
                  {r.materials?.length || 0}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </DashboardLayout>
  );
}
