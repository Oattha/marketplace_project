const express = require('express');
const router = express.Router();
const fs = require('fs');  // เพิ่มการ require โมดูล fs ที่นี่
const multer = require('multer');
const upload = multer({ dest: 'uploads/' });

const { authCheck, adminCheck } = require("../middlewares/authCheck");




const {
    listUsers,
    changeStatus,
    changeRole,
    userCart,
    getUserCart,
    emptyCart,
    saveAddress,
    saveOrder,
    getOrder,
    saveNameAndPhone,
    getNameAndPhone,
    currentUser,
    updateUser,
    getOrderTracking,
    createOrderDetail,
    getOrderDetailByOrderId,
    uploadProfile,
    getProfileImage,
    sendMessage,
    getMessagesWithUser,
    markMessagesAsRead,
    rateUser,
    reportUser,
    getUserRatings,
    createTrade,
    getMessagesByTrade,
   // ✅ เพิ่ม updateUser
} = require('../controllers/user');


const { updateOwnProduct } = require("../controllers/userProductController");
// PUT /api/user/products/:id
router.put("/products/:id", authCheck, updateOwnProduct);

// Routes สำหรับผู้ใช้ทั่วไป
router.get('/users', authCheck, adminCheck, listUsers);
router.post('/change-status', authCheck, adminCheck, changeStatus);
router.post('/change-role', authCheck, adminCheck, changeRole);

router.post('/user/cart', authCheck, userCart);
router.get('/user/cart', authCheck, getUserCart);
router.delete('/user/cart', authCheck, emptyCart);

router.post('/user/address', authCheck, saveAddress);

router.post('/user/order', authCheck, saveOrder);
router.get('/user/order', authCheck, getOrder);

router.post('/user/name-phone', authCheck, saveNameAndPhone);
router.get('/user/name-phone', authCheck, getNameAndPhone);

router.get("/current-user", authCheck, currentUser);
router.put("/user/updateuser", authCheck, updateUser);
// ✅ ตอนนี้ updateUser จะถูกใช้งานได้
//router.put("/user/update", authCheck, updateUser);

router.post("/order-detail/create", authCheck, createOrderDetail);
//router.get("/order-detail/create", authCheck, createOrderDetail);


router.get("/order-detail/:orderId", authCheck, getOrderDetailByOrderId);

// เพิ่มการตรวจสอบสิทธิ์การเข้าถึงข้อมูลของออเดอร์
router.get('/api/user/orders/tracking', authCheck, getOrderTracking); 
// ✅ เปลี่ยนจาก '/order/:orderId/tracking' → '/orders/tracking'
// ✅ ไม่ต้องใช้ orderId ในพารามิเตอร์ เพราะดึงจาก userId ที่ล็อกอินอยู่
 // ✅ เพิ่มเส้นทางใหม่สำหรับการดูข้อมูล tracking
 // ต้องตรวจสอบสิทธิ์ของผู้ใช้ก่อน

 router.get('/user/orders/tracking', authCheck, getOrderTracking);

 router.post('/user/upload-profile', authCheck, uploadProfile);
 router.get('/user/profile-image/:imageName', authCheck, getProfileImage);



router.post("/user/message", authCheck, upload.array("images"), sendMessage);
router.get("/user/message/:userId", authCheck, getMessagesWithUser);
router.patch("/user/message/read/:userId", authCheck, markMessagesAsRead);
router.get("/user/message/trade/:tradeId", authCheck, getMessagesByTrade);

router.post("/user/rate", authCheck, rateUser);
router.post("/user/report", authCheck, reportUser);

// ดึงเรตติ้งของผู้ใช้
router.get("/user/rating/:userId", authCheck, getUserRatings);


// ✅ เพิ่ม Route สำหรับสร้าง Trade (ไม่ต้องมี Listing)
router.post("/trade", authCheck, createTrade);


 
module.exports = router;
