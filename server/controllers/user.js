const prisma = require("../config/prisma");

const multer = require("multer");
const path = require("path");
const { authCheck } = require('../middlewares/authCheck');
const fs = require('fs');  // เพิ่มการ require โมดูล fs ที่นี่
const { v4: uuidv4 } = require("uuid"); // นำเข้า uuid

// กำหนดที่เก็บไฟล์
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.join(__dirname, "../image");
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname); // ดึงนามสกุลไฟล์
    const uniqueName = uuidv4() + ext; // สร้างชื่อใหม่แบบ UUID
    cb(null, uniqueName);
  },
});

// อนุญาตเฉพาะรูปภาพ
const upload = multer({
  storage: storage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("กรุณาอัปโหลดเฉพาะไฟล์รูปภาพเท่านั้น"), false);
    }
  },
});

// ฟังก์ชัน API สำหรับอัปโหลดโปรไฟล์
exports.uploadProfile = [
  upload.single("profileImage"),
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "กรุณาเลือกไฟล์" });
      }

      const filename = req.file.filename;
      const fileUrl = path.join("", filename);

      const user = await prisma.user.update({
        where: { id: req.user.id },
        data: { picture: fileUrl },
      });

      res.json({
        message: "อัปโหลดโปรไฟล์สำเร็จ",
        profileImageUrl: fileUrl,
      });
    } catch (err) {
      console.error("Error uploading profile image:", err);
      res.status(500).json({ message: "เกิดข้อผิดพลาดจากเซิร์ฟเวอร์" });
    }
  },
];

// ฟังก์ชันสำหรับดึงรูปภาพ

exports.getProfileImage = (req, res) => {
  try {
    const filePath = path.join(__dirname, '../server/image', req.params.imageName); // ใช้เส้นทางที่ถูกต้อง
    console.log("Searching for file at:", filePath);  // เพิ่มการแสดงเส้นทาง
    if (fs.existsSync(filePath)) {
      res.sendFile(filePath); // ส่งไฟล์ให้ผู้ใช้
    } else {
      res.status(404).json({ message: "ไม่พบรูปภาพ" });
    }
  } catch (err) {
    console.error("Error fetching profile image:", err);
    res.status(500).json({ message: "เกิดข้อผิดพลาดจากเซิร์ฟเวอร์" });
  }
};



exports.listUsers = async (req, res) => {
  try {
    //code
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        role: true,
        enabled: true,
        address: true,
      },
    });
    res.json(users);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server Error" });
  }
};

exports.changeStatus = async (req, res) => {
  try {
    //code
    const { id, enabled } = req.body;
    console.log(id, enabled);
    const user = await prisma.user.update({
      where: { id: Number(id) },
      data: { enabled: enabled },
    });

    res.send("Update Status Success");
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server Error" });
  }
};
exports.changeRole = async (req, res) => {
  try {
    //code
    const { id, role } = req.body;

    const user = await prisma.user.update({
      where: { id: Number(id) },
      data: { role: role },
    });

    res.send("Update Role Success");
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server Error" });
  }
};
exports.userCart = async (req, res) => {
  try {
    //code
    const { cart } = req.body;
    console.log(cart);
    console.log(req.user.id);

    const user = await prisma.user.findFirst({
      where: { id: Number(req.user.id) },
    });
    // console.log(user)

    // Check quantity
    for (const item of cart) {
      // console.log(item)
const product = await prisma.product.findUnique({
  where: { id: Number(req.params.id) },
  include: { listings: true, owner: true, images: true },
});

      // console.log(item)
      // console.log(product)
      if (!product || item.count > product.quantity) {
        return res.status(400).json({
          ok: false,
          message: `ขออภัย. สินค้า ${product?.title || "product"} หมด`,
        });
      }
    }

    // Deleted old Cart item
    await prisma.productOnCart.deleteMany({
      where: {
        cart: {
          orderedById: user.id,
        },
      },
    });
    // Deeted old Cart
    await prisma.cart.deleteMany({
      where: { orderedById: user.id },
    });

    // เตรียมสินค้า
    let products = cart.map((item) => ({
      productId: item.id,
      count: item.count,
      price: item.price,
    }));

    // หาผลรวม
    let cartTotal = products.reduce(
      (sum, item) => sum + item.price * item.count,
      0
    );

    // New cart
    const newCart = await prisma.cart.create({
      data: {
        products: {
          create: products,
        },
        cartTotal: cartTotal,
        orderedById: user.id,
      },
    });
    console.log(newCart);
    res.send("Add Cart Ok");
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server Error" });
  }
};
exports.getUserCart = async (req, res) => {
  try {
    //code
    // req.user.id
    const cart = await prisma.cart.findFirst({
      where: {
        orderedById: Number(req.user.id),
      },
      include: {
        products: {
          include: {
            product: true,
          },
        },
      },
    });
    console.log(cart);
    res.json({
      products: cart.products,
      cartTotal: cart.cartTotal,
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server Error" });
  }
};
exports.emptyCart = async (req, res) => {
  try {
    //code
    const cart = await prisma.cart.findFirst({
      where: { orderedById: Number(req.user.id) },
    });
    if (!cart) {
      return res.status(400).json({ message: "No cart" });
    }
    await prisma.productOnCart.deleteMany({
      where: { cartId: cart.id },
    });
    const result = await prisma.cart.deleteMany({
      where: { orderedById: Number(req.user.id) },
    });

    console.log(result);
    res.json({
      message: "Cart Empty Success",
      deletedCount: result.count,
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server Error" });
  }
};
exports.saveAddress = async (req, res) => {
  try {
    //code
    const { address } = req.body;
    console.log(address);
    const addresssUser = await prisma.user.update({
      where: {
        id: Number(req.user.id),
      },
      data: {
        address: address,
      },
    });

    res.json({ ok: true, message: "Address update success" });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server Error" });
  }
};
exports.saveOrder = async (req, res) => {
  try {
    //code
    // Step 0 Check Stripe
    // console.log(req.body)
    // return res.send('hello Jukkru!!!')
    // stripePaymentId String
    // amount          Int
    // status          String
    // currentcy       String
    const { id, amount, status, currency } = req.body.paymentIntent;

    // Step 1 Get User Cart
    const userCart = await prisma.cart.findFirst({
      where: {
        orderedById: Number(req.user.id),
      },
      include: { products: true },
    });

    // Check Cart empty
    if (!userCart || userCart.products.length === 0) {
      return res.status(400).json({ ok: false, message: "Cart is Empty" });
    }

    const amountTHB = Number(amount) / 100;
    // Create a new Order
    const order = await prisma.order.create({
      data: {
        products: {
          create: userCart.products.map((item) => ({
            productId: item.productId,
            count: item.count,
            price: item.price,
          })),
        },
        orderedBy: {
          connect: { id: req.user.id },
        },
        cartTotal: userCart.cartTotal,
        stripePaymentId: id,
        amount: amountTHB,
        status: status,
        currentcy: currency,
      },
    });
    // stripePaymentId String
    // amount          Int
    // status          String
    // currentcy       String

    // Update Product
    const update = userCart.products.map((item) => ({
      where: { id: item.productId },
      data: {
        quantity: { decrement: item.count },
        sold: { increment: item.count },
      },
    }));
    console.log(update);

    await Promise.all(update.map((updated) => prisma.product.update(updated)));

    await prisma.cart.deleteMany({
      where: { orderedById: Number(req.user.id) },
    });
    res.json({ ok: true, orderId: order.id });

  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server Error" });
  }
};
exports.getOrder = async (req, res) => {
  try {
    //code
    const orders = await prisma.order.findMany({
      where: { orderedById: Number(req.user.id) },
      include: {
        products: {
          include: {
            product: true,
          },
        },
      },
    });
    if (orders.length === 0) {
      return res.status(400).json({ ok: false, message: "No orders" });
    }

    res.json({ ok: true, orders });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server Error" });
  }
};


// controllers/user.js 

exports.getNameAndPhone = async (req, res) => {
  try {
      // ค้นหาคำสั่งซื้อของผู้ใช้
      const order = await prisma.order.findFirst({
          where: { orderedById: req.user.id },
          include: {
              orderDetail: true, // ดึงข้อมูลจาก OrderDetail
          }
      });

      if (!order || !order.orderDetail) {
          return res.status(404).json({ message: "Order not found" });
      }

      // ส่งข้อมูลชื่อ, เบอร์โทร, และที่อยู่จาก OrderDetail
      res.json({
          name: order.orderDetail.name,
          phone: order.orderDetail.phone,
          address: order.orderDetail.address,
      });
  } catch (err) {
      console.log(err);
      res.status(500).json({ message: "Server Error" });
  }
};


exports.saveNameAndPhone = async (req, res) => {
  try {
      const { name, phone, address } = req.body; // เพิ่ม address ในการรับข้อมูลจาก body

      // ค้นหาคำสั่งซื้อที่เกี่ยวข้องกับผู้ใช้
      const order = await prisma.order.findFirst({
          where: { orderedById: req.user.id },
          include: {
              orderDetail: true, // ตรวจสอบว่าเรามี OrderDetail อยู่แล้วหรือไม่
          }
      });

      if (!order || !order.orderDetail) {
          return res.status(404).json({ message: "Order not found" });
      }

      // อัปเดตข้อมูลใน OrderDetail
      const updatedOrderDetail = await prisma.orderDetail.update({
          where: { orderId: order.id }, // ใช้ orderId เพื่อค้นหา OrderDetail
          data: { name, phone, address }, // อัปเดต name, phone, address
      });

      res.json({ message: "บันทึกข้อมูลสำเร็จ", updatedOrderDetail });
  } catch (err) {
      console.log(err);
      res.status(500).json({ message: "Server Error" });
  }
};


exports.currentUser = async (req, res) => {
  try {
    if (!req.user || !req.user.email) {
      return res.status(400).json({ message: "User not found in request" });
    }

    const user = await prisma.user.findFirst({
      where: { email: req.user.email },
      select: { 
        id: true, 
        name: true, 
        phone: true, 
        email: true, 
        role: true, 
        address: true,
        picture: true
      }
    });

    if (!user) return res.status(404).json({ message: "User not found in database" });

    const profileImageUrl = user.picture
      ? `http://localhost:5001/user/profile-image/${encodeURIComponent(user.picture)}`
      : null;

    // ส่ง user พร้อม URL ของรูป
    res.json({ user: { ...user, profileImageUrl } });

  } catch (err) {
    console.error("Error fetching current user:", err);
    res.status(500).json({ message: "Internal server error", error: err });
  }
};



//แก้ไขข้อมูลผู้ใช้
exports.updateUser = async (req, res) => {
  const { name, phone, address } = req.body; // ดึงข้อมูลจาก body (ที่ส่งมาจาก client)

  try {
    const user = await prisma.user.update({
      where: { email: req.user.email }, // ค้นหาผู้ใช้ตามอีเมล
      data: {
        name, // อัปเดตชื่อ
        phone, // อัปเดตเบอร์โทร
        address, // อัปเดตที่อยู่
      },
    });

    // ส่งข้อมูลที่อัปเดตกลับไป
    res.json({ message: "ข้อมูลอัปเดตสำเร็จ", user });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "เกิดข้อผิดพลาดในการอัปเดตข้อมูล" });
  }
};



exports.createOrderDetail = async (req, res) => {
  try {
    let { orderId, trackingNumber, shippingCompany, name, phone, address } = req.body;

    // ✅ ถ้าไม่ได้ส่ง orderId มา → ดึง orderId ล่าสุดจากตาราง Order
    if (!orderId) {
      const latestOrder = await prisma.order.findFirst({
        orderBy: { id: "desc" }, // ดึง order ล่าสุด
      });

      if (!latestOrder) {
        return res.status(400).json({ message: "No existing orders found" });
      }

      orderId = latestOrder.id; // ใช้ orderId ล่าสุด
    }

    // ✅ ตรวจสอบว่า orderDetail มีอยู่แล้วหรือไม่
    let existingOrderDetail = await prisma.orderDetail.findFirst({
      where: { orderId }
    });

    let result;
    if (existingOrderDetail) {
      // ✅ ถ้ามีอยู่แล้ว → อัปเดต
      result = await prisma.orderDetail.update({
        where: { id: existingOrderDetail.id },
        data: { trackingNumber, shippingCompany, name, phone, address }
      });
    } else {
      // ✅ ถ้ายังไม่มี → สร้างใหม่
      result = await prisma.orderDetail.create({
        data: { orderId, trackingNumber, shippingCompany, name, phone, address }
      });
    }

    res.status(200).json(result);
  } catch (error) {
    console.error("❌ Error creating/updating order detail:", error);
    res.status(500).json({ message: "Server Error" });
  }
};




//new code2
exports.getOrderDetailByOrderId = async (req, res) => {
  try {
    console.log("📌 [START] Fetching OrderDetail");

    const { orderId } = req.params;
    console.log("🔍 Received orderId:", orderId);

    // ตรวจสอบว่า orderId เป็นตัวเลขหรือไม่
    const parsedOrderId = parseInt(orderId);
    if (isNaN(parsedOrderId)) {
      console.log("❌ Invalid orderId format:", orderId);
      return res.status(400).json({ message: "Invalid orderId format" });
    }

    // ค้นหา OrderDetail ตาม orderId
    console.log("🔎 Searching for OrderDetail with orderId:", parsedOrderId);
    const orderDetail = await prisma.orderDetail.findUnique({
      where: { orderId: parsedOrderId }
    });

    if (!orderDetail) {
      console.log("⚠️ OrderDetail not found for orderId:", parsedOrderId);
      return res.status(404).json({ message: "OrderDetail not found" });
    }

    console.log("✅ OrderDetail found:", orderDetail);
    res.status(200).json(orderDetail);

  } catch (error) {
    console.error("❌ Error fetching order detail:", error);
    res.status(500).json({ message: "Server Error" });
  }
};





// controllers/user.js


exports.getOrderTracking = async (req, res) => {
  try {
    console.log("🔍 req.user:", req.user); // ✅ ตรวจสอบ user id
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized: ไม่มีข้อมูลผู้ใช้" });
    }

    const orders = await prisma.order.findMany({
      where: { orderedById: userId },
      include: { orderDetail: true },
    });

    if (!orders.length) {
      return res.status(404).json({ message: "ไม่พบคำสั่งซื้อของคุณ" });
    }

    const trackingInfo = orders.map(order => ({
      orderId: order.id,
      trackingNumber: order.orderDetail?.trackingNumber || "ยังไม่มีหมายเลข Tracking",
      shippingCompany: order.orderDetail?.shippingCompany || "ยังไม่มีบริษัทขนส่ง",
      address: order.orderDetail?.address || "ยังไม่มีที่อยู่",
      phone: order.orderDetail?.phone || "ยังไม่มีเบอร์โทร",
      name: order.orderDetail?.name || "ยังไม่มีชื่อผู้สั่งซื้อ"
    }));

    res.json(trackingInfo);
  } catch (err) {
    console.log("❌ Error in getOrderTracking:", err);
    res.status(500).json({ message: "เกิดข้อผิดพลาดจากเซิร์ฟเวอร์" });
  }
};


exports.sendMessage = async (req, res) => {
  try {
    // แปลง senderId, receiverId, conversationId, listingId เป็น Number
    const senderId = Number(req.user.id);
    const receiverId = Number(req.body.receiverId);
    const conversationId = Number(req.body.conversationId);
    const listingId = req.body.listingId ? Number(req.body.listingId) : null;
    const content = req.body.content || "";
    const images = req.files || [];

    if (!receiverId || !conversationId) {
      return res.status(400).json({ message: "ต้องกรอก receiverId และ conversationId" });
    }

    const message = await prisma.message.create({
      data: {
        senderId,
        receiverId,
        conversationId,
        content,
        listingId,
        images: images.length > 0
          ? {
              create: images.map((file) => ({
                url: file.filename,
                asset_id: uuidv4(),
                public_id: uuidv4(),
                secure_url: `http://localhost:5001/image/${encodeURIComponent(file.filename)}`
              })),
            }
          : undefined
      },
      include: {
        images: true,
        sender: { select: { id: true, name: true } },
        receiver: { select: { id: true, name: true } }
      }
    });

    res.json({ message: "ส่งข้อความสำเร็จ", data: message });
  } catch (err) {
    console.error("❌ Send message error:", err);
    res.status(500).json({ message: "เกิดข้อผิดพลาดจากเซิร์ฟเวอร์", error: err.message });
  }
};


// ดึงข้อความระหว่างผู้ใช้ 2 คน
exports.getMessagesWithUser = async (req, res) => {
  try {
    const currentUserId = Number(req.user.id);
    const conversationId = Number(req.query.conversationId); // รับจาก query
    const listingId = req.query.listingId ? Number(req.query.listingId) : null;

    if (!conversationId) {
      return res.status(400).json({ message: "conversationId ต้องระบุ" });
    }

    // สร้างเงื่อนไข where
    const whereCondition = {
      conversationId,
      ...(listingId && { listingId })
    };

    const messages = await prisma.message.findMany({
      where: whereCondition,
      include: {
        images: true,
        sender: { select: { id: true, name: true } },
        receiver: { select: { id: true, name: true } }
      },
      orderBy: { createdAt: "asc" }
    });

    // แปลง URL รูปภาพให้ frontend ใช้งานได้
    const messagesWithUrls = messages.map((msg) => ({
      ...msg,
      images: msg.images.map((img) => {
        const baseUrl = "http://localhost:5001/image";
        return {
          ...img,
          secure_url: img.secure_url || `${baseUrl}/${encodeURIComponent(img.url)}`,
          url: `${baseUrl}/${encodeURIComponent(img.url)}`
        };
      })
    }));

    res.json(messagesWithUrls);
  } catch (err) {
    console.error("❌ Get messages by conversation error:", err);
    res.status(500).json({ message: "เกิดข้อผิดพลาดจากเซิร์ฟเวอร์", error: err.message });
  }
};


// ดึงข้อความตาม tradeId
exports.getMessagesByTrade = async (req, res) => {
  try {
    const currentUserId = req.user.id; // user ที่ login
    const tradeId = Number(req.params.tradeId);

    if (!tradeId) {
      return res.status(400).json({ message: "tradeId ต้องระบุ" });
    }

    const messages = await prisma.message.findMany({
      where: { tradeId },
      include: {
        images: true, // ดึงรูปภาพ
        sender: {
          select: {
            id: true,
            name: true, // หรือฟิลด์อื่นที่ต้องการ
          }
        },
        receiver: {
          select: {
            id: true,
            name: true,
          }
        }
      },
      orderBy: { createdAt: "asc" }
    });

    // แปลง URL รูปให้ frontend ใช้งานได้
    const messagesWithUrls = messages.map((msg) => ({
      ...msg,
      images: msg.images.map(img => ({
        ...img,
        url: img.url ? `http://localhost:5001/image/${encodeURIComponent(img.url)}` : null,
        secure_url: img.secure_url || (img.url ? `http://localhost:5001/image/${encodeURIComponent(img.url)}` : null)
      }))
    }));

    res.json(messagesWithUrls);
  } catch (err) {
    console.error("❌ Get messages by trade error:", err);
    res.status(500).json({ message: "เกิดข้อผิดพลาดจากเซิร์ฟเวอร์" });
  }
};



// Mark ข้อความอ่านแล้ว
exports.markMessagesAsRead = async (req, res) => {
  try {
    const currentUserId = req.user.id;
    const otherUserId = Number(req.params.userId);

    const updated = await prisma.message.updateMany({
      where: {
        senderId: otherUserId,
        receiverId: currentUserId,
        read: false
      },
      data: { read: true }
    });

    res.json({ message: "ทำเครื่องหมายข้อความอ่านแล้ว", updatedCount: updated.count });
  } catch (err) {
    console.error("❌ Mark messages read error:", err);
    res.status(500).json({ message: "เกิดข้อผิดพลาดจากเซิร์ฟเวอร์" });
  }
};


// controllers/user.js

// ให้คะแนนผู้ใช้
exports.rateUser = async (req, res) => {
  try {
    const reviewerId = req.user.id; // ผู้ให้คะแนน
    const { revieweeId, tradeId, rating, comment } = req.body;

    if (!revieweeId || !rating) {
      return res.status(400).json({ message: "ต้องระบุผู้ถูกให้คะแนนและคะแนน" });
    }

    if (revieweeId === reviewerId) {
      return res.status(400).json({ message: "ไม่สามารถให้คะแนนตัวเองได้" });
    }

    // สร้างหรืออัปเดตคะแนน
    const userRating = await prisma.userRating.upsert({
      where: { reviewerId_revieweeId_tradeId: { reviewerId, revieweeId, tradeId: tradeId || null } },
      update: { rating, comment },
      create: { reviewerId, revieweeId, tradeId: tradeId || null, rating, comment }
    });

    res.json({ message: "ให้คะแนนผู้ใช้สำเร็จ", data: userRating });
  } catch (err) {
    console.error("❌ Rate user error:", err);
    res.status(500).json({ message: "เกิดข้อผิดพลาดจากเซิร์ฟเวอร์", error: err.message });
  }
};

// controllers/user.js

// รายงานผู้ใช้
exports.reportUser = async (req, res) => {
  try {
    const reporterId = req.user.id; // ผู้รายงาน
    const { reportedUserId, reason, details } = req.body;

    if (!reportedUserId || !reason) {
      return res.status(400).json({ message: "ต้องระบุผู้ถูกรายงานและเหตุผล" });
    }

    if (reportedUserId === reporterId) {
      return res.status(400).json({ message: "ไม่สามารถรายงานตัวเองได้" });
    }

    const report = await prisma.userReport.create({
      data: {
        reporterId,
        reportedUserId,
        reason,
        details
      }
    });

    res.json({ message: "รายงานผู้ใช้สำเร็จ", data: report });
  } catch (err) {
    console.error("❌ Report user error:", err);
    res.status(500).json({ message: "เกิดข้อผิดพลาดจากเซิร์ฟเวอร์", error: err.message });
  }
};


// controllers/user.js

exports.getUserRatings = async (req, res) => {
  try {
    const userId = Number(req.params.userId);

    // ดึงคะแนนทั้งหมดของผู้ใช้
    const ratings = await prisma.userRating.findMany({
      where: { revieweeId: userId }
    });

    if (ratings.length === 0) {
      return res.json({
        averageRating: 0,
        ratingCount: 0,
        ratings: []
      });
    }

    // แปลง RatingValue เป็นตัวเลข 1-5
    const ratingMap = { one: 1, two: 2, three: 3, four: 4, five: 5 };
    const numericRatings = ratings.map(r => ratingMap[r.rating]);

    const total = numericRatings.reduce((sum, val) => sum + val, 0);
    const average = total / numericRatings.length;

    res.json({
      averageRating: parseFloat(average.toFixed(2)),
      ratingCount: ratings.length,
      ratings // array ของ rating detail ทั้งหมด
    });
  } catch (err) {
    console.error("❌ Get user ratings error:", err);
    res.status(500).json({ message: "เกิดข้อผิดพลาดจากเซิร์ฟเวอร์", error: err.message });
  }
};


exports.getUserReports = async (req, res) => {
  try {
    const userId = Number(req.params.userId);

    const reports = await prisma.userReport.findMany({
      where: { reportedUserId: userId }
    });

    res.json({
      reportCount: reports.length,
      reports
    });
  } catch (err) {
    console.error("❌ Get user reports error:", err);
    res.status(500).json({ message: "เกิดข้อผิดพลาดจากเซิร์ฟเวอร์", error: err.message });
  }
};


exports.createTrade = async (req, res) => {
  try {
    console.log("📩 Trade Request Body:", req.body);
    console.log("🙋 Authenticated User:", req.user);

    const requesterId = req.user.id;
    const { responderId, listingId, appointment, location } = req.body;

    if (!responderId) {
      return res.status(400).json({ message: "ต้องระบุ responderId" });
    }

    const responder = await prisma.user.findUnique({
      where: { id: Number(responderId) }
    });
    if (!responder) return res.status(404).json({ message: "ไม่พบผู้รับเทรด" });

    if (!listingId) return res.status(400).json({ message: "ต้องระบุ listingId" });

    // 🔔 อัปเดต Listing.status เป็น pending
    await prisma.listing.update({
      where: { id: Number(listingId) },
      data: { status: "pending" }
    });

    // 📩 สร้าง trade แต่ยังไม่ยืนยัน (status = 'pending')
    const trade = await prisma.trade.create({
      data: {
        listingId: Number(listingId),
        requesterId,
        responderId: Number(responderId),
        status: "pending",  // รอผู้รับยืนยัน
        appointment: appointment ? new Date(appointment) : null,
        location: location || null
      },
      include: {
        requester: true,
        responder: true,
        listing: true
      }
    });

    console.log("⏳ Trade รอการยืนยัน:", trade.id);
    res.status(201).json({
      message: "สร้าง Trade รอการยืนยันจากผู้รับ",
      tradeId: trade.id,
      data: trade
    });

  } catch (err) {
    console.error("❌ Create Trade error:", err);
    res.status(500).json({ message: "เกิดข้อผิดพลาดจากเซิร์ฟเวอร์", error: err.message });
  }
};

