// ProductDetail.jsx
import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { ShoppingCart, Star, Handshake } from "lucide-react";
import useEcomStore from "../store/ecom-store";

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(null);

  const [rating, setRating] = useState(null);
  const [comments, setComments] = useState([]);
  const [showComments, setShowComments] = useState(false);

  const [tradeLoading, setTradeLoading] = useState(false);

  const actionAddtoCart = useEcomStore((state) => state.actionAddtoCart);
  const token = useEcomStore((state) => state.token);

  const [fullProduct, setFullProduct] = useState(null);

  // โหลดข้อมูลสินค้า
  useEffect(() => {
    axios
      .get(`http://localhost:5001/api/product/${id}`)
      .then((res) => {
        setProduct(res.data);
        setLoading(false);
      })
      .catch((error) => {
        console.error("Error fetching product:", error);
        setLoading(false);
      });
  }, [id]);

  // โหลด product แบบ full (รวม listings, trades)
  useEffect(() => {
    if (!token) return;
    axios
      .get(`http://localhost:5001/api/product/${id}/full`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => {
        setFullProduct(res.data);
      })
      .catch((err) => console.error("Error fetching full product:", err));
  }, [id, token]);

  // โหลดค่าเรตติ้ง
  useEffect(() => {
    if (!product?.owner?.id || !token) return;
    axios
      .get(`http://localhost:5001/api/user/rating/${product.owner.id}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => {
        setRating(res.data);
      })
      .catch((err) => {
        console.error("Error fetching rating:", err);
      });
  }, [product?.owner?.id, token]);

  // โหลด comments
  const handleToggleComments = () => {
    if (!showComments && product?.owner?.id) {
      axios
        .get(`http://localhost:5001/api/user/rating/${product.owner.id}`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        .then((res) => {
          setComments(res.data.ratings || []);
          setShowComments(true);
        })
        .catch((err) => {
          console.error("Error fetching comments:", err);
        });
    } else {
      setShowComments(false);
    }
  };

  // ฟังก์ชันกดปุ่ม Trade → navigate ไปหน้าแชทกับเจ้าของสินค้า
  const handleTrade = async () => {
    if (!token) {
      alert("กรุณาเข้าสู่ระบบก่อนทำการเทรด");
      return;
    }
    if (!fullProduct?.owner?.id) return;

    try {
      setTradeLoading(true);

      const listingId =
        fullProduct.listings && fullProduct.listings.length > 0
          ? Number(fullProduct.listings[0].id)
          : null;

      if (!listingId) {
        alert("สินค้านี้ยังไม่มี Listing สำหรับการ Trade");
        return;
      }

      // หา/สร้าง conversation พร้อม listingId
      const res = await axios.post(
        "http://localhost:5001/api/user/conversation",
        {
          receiverId: fullProduct.owner.id,
          listingId: listingId,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const conversation = res.data;

      const stateToSend = {
        conversationId: Number(conversation.id),
        receiverId: Number(fullProduct.owner.id),
        productId: Number(fullProduct.id),
        listingId: listingId,
      };

      console.log("Navigating to messages with state:", stateToSend);

      navigate(`/user/messages/${conversation.id}`, {
        state: stateToSend,
      });
    } catch (err) {
      console.error("❌ Trade navigation error:", err);
      alert("ไม่สามารถเข้าแชทได้ ❌");
    } finally {
      setTradeLoading(false);
    }
  };

  // format วันที่
  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    return `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`;
  };

  if (loading)
    return (
      <div className="flex justify-center items-center h-screen">
        <p className="text-gray-500 text-lg animate-pulse">Loading...</p>
      </div>
    );

  if (!product)
    return (
      <div className="flex justify-center items-center h-screen">
        <p className="text-red-500 text-lg font-semibold">Product not found</p>
      </div>
    );

  return (
    <div className="flex justify-center items-center min-h-screen bg-gray-100 p-6">
      <div className="max-w-3xl w-full bg-white rounded-lg shadow-lg p-6">
        {/* รูปสินค้า */}
        <div className="w-full">
          {product.images && product.images.length > 0 ? (
            <>
              <div className="w-full">
                <img
                  src={selectedImage || product.images[0].url}
                  className="w-full h-96 object-cover rounded-lg shadow-md"
                  alt={product.title}
                />
              </div>

              <div className="grid grid-cols-4 gap-2 mt-4">
                {product.images.map((img, index) => (
                  <img
                    key={index}
                    src={img.url}
                    className="w-full h-24 object-cover rounded-md shadow-sm cursor-pointer hover:scale-105 transition-transform"
                    alt={`Product image ${index + 1}`}
                    onClick={() => setSelectedImage(img.url)}
                  />
                ))}
              </div>
            </>
          ) : (
            <p className="text-gray-500 text-center">No Images Available</p>
          )}
        </div>

        {/* รายละเอียดสินค้า */}
        <div className="mt-6 text-left">
          <h1 className="text-3xl font-bold text-gray-800">{product.title}</h1>
          <p className="text-gray-600 text-lg mt-2">{product.description}</p>
          <p className="text-gray-400 text-sm mt-1">
            Posted: {formatDate(product.createdAt)}
          </p>

{/* ✅ แสดงสิ่งที่อยากแลก + สถานะ */}
  {fullProduct?.listings?.length > 0 && (
    <div className="mt-3 p-3 bg-gray-50 rounded-lg border">
      <h3 className="text-lg font-semibold text-gray-700">
        สิ่งที่ผู้ขายอยากแลก:
      </h3>
      <p className="text-gray-600 mt-1">
        {fullProduct.listings[0].desiredItems || "ไม่ได้ระบุ"}
      </p>
      <p className="text-sm mt-2">
        <span
          className={`px-2 py-1 rounded-md text-white ${
            fullProduct.listings[0].status === "open"
              ? "bg-green-500"
              : "bg-red-500"
          }`}
        >
          สถานะ: {fullProduct.listings[0].status}
        </span>
      </p>
    </div>
  )}

          {/* เจ้าของสินค้า + เรตติ้ง */}
          {product.owner && (
            <div className="mt-2">
              <p className="text-gray-500 text-sm">
                Seller: {product.owner.name}
              </p>

              {rating && (
                <div className="flex items-center gap-1 mt-1">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      size={16}
                      className={
                        i < Math.round(rating.averageRating)
                          ? "text-yellow-400 fill-yellow-400"
                          : "text-gray-300"
                      }
                    />
                  ))}
                  <span className="text-sm text-gray-600 ml-2">
                    {rating.averageRating} ({rating.ratingCount} reviews)
                  </span>
                </div>
              )}

              {/* ปุ่ม toggle comment */}
              <button
                onClick={handleToggleComments}
                className="mt-2 text-blue-500 text-sm hover:underline"
              >
                {showComments ? "ซ่อนรีวิว" : "ดูรีวิวทั้งหมด"}
              </button>

              {/* comments */}
              {showComments && (
                <div className="mt-3 space-y-3 border-t pt-3">
                  {comments.length > 0 ? (
                    comments.map((c, i) => (
                      <div
                        key={i}
                        className="bg-gray-50 p-3 rounded-md shadow-sm"
                      >
                        <div className="flex items-center gap-2">
                          {[...Array(5)].map((_, j) => (
                            <Star
                              key={j}
                              size={14}
                              className={
                                j < c.rating
                                  ? "text-yellow-400 fill-yellow-400"
                                  : "text-gray-300"
                              }
                            />
                          ))}
                          <span className="text-xs text-gray-500">
                            {formatDate(c.createdAt)}
                          </span>
                        </div>
                        <p className="text-gray-700 text-sm mt-1">
                          {c.comment || "—"}
                        </p>
                      </div>
                    ))
                  ) : (
                    <p className="text-gray-500 text-sm">ยังไม่มีรีวิว</p>
                  )}
                </div>
              )}
            </div>
          )}

          <p className="text-2xl font-semibold text-blue-500 mt-4">
            ฿{product.price}
          </p>

          {/* ปุ่มเพิ่มลงตะกร้า + ปุ่ม Trade / สร้าง Listing */}
          <div className="flex gap-3 mt-4">
            <button
              onClick={() => actionAddtoCart(product)}
              className="flex items-center bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-700 shadow-md transition"
            >
              <ShoppingCart className="mr-2" /> 
            </button>

// ปุ่ม Trade / สร้าง Listing
            {fullProduct?.listings?.length > 0 ? (
              <button
                onClick={() =>
                  navigate(`/user/messages/${fullProduct.id}`, {
                    state: {
                      receiverId: fullProduct.owner.id,
                      productId: fullProduct.id,
                      listingId: fullProduct.listings[0].listingId, // ใช้ listingId จาก fullProduct
                    },
                  })
                }
                className="flex items-center bg-yellow-500 text-white px-4 py-2 rounded-md hover:bg-yellow-600 shadow-md transition"
              >
                <Handshake className="mr-2" /> Trade
              </button>
            ) : (
              <button
                onClick={() =>
                  navigate(`/user/product/${fullProduct?.id}/listing/new`)
                }
                className="flex items-center bg-gray-400 text-white px-4 py-2 rounded-md cursor-pointer shadow-md"
              >
                <Handshake className="mr-2" /> สร้าง Listing
              </button>
            )}

          </div>
        </div>
      </div>

      {/* Modal แสดงภาพเต็ม */}
      {selectedImage && (
        <div
          className="fixed inset-0 bg-black bg-opacity-70 flex justify-center items-center z-50"
          onClick={() => setSelectedImage(null)}
        >
          <div className="relative">
            <img
              src={selectedImage}
              className="max-w-[90vw] max-h-[90vh] object-contain rounded-lg"
              alt="Full size product"
            />
            <button
              className="absolute top-2 right-2 bg-white rounded-full p-2 shadow-md"
              onClick={() => setSelectedImage(null)}
            >
              ❌
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductDetail;
