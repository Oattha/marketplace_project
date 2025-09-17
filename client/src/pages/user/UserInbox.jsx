import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import useEcomStore from "../../store/ecom-store";

const UserInbox = () => {
  const token = useEcomStore((state) => state.token);
  const currentUserId = useEcomStore((state) => state.user?.id);
  const navigate = useNavigate();

  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchConversations = async () => {
    if (!token) return setLoading(false);

    try {
      const res = await axios.get(
        "http://localhost:5001/api/user/messages/receiver/all",
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setConversations(res.data || []);
      setLoading(false);
    } catch (err) {
      console.error("❌ Fetch conversations error:", err.response?.data || err);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConversations();
  }, [token]);

  const handleOpenConversation = (conv) => {
    const otherUser = conv.user1.id === currentUserId ? conv.user2 : conv.user1;

    navigate(`/user/messages/${conv.id}`, {
      state: {
        conversationId: conv.id,
        receiverId: otherUser.id,
        listingId: conv.listingId || null,
        productId: conv.productId || null,
      },
    });
  };

  if (loading)
    return <p className="text-gray-500 text-center mt-4">Loading inbox...</p>;

  if (conversations.length === 0)
    return <p className="text-gray-500 text-center mt-4">ยังไม่มีข้อความ</p>;

  return (
    <div className="max-w-3xl mx-auto mt-6 p-4 bg-white rounded shadow">
      <h2 className="text-2xl font-bold mb-4">Inbox</h2>

      <ul className="space-y-2">
        {conversations.map((conv) => {
          const otherUser =
            conv.user1.id === currentUserId ? conv.user2 : conv.user1;
          const lastMessage =
            conv.messages.length > 0
              ? conv.messages[conv.messages.length - 1]
              : null;

          // ✅ แสดงชื่อสินค้า/ลิสต์ ถ้ามี
          const productTitle = conv.product
            ? conv.product.title
            : conv.listing
            ? conv.listing.title
            : "ไม่ทราบสินค้า";

          return (
            <li
              key={conv.id}
              className="border rounded p-3 cursor-pointer hover:bg-gray-100"
              onClick={() => handleOpenConversation(conv)}
            >
              <div className="flex justify-between items-center">
                <span className="font-semibold">{otherUser.name}</span>
                {lastMessage && (
                  <span className="text-xs text-gray-500">
                    {new Date(lastMessage.createdAt).toLocaleTimeString()}
                  </span>
                )}
              </div>

              {/* ✅ หัวข้อสินค้า */}
              <p className="text-sm text-blue-600 font-medium">
                แชทเรื่องสินค้า: {productTitle}
              </p>

              <p className="text-gray-600 text-sm truncate">
                {lastMessage
                  ? lastMessage.content ||
                    (lastMessage.images?.length > 0 ? "[รูปภาพ]" : "")
                  : "ไม่มีข้อความ"}
              </p>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export default UserInbox;
