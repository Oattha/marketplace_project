import React from 'react'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import Home from '../pages/Home'
import Shop from '../pages/Shop'
import Cart from '../pages/Cart'
import History from '../pages/user/History'
import Checkout from '../pages/Checkout'
import Login from '../pages/auth/Login'
import Register from '../pages/auth/Register'
import Layout from '../layouts/Layout'
import LayoutAdmin from '../layouts/LayoutAdmin'
import Dashboard from '../pages/admin/Dashboard'
import Product from '../pages/admin/Product'
import Category from '../pages/admin/Category'
import Manage from '../pages/admin/Manage'
import LayoutUser from '../layouts/LayoutUser'
import HomeUser from '../pages/user/HomeUser'
import ProtectRouteUser from './ProtectRouteUser'
import ProtectRouteAdmin from './ProtectRouteAdmin'
import EditProduct from '../pages/admin/EditProduct'
import Payment from '../pages/user/Payment'
import ManageOrders from '../pages/admin/ManageOrders'
import Profile from '../pages/user/Profile'
import { OrderDetail } from '../components/admin/OrderDetail'
import OrderDetailuser from '../pages/user/OrderDetailuser'
import Shipping from '../pages/user/shipping'
import ContactUs from '../pages/ContactUs'
import ProductDetail from "../pages/ProductDetail"
import RedirectHandler from "../pages/RedirectHandler.jsx"
import CreateProduct from '../pages/user/CreateProduct'
import UserMessages from '../pages/user/UserMessages'
import UserInbox from '../pages/user/UserInbox'
import ReceivedTrades from '../pages/user/ReceivedTrades'
import FormEditProduct from '../pages/user/FormEditProduct'
import FormCategoryUser from '../pages/user/FormCategoryUser'

const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <Home /> },
      { path: 'shop', element: <Shop /> },
      { path: 'cart', element: <Cart /> },
      { path: 'checkout', element: <Checkout /> },
      { path: 'login', element: <Login /> },
      { path: 'register', element: <Register /> },
      { path: 'contact-us', element: <ContactUs /> },
      { path: 'product/:id', element: <ProductDetail /> },
      { path: 'redirect', element: <RedirectHandler /> },
      
    ]
  },
  {
    path: '/admin',
    element: <ProtectRouteAdmin element={<LayoutAdmin />} />,
    children: [
      { index: true, element: <Dashboard /> },
      { path: 'category', element: <Category /> },
      { path: 'product', element: <Product /> },
      { path: 'product/:id', element: <EditProduct /> },
      { path: 'manage', element: <Manage /> },
      { path: 'orders', element: <ManageOrders /> },
      { path: 'orders/:orderId', element: <OrderDetail /> },
    ]
  },
  {
    path: '/user',
    element: <ProtectRouteUser element={<LayoutUser />} />,
    children: [
      { index: true, element: <HomeUser /> },
      { path: 'payment', element: <Payment /> },
      { path: 'history', element: <History /> },
      { path: 'profile', element: <Profile /> },
      { path: 'order-details', element: <OrderDetailuser /> },
      { path: 'shipping', element: <Shipping /> },
      { path: 'create-product', element: <CreateProduct /> },
      { path: 'messages/:userId', element: <UserMessages /> }, // ต้องมี userId ต่อท้าย
      { path: 'inbox', element: <UserInbox /> }, // ✅ หน้า inbox แสดงทุก conversation
      { path: 'received-trades', element: <ReceivedTrades /> },
      { path: 'product/:id', element: <FormEditProduct /> },
      { path: 'category', element: <FormCategoryUser /> }


      
    ]
  }
])

const AppRoutes = () => <RouterProvider router={router} />

export default AppRoutes
