import React, { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import useEcomStore from "../store/ecom-store";
import { ChevronDown, ShoppingCart, User, Home, Search, MessageSquare, UploadCloud, ClipboardList } from "lucide-react";

function MainNav() {
  const carts = useEcomStore((s) => s.carts);
  const user = useEcomStore((s) => s.user);
  const logout = useEcomStore((s) => s.logout);
  const orderUpdates = useEcomStore((s) => s.orderUpdates);

  const [isOpen, setIsOpen] = useState(false);
  const toggleDropdown = () => setIsOpen(!isOpen);

  // ฟังก์ชันกำหนด class สำหรับไอคอน
  const iconButtonClass = (isActive) =>
    `relative p-2 rounded-lg flex items-center justify-center transition-all duration-300 ${isActive
      ? "bg-blue-200 text-blue-800 shadow-inner"
      : "text-white hover:bg-white hover:text-blue-800"
    }`;

  return (
    <nav className="bg-gradient-to-r from-blue-500 to-purple-600 shadow-lg text-white">
      <div className="container mx-auto px-4">
        <div className="flex justify-between h-16 items-center">
          {/* Logo */}
          <Link to={"/"} className="text-2xl font-bold tracking-wide text-white">
            แลกของกันเถอะ
          </Link>

          {/* Menu icons spaced out */}
          <div className="flex flex-1 justify-evenly items-center mx-4">
            <NavLink to={"/"} className={({ isActive }) => iconButtonClass(isActive)} title="Home">
              <Home size={24} />
            </NavLink>

            <NavLink to={"/shop"} className={({ isActive }) => iconButtonClass(isActive)} title="ค้นหาสิ่งของ">
              <Search size={24} />
            </NavLink>

            <NavLink to={"/cart"} className={({ isActive }) => iconButtonClass(isActive)} title="ตะกร้าสินค้า">
              <ShoppingCart size={24} />
              {carts.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full px-1">
                  {carts.length}
                </span>
              )}
            </NavLink>

            {user && (
              <NavLink to="/user/order-details" className={({ isActive }) => iconButtonClass(isActive)} title="Orders">
                <ClipboardList size={24} />
                {orderUpdates.length > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full px-1">
                    {orderUpdates.length}
                  </span>
                )}
              </NavLink>
            )}

            <NavLink to="/contact-us" className={({ isActive }) => iconButtonClass(isActive)} title="โพสต์สินค้า">
              <UploadCloud size={24} />
            </NavLink>

            <NavLink to="/user/inbox" className={({ isActive }) => iconButtonClass(isActive)} title="แชท">
              <MessageSquare size={24} />
            </NavLink>

            <NavLink
              to="/user/received-trades"
              className={({ isActive }) => iconButtonClass(isActive)}
              title="เทรดที่ได้รับ"
            >
              <ClipboardList size={24} />
            </NavLink>
          </div>

          {/* User Dropdown */}
          {user ? (
            <div className="relative">
              <button
                onClick={toggleDropdown}
                className="flex items-center gap-2 bg-white text-gray-800 px-3 py-2 rounded-lg hover:bg-gray-200 transition-all shadow-sm"
              >
                <User size={20} />
                <ChevronDown />
              </button>

              {isOpen && (
                <div className="absolute right-0 top-full mt-2 w-48 bg-white shadow-lg rounded-lg overflow-hidden z-50">
                  <NavLink
                    to={"/user/profile"}
                    className={({ isActive }) =>
                      `block px-4 py-2 text-gray-800 hover:bg-blue-100 ${isActive ? "bg-blue-100 font-semibold" : ""}`
                    }
                  >
                    Profile
                  </NavLink>
                  <NavLink
                    to={"/user/history"}
                    className={({ isActive }) =>
                      `block px-4 py-2 text-gray-800 hover:bg-blue-100 ${isActive ? "bg-blue-100 font-semibold" : ""}`
                    }
                  >
                    History
                  </NavLink>
                  <button
                    onClick={() => {
                      logout();
                      setIsOpen(false);
                    }}
                    className="block px-4 py-2 w-full text-left text-gray-800 hover:bg-blue-100"
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-4">
              <NavLink to={"/register"} className={({ isActive }) => iconButtonClass(isActive)} title="Register">
                <User size={20} />
              </NavLink>
              <NavLink to={"/login"} className={({ isActive }) => iconButtonClass(isActive)} title="Login">
                <User size={20} />
              </NavLink>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}

export default MainNav;
