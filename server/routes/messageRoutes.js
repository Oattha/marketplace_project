const express = require('express');
const router = express.Router();
const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

const { authCheck } = require("../middlewares/authCheck");
const {
  findOrCreateConversation,
  getMessagesByConversation,
  getAllMessagesForReceiver,
  requestTrade, confirmTrade,getReceivedTrades
} = require('../controllers/messageController');

// สร้าง conversation
router.post("/conversation", authCheck, findOrCreateConversation ,);

// ดึงข้อความของ conversation
router.get("/messages/:conversationId", authCheck, getMessagesByConversation);

router.get("/messages/receiver/all", authCheck, getAllMessagesForReceiver);


// ส่งคำขอ trade
router.post("/trade/request", authCheck, requestTrade);

// ยืนยัน / ปฏิเสธ trade

router.post("/trade/confirm", authCheck, confirmTrade);
router.get("/trade/received", authCheck, async (req, res) => {
  try {
    console.log("req.user:", req.user); // ตรวจสอบ user

    const trades = await prisma.trade.findMany({
      where: { 
        responderId: req.user.id, 
        status: "requested" 
      },
      include: {
        requester: { select: { id: true, name: true } },
        listing: { select: { id: true, title: true } }, // ใช้ title แทน name
      },
    });

    res.json({ trades });
  } catch (err) {
    console.error("❌ Error fetching received trades:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
});


router.get("/trade/sent", authCheck, async (req, res) => {
  try {
    const trades = await prisma.trade.findMany({
      where: { requesterId: req.user.id },
      include: {
        responder: { select: { id: true, name: true } },
        listing: { select: { id: true, title: true } },
      },
    });
    res.json({ trades });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
});



module.exports = router;
