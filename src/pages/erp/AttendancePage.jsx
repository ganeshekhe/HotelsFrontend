
import { useEffect, useState } from "react";
import api from "../../services/axios";
import DashboardLayout from "../../layouts/DashboardLayout";

export default function AttendancePage() {
  const [workers, setWorkers] = useState([]);
  const [date, setDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [loadingId, setLoadingId] = useState(null);
  const [marked, setMarked] = useState({});

  /* =========================
     LOAD WORKERS
  ========================= */
  const loadWorkers = async () => {
    try {
      const res = await api.get("/workers");
      setWorkers(res.data || []);
    } catch (err) {
      alert("Failed to load workers");
    }
  };

  /* =========================
     LOAD EXISTING ATTENDANCE
  ========================= */
  const loadAttendance = async () => {
    try {
      const res = await api.get(`/attendance?date=${date}`);
      const map = {};
      res.data.forEach((a) => {
        map[a.worker._id] = a.status;
      });
      setMarked(map);
    } catch (err) {
      console.error("Attendance load error", err);
    }
  };

  useEffect(() => {
    loadWorkers();
  }, []);

  useEffect(() => {
    loadAttendance();
  }, [date]);

  /* =========================
     MARK ATTENDANCE (ONE TIME)
  ========================= */
  const markAttendance = async (workerId, status) => {
    if (marked[workerId]) return;

    try {
      setLoadingId(workerId);

      await api.post("/attendance/mark", {
        workerId,
        date,
        status, // PRESENT | HALF_DAY | ABSENT
      });

      setMarked((prev) => ({
        ...prev,
        [workerId]: status,
      }));
    } catch (err) {
      alert(
        err.response?.data?.message ||
          "Failed to mark attendance"
      );
    } finally {
      setLoadingId(null);
    }
  };

  /* =========================
     STATUS BADGE
  ========================= */
  const renderStatus = (status) => {
    if (!status) return "-";
    if (status === "PRESENT")
      return (
        <span className="px-2 py-1 rounded text-xs bg-green-100 text-green-700 font-semibold">
          PRESENT
        </span>
      );
    if (status === "HALF_DAY")
      return (
        <span className="px-2 py-1 rounded text-xs bg-yellow-100 text-yellow-700 font-semibold">
          HALF DAY
        </span>
      );
    return (
      <span className="px-2 py-1 rounded text-xs bg-red-100 text-red-700 font-semibold">
        ABSENT
      </span>
    );
  };

  return (
    <DashboardLayout>
      <div className="p-6">
        {/* HEADER */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6 gap-3">
          <div>
            <h1 className="text-2xl font-bold">
              Attendance Management
            </h1>
            <p className="text-sm text-slate-500">
              Attendance is counted once per day and locked for payroll
            </p>
          </div>

          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="border px-3 py-2 rounded"
          />
        </div>

        {/* TABLE */}
        <div className="overflow-x-auto bg-white rounded-xl shadow border">
          <table className="w-full border-collapse text-sm">
            <thead className="bg-slate-100">
              <tr>
                <th className="border px-4 py-3 text-left">
                  Worker
                </th>
                <th className="border px-4 py-3">
                  Role
                </th>
                <th className="border px-4 py-3 text-center">
                  Status
                </th>
                <th className="border px-4 py-3 text-center">
                  Mark Attendance
                </th>
              </tr>
            </thead>

            <tbody>
              {workers.map((w) => {
                const alreadyMarked = !!marked[w._id];

                return (
                  <tr
                    key={w._id}
                    className="hover:bg-slate-50"
                  >
                    <td className="border px-4 py-3 font-medium">
                      {w.name}
                    </td>

                    <td className="border px-4 py-3 text-center">
                      {w.role}
                    </td>

                    <td className="border px-4 py-3 text-center">
                      {renderStatus(marked[w._id])}
                    </td>

                    <td className="border px-4 py-3 text-center">
                      <div className="flex justify-center gap-2">
                        <button
                          disabled={
                            alreadyMarked ||
                            loadingId === w._id
                          }
                          onClick={() =>
                            markAttendance(
                              w._id,
                              "PRESENT"
                            )
                          }
                          className="px-3 py-1 rounded bg-green-600 text-white text-xs disabled:opacity-50"
                        >
                          Present
                        </button>

                        <button
                          disabled={
                            alreadyMarked ||
                            loadingId === w._id
                          }
                          onClick={() =>
                            markAttendance(
                              w._id,
                              "HALF_DAY"
                            )
                          }
                          className="px-3 py-1 rounded bg-yellow-500 text-white text-xs disabled:opacity-50"
                        >
                          Half
                        </button>

                        <button
                          disabled={
                            alreadyMarked ||
                            loadingId === w._id
                          }
                          onClick={() =>
                            markAttendance(
                              w._id,
                              "ABSENT"
                            )
                          }
                          className="px-3 py-1 rounded bg-red-600 text-white text-xs disabled:opacity-50"
                        >
                          Absent
                        </button>
                      </div>

                      {alreadyMarked && (
                        <p className="text-xs text-slate-400 mt-1">
                          Locked for payroll
                        </p>
                      )}
                    </td>
                  </tr>
                );
              })}

              {workers.length === 0 && (
                <tr>
                  <td
                    colSpan="4"
                    className="text-center py-6 text-slate-400"
                  >
                    No workers found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* INFO */}
        <div className="mt-4 text-xs text-slate-500">
          👉 Present = 1 day &nbsp;|&nbsp; Half Day = 0.5 day &nbsp;|&nbsp;
          Attendance once marked cannot be changed (ERP rule)
        </div>
      </div>
    </DashboardLayout>
  );
}
