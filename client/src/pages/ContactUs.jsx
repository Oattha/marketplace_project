import React, { useEffect, useState } from "react";
import useEcomStore from "../store/ecom-store.jsx";
import { createProduct, deleteProduct, getProductsByOwner } from "../api/product";
import { toast } from "react-toastify";
import Uploadfile from "./Uploadfile";
import { Link, useNavigate } from "react-router-dom"; // <-- import useNavigate
import { Pencil, Trash } from "lucide-react";
import { numberFormat } from "../utils/number";
import { dateFormat } from "../utils/dateformat.jsx";

const initialState = {
  title: "",
  description: "",
  price: 0,
  quantity: 0,
  categoryId: "",
  images: [],
  // ✅ เพิ่มข้อมูลสำหรับ Listing
  desiredItems: "",
  status: "open",
};

const ContactUs = () => {
  const token = useEcomStore((state) => state.token);
  const getCategory = useEcomStore((state) => state.getCategory);
  const categories = useEcomStore((state) => state.categories);
  const navigate = useNavigate(); // <-- สร้าง navigate

  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(initialState);

  useEffect(() => {
    getCategory();
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const data = await getProductsByOwner(token, `?_=${Date.now()}`);
      setProducts(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
      setProducts([]);
    }
  };

  const handleOnChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await createProduct(token, form);
      setForm(initialState);
      fetchProducts();
      toast.success(`เพิ่มข้อมูล ${res.data.title} สำเร็จ`);
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.error || "เกิดข้อผิดพลาด");
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("จะลบจริงๆ หรอ")) {
      try {
        await deleteProduct(token, id);
        toast.success("Deleted สินค้าเรียบร้อยแล้ว");
        fetchProducts();
      } catch (err) {
        console.error(err);
        toast.error(err.response?.data?.error || "เกิดข้อผิดพลาด");
      }
    }
  };

  return (
    <div className="container mx-auto p-4 bg-white shadow-md">
      <form onSubmit={handleSubmit}>
        <h2 className="text-lg font-semibold mb-2">เพิ่มข้อมูลสินค้า</h2>

        <input
          className="border w-full p-1 text-sm"
          value={form.title}
          onChange={handleOnChange}
          placeholder="Title"
          name="title"
        />
        <textarea
          className="border w-full p-1 text-sm mt-2"
          value={form.description}
          onChange={handleOnChange}
          placeholder="Description"
          name="description"
        />
        <label className="block font-medium mt-2">ราคา</label>
        <input
          type="number"
          className="border w-full p-1 text-sm"
          value={form.price}
          onChange={handleOnChange}
          placeholder="price"
          name="price"
        />
        <label className="block font-medium mt-2">จำนวน</label>
        <input
          type="number"
          className="border w-full p-1 text-sm"
          value={form.quantity}
          onChange={handleOnChange}
          placeholder="quantity"
          name="quantity"
        />

        <label className="block font-medium mt-2">หมวดหมู่</label>
        <select
          className="border w-full p-1 text-sm"
          name="categoryId"
          onChange={handleOnChange}
          required
          value={form.categoryId}
        >
          <option value="" disabled>
            กรุณาเลือกหมวดหมู่
          </option>
          {categories && categories.length > 0 ? (
            categories.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))
          ) : (
            <option value="">ไม่มีหมวดหมู่</option>
          )}
        </select>

                {/* --- ฟอร์ม Listing --- */}
        <hr className="my-4" />
        <h3 className="text-md font-semibold mb-2">ข้อมูล Listing</h3>

        <label className="block font-medium">สิ่งที่อยากแลก (desiredItems)</label>
        <input
          className="border w-full p-1 text-sm"
          value={form.desiredItems}
          onChange={handleOnChange}
          placeholder="สิ่งที่อยากได้"
          name="desiredItems"
        />

        <label className="block font-medium mt-2">สถานะ (status)</label>
        <select
          className="border w-full p-1 text-sm"
          name="status"
          value={form.status}
          onChange={handleOnChange}
        >
          <option value="open">เปิด</option>
          <option value="closed">ปิด</option>
        </select>

        <hr />
        <Uploadfile form={form} setForm={setForm} />
        <button
          type="submit"
          className="bg-blue-500 p-2 w-32 rounded-md shadow-md hover:scale-105 hover:-translate-y-1 hover:duration-200 mt-2"
        >
          เพิ่มสินค้า
        </button>
      </form>

      {/* ปุ่มเพิ่มหมวดหมู่ */}
      <div className="mt-4">
        <button
          type="button"
          onClick={() => navigate("/user/category")} // <-- เปลี่ยน path ตาม route ของ FormCategory
          className="bg-green-500 p-2 rounded-md shadow-md hover:scale-105"
        >
          เพิ่มหมวดหมู่
        </button>
      </div>

      {/* ตารางสินค้า */}
      <div className="overflow-auto max-w-full mt-4">
        <table className="table w-full border">
          <thead>
            <tr className="bg-gray-200 border">
              <th>No.</th>
              <th>รูปภาพ</th>
              <th>ชื่อสินค้า</th>
              <th className="w-64">รายละเอียด</th>
              <th>ราคา</th>
              <th>คงเหลือ</th>
              <th>ขายได้</th>
              <th>วันที่อัปเดต</th>
              <th>จัดการ</th>
            </tr>
          </thead>
          <tbody className="text-base">
            {products.length > 0 ? (
              products.map((item, index) => (
                <tr key={index} className="border-b">
                  <th className="p-3">{index + 1}</th>
                  <td className="p-3">
                    {item.images && item.images.length > 0 ? (
                      <img
                        className="w-20 h-20 rounded-lg shadow-md"
                        src={item.images[0].url}
                        alt={item.title}
                      />
                    ) : (
                      <div className="w-20 h-20 bg-gray-300 rounded-md flex items-center justify-center shadow-sm">
                        No Image
                      </div>
                    )}
                  </td>
                  <td className="p-3">{item.title}</td>
                  <td className="max-w-sm truncate hover:overflow-visible hover:whitespace-normal relative p-3">
                    <span className="block truncate w-72" title={item.description}>
                      {item.description}
                    </span>
                  </td>
                  <td className="p-3">{numberFormat(item.price)}</td>
                  <td className="p-3">{item.quantity}</td>
                  <td className="p-3">{item.sold}</td>
                  <td className="p-3">{dateFormat(item.updatedAt)}</td>
                  <td className="flex gap-2 p-3">
                    <Link
                      to={`/user/product/${item.id}`}
                      className="bg-yellow-500 p-2 rounded-md shadow-md hover:scale-105"
                    >
                      <Pencil />
                    </Link>
                    <button
                      className="bg-red-500 p-2 rounded-md shadow-md hover:scale-105"
                      onClick={() => handleDelete(item.id)}
                    >
                      <Trash />
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={9} className="text-center p-3">
                  ยังไม่มีสินค้า
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ContactUs;
