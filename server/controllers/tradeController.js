// controllers/tradeController.js
const prisma = require("../config/prisma");

exports.createTrade = async (req, res) => {
  try {
    const requesterId = req.user.id;
    const { responderId, listingId, appointment, location } = req.body;

    if (!responderId || !listingId) {
      return res.status(400).json({ message: "ข้อมูลไม่ครบ" });
    }

    // สร้าง Trade
    const trade = await prisma.trade.create({
      data: {
        listingId,
        requesterId,
        responderId,
        appointment: appointment ? new Date(appointment) : null,
        location: location || null,
        status: "pending",
      },
    });

    // อัปเดต Listing.status เป็น pending
    await prisma.listing.update({
      where: { id: listingId },
      data: { status: "pending" },
    });

    res.json({ tradeId: trade.id, message: "สร้างเทรดเรียบร้อย" });
  } catch (err) {
    console.error("❌ Create trade error:", err);
    res.status(500).json({ message: "สร้างเทรดไม่สำเร็จ" });
  }
};

exports.completeTrade = async (req, res) => {
  try {
    const tradeId = Number(req.params.tradeId);

    // อัปเดต Trade เป็น completed
    const trade = await prisma.trade.update({
      where: { id: tradeId },
      data: { status: "completed" },
    });

    // อัปเดต Listing.status เป็น completed
    if (trade.listingId) {
      await prisma.listing.update({
        where: { id: trade.listingId },
        data: { status: "completed" },
      });
    }

    res.json({ message: "เทรดสำเร็จแล้ว" });
  } catch (err) {
    console.error("❌ Complete trade error:", err);
    res.status(500).json({ message: "อัปเดตเทรดไม่สำเร็จ" });
  }
};
