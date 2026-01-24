
// import { useEffect, useState, useMemo } from "react";
// import { useDispatch, useSelector } from "react-redux";
// import { fetchOrders } from "../features/order/orderSlice";
// import { createBill, fetchBills } from "../features/bill/billSlice";
// import DashboardLayout from "../layouts/DashboardLayout";
// import api from "../services/axios";

// export default function BillingPage() {
//   const dispatch = useDispatch();

//   const { orders = [] } = useSelector((s) => s.order);
//   const { bills = [] } = useSelector((s) => s.bill);

//   const [selectedOrder, setSelectedOrder] = useState("");
//   const [paymentMode, setPaymentMode] = useState("CASH");
//   const [paidAmount, setPaidAmount] = useState("");
//   const [discount, setDiscount] = useState("");
//   const [loading, setLoading] = useState(false);

//   // 🔰 TENANT BRANDING
//   const [tenant, setTenant] = useState({
//     name: "",
//     address: "",
//     gstNumber: "",
//     footerNote: "",
//     logo: "",
//   });

//   useEffect(() => {
//     dispatch(fetchOrders());
//     dispatch(fetchBills());
//     fetchTenantProfile();
//   }, [dispatch]);

//   /* =========================
//      FETCH TENANT PROFILE
//   ========================= */
//   const fetchTenantProfile = async () => {
//     try {
//       const res = await api.get("/tenants/profile");
//       setTenant({
//         name: res.data.name || "",
//         address: res.data.address || "",
//         gstNumber: res.data.gstNumber || "",
//         footerNote: res.data.footerNote || "",
//         logo: res.data.logo || "",
//       });
//     } catch (err) {
//       console.error("Fetch tenant profile failed", err);
//     }
//   };

//   /* =========================
//      SELECTED ORDER DETAILS
//   ========================= */
//   const orderDetails = useMemo(() => {
//     return orders.find((o) => o._id === selectedOrder);
//   }, [orders, selectedOrder]);

//   const grandTotal = useMemo(() => {
//     if (!orderDetails) return 0;
//     const gst = orderDetails.totalAmount * 0.05;
//     return Number(
//       (orderDetails.totalAmount + gst - (Number(discount) || 0)).toFixed(2)
//     );
//   }, [orderDetails, discount]);

//   /* =========================
//      CREATE BILL
//   ========================= */
//   const handleSubmit = async (e) => {
//     e.preventDefault();

//     if (!selectedOrder || !paidAmount) {
//       alert("Select order & paid amount");
//       return;
//     }

//     if (Number(paidAmount) < grandTotal) {
//       alert("Paid amount cannot be less than grand total");
//       return;
//     }

//     setLoading(true);

//     await dispatch(
//       createBill({
//         orderId: selectedOrder,
//         paidAmount: Number(paidAmount),
//         paymentMode,
//         discount: Number(discount) || 0,
//       })
//     );

//     // 🔄 REFRESH DATA
//     dispatch(fetchOrders());
//     dispatch(fetchBills());

//     setSelectedOrder("");
//     setPaidAmount("");
//     setDiscount("");
//     setPaymentMode("CASH");
//     setLoading(false);
//   };

//   /* =========================
//      THERMAL PRINT
//   ========================= */
//   const handlePrint = (bill, size = "58") => {
//     const width = size === "80" ? "300px" : "220px";
//     const win = window.open("", "", "width=400,height=650");

//     win.document.write(`
//       <html>
//         <head>
//           <title>Thermal Bill</title>
//           <style>
//             body {
//               width: ${width};
//               font-family: monospace;
//               font-size: 12px;
//               margin: 0;
//               padding: 8px;
//             }
//             .center { text-align: center; }
//             .right { text-align: right; }
//             .bold { font-weight: bold; }
//             hr { border-top: 1px dashed #000; margin: 6px 0; }
//             table { width: 100%; }
//             td { padding: 2px 0; }
//             img { max-width: 120px; margin-bottom: 6px; }
//           </style>
//         </head>
//         <body>
//           ${
//             tenant.logo
//               ? `<div class="center"><img src="http://localhost:5000/api/files/${tenant.logo}" /></div>`
//               : ""
//           }
//           <div class="center bold">${tenant.name || "Restaurant"}</div>
//           <div class="center">${tenant.address || ""}</div>
//           <div class="center">${tenant.gstNumber ? "GST: " + tenant.gstNumber : ""}</div>

//           <hr/>

//           <div>Bill No: ${bill._id.slice(-6)}</div>
//           <div>Date: ${new Date(bill.createdAt).toLocaleString()}</div>
//           <div>Table: ${bill.table?.name || "-"}</div>

//           <hr/>

//           ${bill.items
//             .map(
//               (i) => `
//             <div>${i.name} x${i.quantity} ₹${i.total.toFixed(2)}</div>
//           `
//             )
//             .join("")}

//           <hr/>

//           <div>Total: ₹${bill.totalAmount.toFixed(2)}</div>
//           <div>GST: ₹${bill.gstAmount.toFixed(2)}</div>
//           <div>Discount: ₹${bill.discount.toFixed(2)}</div>
//           <div class="bold">Grand Total: ₹${bill.grandTotal.toFixed(2)}</div>
//           <div>Paid: ₹${bill.paidAmount.toFixed(2)}</div>
//           <div>Payment: ${bill.paymentMode}</div>

//           <hr/>
//           <div class="center">${tenant.footerNote || "🙏 Thank You! 🙏"}</div>
//         </body>
//       </html>
//     `);

//     win.document.close();
//     win.print();
//     win.close();
//   };

//   return (
//     <DashboardLayout>
//       <h1 className="text-2xl font-bold mb-6">Billing & Payments</h1>

//       {/* BILL FORM */}
//       <div className="mb-8 bg-white border rounded-xl p-6 shadow">
//         <h2 className="font-semibold mb-4">Generate Bill</h2>

//         <form
//           onSubmit={handleSubmit}
//           className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-3xl"
//         >
//           <select
//             value={selectedOrder}
//             onChange={(e) => setSelectedOrder(e.target.value)}
//             className="border rounded px-3 py-2"
//           >
//             <option value="">Select Ready Order</option>
//             {orders
//               .filter(
//                 (o) => o.status === "READY" && o.paymentStatus === "UNPAID"
//               )
//               .map((o) => (
//                 <option key={o._id} value={o._id}>
//                   Table {o.table?.name} – ₹{o.totalAmount}
//                 </option>
//               ))}
//           </select>

//           <input
//             type="number"
//             placeholder="Paid Amount"
//             value={paidAmount}
//             onChange={(e) => setPaidAmount(e.target.value)}
//             className="border rounded px-3 py-2"
//           />

//           <input
//             type="number"
//             placeholder="Discount"
//             value={discount}
//             onChange={(e) => setDiscount(e.target.value)}
//             className="border rounded px-3 py-2"
//           />

//           <select
//             value={paymentMode}
//             onChange={(e) => setPaymentMode(e.target.value)}
//             className="border rounded px-3 py-2"
//           >
//             <option value="CASH">Cash</option>
//             <option value="CARD">Card</option>
//             <option value="UPI">UPI</option>
//           </select>

//           {orderDetails && (
//             <div className="md:col-span-2 text-sm text-slate-600">
//               Grand Total: <b>₹{grandTotal}</b>
//             </div>
//           )}

//           <div className="md:col-span-2 flex justify-end">
//             <button
//               disabled={loading}
//               className="bg-indigo-600 text-white px-6 py-2 rounded disabled:opacity-50"
//             >
//               {loading ? "Processing..." : "Generate Bill"}
//             </button>
//           </div>
//         </form>
//       </div>

//       {/* BILL LIST */}
//       <div className="bg-white border rounded-xl shadow overflow-x-auto">
//         <table className="min-w-full text-sm">
//           <thead className="bg-slate-100">
//             <tr>
//               <th className="p-3">Bill</th>
//               <th className="p-3">Table</th>
//               <th className="p-3">Total</th>
//               <th className="p-3">Paid</th>
//               <th className="p-3">Mode</th>
//               <th className="p-3">Print</th>
//             </tr>
//           </thead>
//           <tbody>
//             {bills.map((b) => (
//               <tr key={b._id} className="border-t">
//                 <td className="p-3 font-mono">#{b._id.slice(-6)}</td>
//                 <td className="p-3">{b.table?.name}</td>
//                 <td className="p-3">₹{b.grandTotal}</td>
//                 <td className="p-3">₹{b.paidAmount}</td>
//                 <td className="p-3">{b.paymentMode}</td>
//                 <td className="p-3 space-x-2">
//                   <button
//                     onClick={() => handlePrint(b, "58")}
//                     className="text-indigo-600"
//                   >
//                     🖨️ 58mm
//                   </button>
//                   <button
//                     onClick={() => handlePrint(b, "80")}
//                     className="text-green-600"
//                   >
//                     🖨️ 80mm
//                   </button>
//                 </td>
//               </tr>
//             ))}

//             {bills.length === 0 && (
//               <tr>
//                 <td colSpan="6" className="text-center p-6 text-slate-400">
//                   No bills generated
//                 </td>
//               </tr>
//             )}
//           </tbody>
//         </table>
//       </div>
//     </DashboardLayout>
//   );
// }
import { useEffect, useState, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchOrders } from "../features/order/orderSlice";
import { createBill, fetchBills } from "../features/bill/billSlice";
import DashboardLayout from "../layouts/DashboardLayout";
import api from "../services/axios";

export default function BillingPage() {
  const dispatch = useDispatch();

  const { orders = [] } = useSelector((s) => s.order);
  const { bills = [] } = useSelector((s) => s.bill);

  const [selectedOrder, setSelectedOrder] = useState("");
  const [paymentMode, setPaymentMode] = useState("CASH");
  const [paidAmount, setPaidAmount] = useState("");
  const [discount, setDiscount] = useState("");
  const [loading, setLoading] = useState(false);

  // 🔰 TENANT BRANDING
  const [tenant, setTenant] = useState({
    name: "",
    address: "",
    gstNumber: "",
    footerNote: "",
    logo: "",
  });

  useEffect(() => {
    dispatch(fetchOrders());
    dispatch(fetchBills());
    fetchTenantProfile();
  }, [dispatch]);

  /* =========================
     FETCH TENANT PROFILE
  ========================= */
  const fetchTenantProfile = async () => {
    try {
      const res = await api.get("/tenants/profile");
      setTenant({
        name: res.data.name || "",
        address: res.data.address || "",
        gstNumber: res.data.gstNumber || "",
        footerNote: res.data.footerNote || "",
        logo: res.data.logo || "",
      });
    } catch (err) {
      console.error("Fetch tenant profile failed", err);
    }
  };

  /* =========================
     SELECTED ORDER DETAILS
  ========================= */
  const orderDetails = useMemo(() => {
    return orders.find((o) => o._id === selectedOrder);
  }, [orders, selectedOrder]);

  const grandTotal = useMemo(() => {
    if (!orderDetails) return 0;
    const gst = orderDetails.totalAmount * 0.05;
    return Number(
      (orderDetails.totalAmount + gst - (Number(discount) || 0)).toFixed(2)
    );
  }, [orderDetails, discount]);

  /* =========================
     CREATE BILL
  ========================= */
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!selectedOrder || !paidAmount) {
      alert("Select order & paid amount");
      return;
    }

    if (Number(paidAmount) < grandTotal) {
      alert("Paid amount cannot be less than grand total");
      return;
    }

    setLoading(true);

    await dispatch(
      createBill({
        orderId: selectedOrder,
        paidAmount: Number(paidAmount),
        paymentMode,
        discount: Number(discount) || 0,
      })
    );

    // 🔄 REFRESH DATA
    dispatch(fetchOrders());
    dispatch(fetchBills());

    setSelectedOrder("");
    setPaidAmount("");
    setDiscount("");
    setPaymentMode("CASH");
    setLoading(false);
  };

  /* =========================
     THERMAL PRINT
  ========================= */
  const handlePrint = (bill, size = "58") => {
    const width = size === "80" ? "300px" : "220px";
    const win = window.open("", "", "width=400,height=650");

    win.document.write(`
      <html>
        <head>
          <title>Thermal Bill</title>
          <style>
            body {
              width: ${width};
              font-family: monospace;
              font-size: 12px;
              margin: 0;
              padding: 8px;
            }
            .center { text-align: center; }
            .right { text-align: right; }
            .bold { font-weight: bold; }
            hr { border-top: 1px dashed #000; margin: 6px 0; }
            table { width: 100%; }
            td { padding: 2px 0; }
            img { max-width: 120px; margin-bottom: 6px; }
          </style>
        </head>
        <body>
          ${
            tenant.logo
              ? `<div class="center"><img src="http://localhost:5000/api/files/${tenant.logo}" /></div>`
              : ""
          }
          <div class="center bold">${tenant.name || "Restaurant"}</div>
          <div class="center">${tenant.address || ""}</div>
          <div class="center">${tenant.gstNumber ? "GST: " + tenant.gstNumber : ""}</div>

          <hr/>

          <div>Bill No: ${bill.invoiceNumber}</div>
          <div>Date: ${new Date(bill.createdAt).toLocaleString()}</div>
          <div>Table: ${bill.table?.name || "-"}</div>

          <hr/>

          ${bill.items
            .map(
              (i) => `
            <div>${i.name} x${i.quantity} ₹${i.total.toFixed(2)}</div>
          `
            )
            .join("")}

          <hr/>

          <div>Total: ₹${bill.totalAmount.toFixed(2)}</div>
          <div>GST: ₹${bill.gstAmount.toFixed(2)}</div>
          <div>Discount: ₹${bill.discount.toFixed(2)}</div>
          <div class="bold">Grand Total: ₹${bill.grandTotal.toFixed(2)}</div>
          <div>Paid: ₹${bill.paidAmount.toFixed(2)}</div>
          <div>Payment: ${bill.paymentMode}</div>

          <hr/>
          <div class="center">${tenant.footerNote || "🙏 Thank You! 🙏"}</div>
        </body>
      </html>
    `);

    win.document.close();
    win.print();
    win.close();
  };

  return (
    <DashboardLayout>
      <h1 className="text-2xl font-bold mb-6">Billing & Payments</h1>

      {/* BILL FORM */}
      <div className="mb-8 bg-white border rounded-xl p-6 shadow">
        <h2 className="font-semibold mb-4">Generate Bill</h2>

        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-3xl"
        >
          <select
            value={selectedOrder}
            onChange={(e) => setSelectedOrder(e.target.value)}
            className="border rounded px-3 py-2"
          >
            <option value="">Select Ready Order</option>
            {orders
              .filter(
                (o) => o.status === "READY" && o.paymentStatus === "UNPAID"
              )
              .map((o) => (
                <option key={o._id} value={o._id}>
                  Table {o.table?.name} – ₹{o.totalAmount}
                </option>
              ))}
          </select>

          <input
            type="number"
            placeholder="Paid Amount"
            value={paidAmount}
            onChange={(e) => setPaidAmount(e.target.value)}
            className="border rounded px-3 py-2"
          />

          <input
            type="number"
            placeholder="Discount"
            value={discount}
            onChange={(e) => setDiscount(e.target.value)}
            className="border rounded px-3 py-2"
          />

          <select
            value={paymentMode}
            onChange={(e) => setPaymentMode(e.target.value)}
            className="border rounded px-3 py-2"
          >
            <option value="CASH">Cash</option>
            <option value="CARD">Card</option>
            <option value="UPI">UPI</option>
          </select>

          {orderDetails && (
            <div className="md:col-span-2 text-sm text-slate-600">
              Grand Total: <b>₹{grandTotal}</b>
            </div>
          )}

          <div className="md:col-span-2 flex justify-end">
            <button
              disabled={loading}
              className="bg-indigo-600 text-white px-6 py-2 rounded disabled:opacity-50"
            >
              {loading ? "Processing..." : "Generate Bill"}
            </button>
          </div>
        </form>
      </div>

      {/* BILL LIST */}
      <div className="bg-white border rounded-xl shadow overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-100">
            <tr>
              <th className="p-3">Bill No</th>
              <th className="p-3">Table</th>
              <th className="p-3">Total</th>
              <th className="p-3">Paid</th>
              <th className="p-3">Mode</th>
              <th className="p-3">Print</th>
            </tr>
          </thead>
          <tbody>
            {bills.map((b) => (
              <tr key={b._id} className="border-t">
                <td className="p-3 font-mono">{b.invoiceNumber}</td>
                <td className="p-3">{b.table?.name}</td>
                <td className="p-3">₹{b.grandTotal}</td>
                <td className="p-3">₹{b.paidAmount}</td>
                <td className="p-3">{b.paymentMode}</td>
                <td className="p-3 space-x-2">
                  <button
                    onClick={() => handlePrint(b, "58")}
                    className="text-indigo-600"
                  >
                    🖨️ 58mm
                  </button>
                  <button
                    onClick={() => handlePrint(b, "80")}
                    className="text-green-600"
                  >
                    🖨️ 80mm
                  </button>
                </td>
              </tr>
            ))}

            {bills.length === 0 && (
              <tr>
                <td colSpan="6" className="text-center p-6 text-slate-400">
                  No bills generated
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </DashboardLayout>
  );
}
