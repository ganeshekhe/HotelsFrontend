import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchMaterials } from "../features/material/materialSlice";
import { fetchPurchases, createPurchase } from "../features/purchase/purchaseSlice";
import DashboardLayout from "../layouts/DashboardLayout";

export default function PurchasePage() {
  const dispatch = useDispatch();
  const { materials } = useSelector((s) => s.material);
  const { purchases, loading } = useSelector((s) => s.purchase);

  const [supplier, setSupplier] = useState("");
  const [items, setItems] = useState([]); // { material: id, quantity: 0, price: 0 }

  useEffect(() => {
    dispatch(fetchMaterials());
    dispatch(fetchPurchases());
  }, [dispatch]);

  const handleAddItem = (materialId) => {
    if (!materialId) return;
    setItems([...items, { material: materialId, quantity: 0, price: 0 }]);
  };

  const handleChange = (index, field, value) => {
    const updated = [...items];
    updated[index][field] = Number(value);
    setItems(updated);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!supplier || !items.length) return;
    dispatch(createPurchase({ supplier, items }));
    setSupplier(""); setItems([]);
  };

  return (
    <DashboardLayout>
      <h1 className="text-2xl font-bold mb-4">Purchase Entry</h1>

      <form onSubmit={handleSubmit} className="mb-6 grid grid-cols-6 gap-2">
        <input placeholder="Supplier Name" className="border p-2 rounded col-span-2" value={supplier} onChange={e=>setSupplier(e.target.value)} />

        <select className="border p-2 rounded" onChange={e=>handleAddItem(e.target.value)}>
          <option value="">Add Material</option>
          {materials.map(m => <option key={m._id} value={m._id}>{m.name} ({m.unit})</option>)}
        </select>

        <button type="submit" className="bg-blue-600 text-white px-4 rounded col-span-1">Add Purchase</button>
      </form>

      {items.map((i, idx) => (
        <div key={idx} className="flex gap-2 mb-2">
          <span className="w-32">{materials.find(m=>m._id===i.material)?.name}</span>
          <input type="number" placeholder="Qty" className="border p-1 rounded w-20" value={i.quantity} onChange={e=>handleChange(idx,"quantity",e.target.value)} />
          <input type="number" placeholder="Price" className="border p-1 rounded w-24" value={i.price} onChange={e=>handleChange(idx,"price",e.target.value)} />
        </div>
      ))}

      <h2 className="text-xl font-semibold mt-6 mb-2">Purchase History</h2>
      <table className="min-w-full border">
        <thead className="bg-gray-100">
          <tr>
            <th className="p-2 border">Supplier</th>
            <th className="p-2 border">Material</th>
            <th className="p-2 border">Quantity</th>
            <th className="p-2 border">Price</th>
            <th className="p-2 border">Date</th>
          </tr>
        </thead>
        <tbody>
          {purchases.map(p => p.items.map(item => (
            <tr key={p._id + item.material._id}>
              <td className="p-2 border">{p.supplier}</td>
              <td className="p-2 border">{item.material.name}</td>
              <td className="p-2 border">{item.quantity}</td>
              <td className="p-2 border">₹{item.price}</td>
              <td className="p-2 border">{new Date(p.createdAt).toLocaleDateString()}</td>
            </tr>
          )))}
        </tbody>
      </table>
    </DashboardLayout>
  );
}
