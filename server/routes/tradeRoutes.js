const express = require('express');
const router = express.Router();
const { authCheck } = require("../middlewares/authCheck");
const { createTrade, completeTrade } = require('../controllers/tradeController');

// สร้าง Trade
router.post("/", authCheck, createTrade);

// ยืนยันเทรดสำเร็จ
router.post("/:tradeId/complete", authCheck, completeTrade);

module.exports = router;
