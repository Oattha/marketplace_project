const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

// ✅ CREATE Listing
exports.createListing = async (req, res) => {
  try {
    const { title, description, productId, desiredItems, status } = req.body;
    const ownerId = req.user.id; // ดึงจาก token

    // ตรวจสอบว่ามี product จริงไหม
    const product = await prisma.product.findUnique({
      where: { id: parseInt(productId) },
    });
    if (!product) {
      return res.status(404).json({ message: "❌ ไม่พบสินค้า" });
    }

    const listing = await prisma.listing.create({
      data: {
        title,
        description,
        productId: parseInt(productId),
        ownerId,
        desiredItems: desiredItems || "",
        status: status || "open",
      },
      include: {
        product: true,
        owner: true,
      },
    });

    res.status(201).json(listing);
  } catch (err) {
    console.error("❌ Create Listing Error:", err);
    res.status(500).json({ message: "Server Error", error: err.message });
  }
};

// ✅ UPDATE Listing
exports.updateListing = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, desiredItems, status } = req.body;
    const ownerId = req.user.id;

    // ตรวจสอบว่ามี listing จริงไหม และเป็นของ user นี้ไหม
    const listing = await prisma.listing.findUnique({
      where: { id: parseInt(id) },
    });

    if (!listing) {
      return res.status(404).json({ message: "❌ ไม่พบ Listing" });
    }
    if (listing.ownerId !== ownerId) {
      return res.status(403).json({ message: "🚫 ไม่มีสิทธิ์แก้ไข Listing นี้" });
    }

    const updated = await prisma.listing.update({
      where: { id: parseInt(id) },
      data: {
        title: title || listing.title,
        description: description || listing.description,
        desiredItems: desiredItems ?? listing.desiredItems,
        status: status || listing.status,
      },
      include: {
        product: true,
        owner: true,
      },
    });

    res.json(updated);
  } catch (err) {
    console.error("❌ Update Listing Error:", err);
    res.status(500).json({ message: "Server Error", error: err.message });
  }
};
