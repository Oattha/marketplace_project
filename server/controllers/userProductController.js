const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();


// user แก้ไขเฉพาะสินค้าของตัวเองได้
exports.updateOwnProduct = async (req, res) => {
  try {
    const { id } = req.params; // product id
    const { title, price, description } = req.body;
    const userId = req.user.id; // ได้จาก authCheck

    // ตรวจว่าสินค้านี้เป็นของ user คนนี้จริงหรือไม่
    const product = await prisma.product.findUnique({
      where: { id: Number(id) },
    });

    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }

    if (product.ownerId !== userId) {
      return res.status(403).json({ error: "You cannot edit this product" });
    }

    // อัปเดต
    const updated = await prisma.product.update({
      where: { id: Number(id) },
      data: { title, price, description },
    });

    res.json(updated);
  } catch (err) {
    console.error("❌ updateOwnProduct error:", err);
    res.status(500).json({ error: "Server error" });
  }
};
