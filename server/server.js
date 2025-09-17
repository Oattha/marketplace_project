// Step 1: Import modules
const express = require('express');
const app = express();
const morgan = require('morgan');
const { readdirSync } = require('fs');
const cors = require('cors');
const bodyParser = require('body-parser');
const session = require("express-session");
require('dotenv').config(); // โหลดค่าจาก .env (ต้องมาก่อนใช้ session)
const passport = require("./config/passport");
const authRoutes = require("./routes/auth");
const fs = require('fs');  // เพิ่มการ require โมดูล fs ที่นี่
const multer = require('multer');
const upload = multer({ dest: 'uploads/' });
const messageRoutes = require("./routes/messageRoutes");
const tradeRoutes = require('./routes/tradeRoutes');

const path = require('path');

// Middleware
app.use(morgan('dev'));
app.use(express.json({ limit: '20mb' })); // ใช้ Express JSON parser

// ใช้ body-parser เฉพาะ POST และ PUT เท่านั้น
app.use((req, res, next) => {
  if (req.method === 'POST' || req.method === 'PUT') {
    bodyParser.json()(req, res, next);
  } else {
    next();
  }
});

// ตั้งค่า CORS
const corsOptions = {
  origin: "http://localhost:5173", // อนุญาตให้ frontend เข้าถึงจากที่อยู่นี้
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: true,
};
app.use(cors(corsOptions));
app.options('*', cors(corsOptions)); // รองรับ OPTIONS request

app.use('/image', express.static('image')); // ให้ Express ให้บริการไฟล์ที่อัปโหลดจากโฟลเดอร์ uploads

app.use("/api/user", messageRoutes);

app.use('/api/trade', tradeRoutes); // ต้องตรงกับ /api/trade
// ตั้งค่า session middleware
app.use(
  session({
    secret: process.env.SESSION_SECRET, // ใช้ค่า .env
    resave: false,
    saveUninitialized: true,
    cookie: {
      secure: false,  // ใช้ secure: true ถ้าใช้ HTTPS
      httpOnly: true,
      sameSite: 'lax', // ตั้งค่า sameSite เป็น 'lax' หรือ 'strict'
    },
  })
);

// ตั้งค่า Passport Middleware
app.use(passport.initialize());
app.use(passport.session());


// โหลด Router อัตโนมัติจากโฟลเดอร์ routes
readdirSync('./routes').map((file) => {
  app.use('/api', require('./routes/' + file));
});

// ตรวจสอบว่าเซิร์ฟเวอร์ทำงานได้
app.get('/', (req, res) => {
  res.send('🚀 Server is running!');
});

// ใช้ Google Auth Routes
app.use("/auth", authRoutes);



// ให้ Express ให้บริการไฟล์จากโฟลเดอร์ image
app.use('/', express.static(path.join(__dirname, 'server/image')));
app.use('/', express.static(path.join(__dirname, '')));
// Serve folder uploads ผ่าน route /image
app.use("/image", express.static(path.join(__dirname, "uploads")));

app.get('/user/profile-image/:imageName', (req, res) => {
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
});
// Step 2: Start Server
const PORT = process.env.PORT || 5001;
app.listen(PORT, () => console.log(`🚀 Server is running on port ${PORT}`));
