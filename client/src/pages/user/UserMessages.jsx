import React, { useEffect, useState, useRef } from "react";
import { useParams, useLocation } from "react-router-dom";
import axios from "axios";
import useEcomStore from "../../store/ecom-store";

const UserMessages = () => {
  const { conversationId } = useParams();
  const location = useLocation();
  const {
    receiverId: receiverIdRaw,
    listingId: listingIdRaw,
    productId: productIdRaw,
    conversationId: conversationIdRaw,
  } = location.state || {};

  const receiverId = receiverIdRaw ? Number(receiverIdRaw) : null;
  const listingId = listingIdRaw ? Number(listingIdRaw) : null;
  const productId = productIdRaw ? Number(productIdRaw) : null;
  const convIdFromStateOrUrl = conversationIdRaw
    ? Number(conversationIdRaw)
    : conversationId
    ? Number(conversationId)
    : null;

  const token = useEcomStore((state) => state.token);
  const currentUserId = useEcomStore((state) => state.user?.id);

  const [convId, setConvId] = useState(convIdFromStateOrUrl);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [trade, setTrade] = useState(null);
  const [tradeLoading, setTradeLoading] = useState(false);
  const [product, setProduct] = useState(null); // เก็บข้อมูลสินค้า
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  // ดึงข้อมูลสินค้า
  useEffect(() => {
    const fetchProduct = async () => {
      if (!listingId) return;
      try {
        const res = await axios.get(
          `http://localhost:5001/api/product/${listingId}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setProduct(res.data);
      } catch (err) {
        console.error("❌ Fetch product error:", err.response?.data || err);
      }
    };
    fetchProduct();
  }, [listingId, token]);

  const ensureConversation = async () => {
    if (!convId && receiverId) {
      try {
        const res = await axios.post(
          "http://localhost:5001/api/user/conversation",
          { receiverId, listingId, productId },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setConvId(Number(res.data.id));
        return res.data.id;
      } catch (err) {
        console.error("❌ Create conversation error:", err.response?.data || err);
        alert("ไม่สามารถสร้าง conversation ใหม่ได้ ❌");
        return null;
      }
    }
    return convId;
  };

  const fetchMessages = async () => {
    const currentConvId = await ensureConversation();
    if (!token || !currentConvId) return setLoading(false);

    try {
      const res = await axios.get(
        `http://localhost:5001/api/user/messages/${currentConvId}`,
        { headers: { Authorization: `Bearer ${token}` }, params: listingId ? { listingId } : {} }
      );
      setMessages(res.data.messages || []);
      setLoading(false);
      scrollToBottom();
    } catch (err) {
      console.error("❌ Fetch messages error:", err.response?.data || err);
      setLoading(false);
    }
  };

  const sendMessage = async () => {
    if (!newMessage.trim() && selectedFiles.length === 0) return;

    const currentConvId = await ensureConversation();
    if (!receiverId || !currentConvId) return;

    try {
      let res;
      if (selectedFiles.length === 0) {
        res = await axios.post(
          "http://localhost:5001/api/user/message",
          { receiverId, conversationId: currentConvId, content: newMessage, listingId: listingId || null },
          { headers: { Authorization: `Bearer ${token}` } }
        );
      } else {
        const formData = new FormData();
        formData.append("receiverId", receiverId);
        formData.append("conversationId", currentConvId);
        if (listingId) formData.append("listingId", listingId);
        formData.append("content", newMessage || "");
        selectedFiles.forEach((file) => formData.append("images", file));

        res = await axios.post(
          "http://localhost:5001/api/user/message",
          formData,
          { headers: { Authorization: `Bearer ${token}`, "Content-Type": "multipart/form-data" } }
        );
      }

      setMessages((prev) => [...prev, res.data.data]);
      setNewMessage("");
      setSelectedFiles([]);
      scrollToBottom();
    } catch (err) {
      console.error("❌ Send message error:", err.response?.data || err);
      alert("เกิดข้อผิดพลาดจากเซิร์ฟเวอร์ ❌");
    }
  };

  const requestTrade = async () => {
    if (tradeLoading || trade) return;
    if (!listingId || !receiverId) return alert("❌ ข้อมูลไม่ครบ ไม่สามารถสร้างเทรดได้");

    if (!window.confirm("คุณแน่ใจหรือไม่ว่าต้องการสร้างเทรด?")) return;

    try {
      setTradeLoading(true);
      const res = await axios.post(
        "http://localhost:5001/api/trade/request",
        { responderId: receiverId, listingId, appointment: new Date().toISOString(), location: "Bangkok" },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert("✅ เทรดถูกสร้างแล้ว");
      setTrade(res.data.trade);
    } catch (err) {
      console.error("❌ Request trade error:", err.response?.data || err);
      alert("❌ สร้างเทรดไม่สำเร็จ");
    } finally {
      setTradeLoading(false);
    }
  };

  const confirmTrade = async (status) => {
    if (!trade) return;
    try {
      const res = await axios.post(
        "http://localhost:5001/api/trade/confirm",
        { tradeId: trade.id, status },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setTrade(res.data.trade);
      alert(`✅ Trade ${status}`);
    } catch (err) {
      console.error("❌ Confirm trade error:", err.response?.data || err);
      alert("❌ ไม่สามารถยืนยัน trade ได้");
    }
  };

  useEffect(() => {
    fetchMessages();
    const interval = setInterval(fetchMessages, 3000);
    return () => clearInterval(interval);
  }, [convId, listingId, token]);

  if (loading)
    return <p className="text-gray-400 text-center mt-4">Loading messages...</p>;

  return (
    <div className="flex flex-col h-screen max-w-md mx-auto border border-gray-200 rounded-xl shadow-md bg-white">
      
      {/* Chat Header */}
      <div className="p-4 border-b border-gray-100 bg-gray-50">
        <h2 className="text-lg font-semibold">
          แชทเกี่ยวกับสินค้า: {product ? product.title : "กำลังโหลด..."}
        </h2>
      </div>

      {/* Trade Section */}
      <div className="p-4 border-b border-gray-100">
        {!trade && listingId && (
          <button
            onClick={requestTrade}
            disabled={tradeLoading}
            className={`w-full px-4 py-2 rounded-lg text-white transition ${
              tradeLoading ? "bg-gray-400 cursor-not-allowed" : "bg-blue-500 hover:bg-blue-600"
            }`}
          >
            {tradeLoading ? "กำลังสร้าง..." : "สร้างเทรดสำหรับสินค้านี้"}
          </button>
        )}

        {trade && trade.status === "requested" && (
          <div className="flex gap-2">
            <button
              onClick={() => confirmTrade("accepted")}
              className="flex-1 bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg"
            >
              ยืนยัน
            </button>
            <button
              onClick={() => confirmTrade("declined")}
              className="flex-1 bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg"
            >
              ปฏิเสธ
            </button>
          </div>
        )}

        {trade && trade.status !== "requested" && (
          <p className="text-gray-700">Trade Status: {trade.status}</p>
        )}
      </div>

      {/* Messages Section */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 flex flex-col">
        {messages.length === 0 && <p className="text-gray-300 text-center">ยังไม่มีข้อความ</p>}

        {messages.map((msg, index) => {
          const isCurrentUser = msg.senderId === currentUserId;
          return (
            <div
              key={msg.id ?? index}
              className={`flex flex-col ${isCurrentUser ? "items-end" : "items-start"}`}
            >
              <div className="text-xs font-medium mb-1">
                {msg.sender?.name || (isCurrentUser ? "คุณ" : "คู่สนทนา")}
              </div>
              <div
                className={`px-3 py-2 rounded-lg break-words max-w-[80%] ${
                  isCurrentUser ? "bg-blue-100 text-gray-800" : "bg-gray-100 text-gray-900"
                }`}
              >
                {msg.content}
                {msg.images?.map((img) => (
                  <img
                    key={img.id}
                    src={img.secure_url || `http://localhost:5001/image/${encodeURIComponent(img.url)}`}
                    alt="chat"
                    className="mt-1 max-w-full rounded-lg"
                  />
                ))}
                <div className="text-xs text-gray-400 mt-1 text-right">
                  {new Date(msg.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                </div>
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Section */}
      <div className="flex items-center gap-2 border-t border-gray-100 p-3 bg-gray-50">
        <input
          type="text"
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          placeholder="พิมพ์ข้อความ..."
          className="flex-1 border border-gray-200 rounded-xl px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-300"
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
        />
        <input
          type="file"
          multiple
          accept="image/*"
          onChange={(e) => setSelectedFiles(Array.from(e.target.files))}
          className="hidden"
          id="fileInput"
        />
        <label
          htmlFor="fileInput"
          className="cursor-pointer px-3 py-2 rounded-xl bg-gray-200 hover:bg-gray-300 transition text-gray-600"
        >
          รูปภาพ
        </label>
        <button
          onClick={sendMessage}
          className="bg-blue-500 text-white px-4 py-2 rounded-xl hover:bg-blue-600 transition"
        >
          ส่ง
        </button>
      </div>
    </div>
  );
};

export default UserMessages;
