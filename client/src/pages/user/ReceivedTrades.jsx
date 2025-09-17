import React, { useEffect, useState } from "react";
import axios from "axios";

const TradesDashboard = () => {
  const [receivedTrades, setReceivedTrades] = useState([]);
  const [sentTrades, setSentTrades] = useState([]);
  const [loading, setLoading] = useState(true);

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // ฟังก์ชันดึง trade ทั้ง received และ sent
  const fetchTrades = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        console.warn("No token found in localStorage");
        setReceivedTrades([]);
        setSentTrades([]);
        setLoading(false);
        return;
      }

      const [receivedRes, sentRes] = await Promise.all([
        axios.get("http://localhost:5001/api/trade/received", {
          headers: { Authorization: `Bearer ${token}` },
        }),
        axios.get("http://localhost:5001/api/trade/sent", {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);

      setReceivedTrades(receivedRes.data?.trades ?? []);
      setSentTrades(sentRes.data?.trades ?? []);
    } catch (err) {
      console.error("❌ Error fetching trades:", err);
      setReceivedTrades([]);
      setSentTrades([]);
    } finally {
      setLoading(false);
    }
  };

  // ฟังก์ชันยืนยันหรือปฏิเสธ trade
  const confirmTrade = async (tradeId, accept) => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return alert("Token not found");

      await axios.post(
        "http://localhost:5001/api/trade/confirm",
        { tradeId, action: accept ? "accept" : "decline" },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      alert(`Trade ${accept ? "ยืนยันแล้ว" : "ปฏิเสธแล้ว"}`);
      fetchTrades();
    } catch (err) {
      console.error("❌ Error confirming trade:", err.response?.data || err);
      alert("เกิดข้อผิดพลาดในการยืนยัน/ปฏิเสธ");
    }
  };

  useEffect(() => {
    fetchTrades();
    const interval = setInterval(fetchTrades, 5000);
    return () => clearInterval(interval);
  }, []);

  if (loading) return <div>Loading trades...</div>;

  // 🎯 กรองประวัติออกมา (status !== requested)
  const receivedHistory = receivedTrades.filter((t) => t.status !== "requested");
  const sentHistory = sentTrades.filter((t) => t.status !== "requested");

  // รวมประวัติ + เรียงจากใหม่ไปเก่า
  const history = [...receivedHistory, ...sentHistory].sort(
    (a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)
  );

  // pagination
  const totalPages = Math.ceil(history.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedHistory = history.slice(startIndex, startIndex + itemsPerPage);

  return (
    <div className="p-4 max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">คำขอแลกของ</h1>

      {/* Received Trades */}
      <section className="mb-8">
        <h2 className="text-xl font-semibold mb-2">คำขอที่ได้รับ</h2>
        {receivedTrades.filter((t) => t.status === "requested").length === 0 ? (
          <p>ยังไม่มีคำขอที่ได้รับ</p>
        ) : (
          <ul className="space-y-4">
            {receivedTrades
              .filter((t) => t.status === "requested")
              .map((trade) => (
                <li key={trade.id} className="p-4 border rounded-lg shadow-sm">
                  <p><strong>ผู้ส่ง:</strong> {trade.requester?.name ?? "-"}</p>
                  <p><strong>สินค้า:</strong> {trade.listing?.title ?? "-"}</p>
                  <p>
                    <strong>วันที่นัด:</strong>{" "}
                    {trade.appointment
                      ? new Date(trade.appointment).toLocaleString()
                      : "-"}
                  </p>
                  <p><strong>สถานที่:</strong> {trade.location ?? "-"}</p>

                  <div className="mt-2 flex gap-2">
                    <button
                      onClick={() => confirmTrade(trade.id, true)}
                      className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600"
                    >
                      ยืนยัน
                    </button>
                    <button
                      onClick={() => confirmTrade(trade.id, false)}
                      className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
                    >
                      ปฏิเสธ
                    </button>
                  </div>
                </li>
              ))}
          </ul>
        )}
      </section>

      {/* Sent Trades */}
      <section className="mb-8">
        <h2 className="text-xl font-semibold mb-2">คำขอที่ส่ง</h2>
        {sentTrades.filter((t) => t.status === "requested").length === 0 ? (
          <p>ยังไม่มีคำขอที่ส่ง</p>
        ) : (
          <ul className="space-y-4">
            {sentTrades
              .filter((t) => t.status === "requested")
              .map((trade) => (
                <li key={trade.id} className="p-4 border rounded-lg shadow-sm">
                  <p><strong>ผู้รับ:</strong> {trade.responder?.name ?? "-"}</p>
                  <p><strong>สินค้า:</strong> {trade.listing?.title ?? "-"}</p>
                  <p>
                    <strong>วันที่นัด:</strong>{" "}
                    {trade.appointment
                      ? new Date(trade.appointment).toLocaleString()
                      : "-"}
                  </p>
                  <p><strong>สถานที่:</strong> {trade.location ?? "-"}</p>
                </li>
              ))}
          </ul>
        )}
      </section>

      {/* History */}
      <section>
        <h2 className="text-xl font-semibold mb-2">ประวัติการแลกเปลี่ยน</h2>
        {history.length === 0 ? (
          <p>ยังไม่มีประวัติการแลกเปลี่ยน</p>
        ) : (
          <>
            <ul className="space-y-4">
              {paginatedHistory.map((trade) => (
                <li key={trade.id} className="p-4 border rounded-lg shadow-sm">
                  <p>
                    <strong>
                      {trade.requester
                        ? `คุณตอบกลับคำขอจาก ${trade.requester.name}`
                        : `คุณส่งคำขอไปยัง ${trade.responder?.name ?? "-"}`}
                    </strong>{" "}
                    →{" "}
                    <span
                      className={
                        trade.status === "accepted"
                          ? "text-green-600"
                          : "text-red-600"
                      }
                    >
                      {trade.status === "accepted" ? "ยืนยันแล้ว" : "ปฏิเสธแล้ว"}
                    </span>
                  </p>
                  <p><strong>สินค้า:</strong> {trade.listing?.title ?? "-"}</p>
                  <p>
                    <strong>วันที่นัด:</strong>{" "}
                    {trade.appointment
                      ? new Date(trade.appointment).toLocaleString()
                      : "-"}
                  </p>
                  <p><strong>สถานที่:</strong> {trade.location ?? "-"}</p>
                </li>
              ))}
            </ul>

            {/* Pagination Controls */}
            <div className="flex justify-between mt-4">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((p) => p - 1)}
                className="px-3 py-1 bg-gray-200 rounded disabled:opacity-50"
              >
                ก่อนหน้า
              </button>
              <span>หน้า {currentPage} จาก {totalPages}</span>
              <button
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage((p) => p + 1)}
                className="px-3 py-1 bg-gray-200 rounded disabled:opacity-50"
              >
                ถัดไป
              </button>
            </div>
          </>
        )}
      </section>
    </div>
  );
};

export default TradesDashboard;
