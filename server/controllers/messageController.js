// controllers/messageController.js
const prisma = require("../config/prisma");

exports.findOrCreateConversation = async (req, res) => {
  try {
    const currentUserId = req.user.id;
    const { receiverId, listingId } = req.body;

    if (!receiverId) {
      return res.status(400).json({ message: "ต้องมี receiverId" });
    }
    if (!listingId) {
      return res.status(400).json({ message: "ต้องมี listingId" });
    }

    // 🔍 หาว่ามี conversation นี้อยู่แล้วหรือยัง (รวม listingId)
    let conversation = await prisma.conversation.findFirst({
      where: {
        listingId: Number(listingId),
        OR: [
          { user1Id: currentUserId, user2Id: Number(receiverId) },
          { user1Id: Number(receiverId), user2Id: currentUserId },
        ],
      },
      include: {
        messages: {
          include: {
            sender: { select: { id: true, name: true } },
            receiver: { select: { id: true, name: true } },
            images: true,
          },
          orderBy: { createdAt: "asc" },
        },
      },
    });

    // ❌ ถ้ายังไม่มี → สร้างใหม่
    if (!conversation) {
      conversation = await prisma.conversation.create({
        data: {
          user1Id: currentUserId,
          user2Id: Number(receiverId),
          listingId: Number(listingId),
        },
        include: {
          messages: true,
        },
      });
    }

    res.json(conversation);
  } catch (err) {
    console.error("❌ FindOrCreateConversation error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.getMessagesByConversation = async (req, res) => {
  try {
    const conversationId = Number(req.params.conversationId);

    if (!conversationId) {
      return res.status(400).json({ message: "conversationId ต้องระบุ" });
    }

    const messages = await prisma.message.findMany({
      where: { conversationId },
      include: {
        images: true,
        sender: { select: { id: true, name: true } },
        receiver: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: "asc" },
    });

    res.json({ messages });
  } catch (err) {
    console.error("❌ Get messages by conversation error:", err);
    res.status(500).json({ message: "เกิดข้อผิดพลาดจากเซิร์ฟเวอร์", error: err.message });
  }
};

// ดึง conversation ของ user ทั้งหมด แยกตาม listing
exports.getAllMessagesForReceiver = async (req, res) => {
  try {
    const userId = Number(req.user.id);
    if (!userId) return res.status(400).json({ message: "ไม่พบ userId" });

    const conversations = await prisma.conversation.findMany({
      where: {
        OR: [{ user1Id: userId }, { user2Id: userId }],
      },
      include: {
        messages: {
          include: {
            sender: { select: { id: true, name: true } },
            receiver: { select: { id: true, name: true } },
            images: true,
          },
          orderBy: { createdAt: "asc" },
        },
        user1: { select: { id: true, name: true } },
        user2: { select: { id: true, name: true } },
        listing: {
          select: {
            id: true,
            title: true,
            owner: { select: { id: true, name: true } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    res.json(conversations);
  } catch (err) {
    console.error("❌ Get all messages for receiver error:", err);
    res.status(500).json({ message: "เกิดข้อผิดพลาดจากเซิร์ฟเวอร์" });
  }
};

// ส่งคำขอ Trade
exports.requestTrade = async (req, res) => {
  try {
    const requesterId = req.user.id; // user ที่ส่ง request
    const { responderId, listingId, appointment, location } = req.body;

    if (!responderId || !listingId)
      return res.status(400).json({ message: "ข้อมูลไม่ครบ" });

    const trade = await prisma.trade.create({
      data: {
        requesterId,
        responderId,
        listingId,
        status: "requested", // ใช้ status ใหม่
        appointment: appointment ? new Date(appointment) : null,
        location: location || null,
      },
      include: { requester: true, responder: true, listing: true },
    });

    res.status(201).json({ message: "Trade request sent", trade });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// ผู้รับ Trade ยืนยัน / ปฏิเสธ
exports.confirmTrade = async (req, res) => {
  try {
    const userId = req.user.id;
    const { tradeId, action } = req.body; // action = "accept" | "decline"

    const trade = await prisma.trade.findUnique({ where: { id: Number(tradeId) } });
    if (!trade) return res.status(404).json({ message: "Trade not found" });

    if (trade.responderId !== userId)
      return res.status(403).json({ message: "ไม่ใช่สิทธิ์ของคุณ" });

    const newStatus = action === "accept" ? "accepted" : "declined";

    const updatedTrade = await prisma.trade.update({
      where: { id: Number(tradeId) },
      data: { status: newStatus },
    });

    if (newStatus === "accepted") {
      await prisma.listing.update({
        where: { id: trade.listingId },
        data: { status: "pending" },
      });
    }

    res.json({ message: `Trade ${newStatus}`, trade: updatedTrade });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// ดึง trade ที่ผู้ใช้เป็น responder (ผู้รับ)
exports.getReceivedTrades = async (req, res) => {
  try {
    const trades = await prisma.trade.findMany({
      where: { responderId: req.user.id, status: "requested" },
      include: {
        requester: { select: { id: true, name: true } },
        listing: { select: { id: true, name: true } },
      },
    });
    res.json({ trades });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};