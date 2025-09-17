// components/product/ProductCard.jsx
import React, { useEffect, useState } from "react";
import { ShoppingCart, Star } from "lucide-react";
import useEcomStore from "../../store/ecom-store";
import { numberFormat } from "../../utils/number";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { getProfileImageUrl } from "../../utils/image";
import axios from "axios";

const ProductCard = ({ item }) => {
  const actionAddtoCart = useEcomStore((state) => state.actionAddtoCart);
  const navigate = useNavigate();

  const [rating, setRating] = useState({ averageRating: 0, ratingCount: 0 });

  const handleClick = () => {
    navigate(`/product/${item.id}`);
  };

// โหลดคะแนนของ owner
useEffect(() => {
  const fetchRating = async () => {
    if (!item?.owner?.id) return;

    try {
      const token = localStorage.getItem("token"); // ✅ ดึง token จาก localStorage หรือ store
      const res = await axios.get(
        `${import.meta.env.VITE_API_URL}/user/rating/${item.owner.id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`, // ✅ ส่ง token ไปด้วย
          },
        }
      );
      setRating(res.data);
    } catch (err) {
      console.error("❌ Error fetching rating:", err);
    }
  };
  fetchRating();
}, [item?.owner?.id]);

  // แปลงวันที่ให้อยู่ในรูปแบบ dd/mm/yyyy
  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    return `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`;
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.5 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.2 }}
    >
      <div
        className="border rounded-md shadow-md p-2 w-48 cursor-pointer hover:shadow-lg transition"
        onClick={handleClick}
      >
        {/* รูปสินค้า */}
        <div>
          {item.images && item.images.length > 0 ? (
            <img
              src={item.images[0].url}
              className="rounded-md w-full h-24 object-cover hover:scale-110 transition"
            />
          ) : (
            <div className="w-full h-24 bg-gray-200 rounded-md flex items-center justify-center shadow">
              No Image
            </div>
          )}
        </div>

        {/* ข้อมูลสินค้า */}
        <div className="py-2">
          <p className="text-xl truncate">{item.title}</p>
          <p className="text-sm text-gray-500 truncate">{item.description}</p>

          {/* owner + คะแนน */}
          {item.owner && (
            <div className="flex items-center gap-2 mt-1">
              <img
                src={getProfileImageUrl(item.owner.picture)}
                alt={item.owner.name}
                className="w-6 h-6 rounded-full object-cover"
              />
              <span className="text-xs text-gray-400">{item.owner.name}</span>

              {/* ⭐ แสดงคะแนน */}
              {rating.ratingCount > 0 ? (
                <div className="flex items-center text-yellow-500 text-xs ml-1">
                  <Star className="w-3 h-3 fill-yellow-500" />
                  <span className="ml-1">
                    {rating.averageRating} ({rating.ratingCount})
                  </span>
                </div>
              ) : (
                <span className="text-xs text-gray-400 ml-1">(ยังไม่มีรีวิว)</span>
              )}
            </div>
          )}

          {/* วันที่โพสต์ */}
          {item.createdAt && (
            <p className="text-xs text-gray-400 mt-1">
              Posted: {formatDate(item.createdAt)}
            </p>
          )}
        </div>

        {/* ราคา + ปุ่มเพิ่มลงตะกร้า */}
        <div className="flex justify-between items-center mt-2">
          <span className="text-sm font-bold">{numberFormat(item.price)}</span>
          <button
            onClick={(e) => {
              e.stopPropagation();
              actionAddtoCart(item);
            }}
            className="bg-blue-500 rounded-md p-2 hover:bg-blue-700 shadow-md"
          >
            <ShoppingCart />
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export default ProductCard;
