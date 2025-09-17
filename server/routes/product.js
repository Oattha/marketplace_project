const express = require('express')
const router = express.Router()
// Controllers
const { create,
    list,
    read,
    update,
    remove,
    listby,
    searchFilters,
    createImages,
    removeImage,
    getProductById,
    createListing,
    listByOwner,
    getProductFull,
    updateProductByOwner
} = require('../controllers/product')
const { authCheck, adminCheck } = require('../middlewares/authCheck')
// @ENDPOINT http://localhost:5001/api/product
router.post('/product', authCheck, create) // ✅ เพิ่ม authCheck
router.get('/products/:count', list)

router.put('/product/:id', update)
router.delete('/product/:id', remove)
router.post('/productby', listby)
router.post('/search/filters', searchFilters)

router.post("/images", authCheck, createImages);
router.post("/removeimages", authCheck, removeImage);

router.get("/product/owner", authCheck, listByOwner);
router.get('/product/:id', getProductById); // เพิ่มเส้นทางดึงข้อมูลสินค้ารายตัว

// สร้าง Listing ใหม่
router.post("/listing", authCheck, createListing);

// GET Product พร้อม Listing + Trade
router.get("/product/:id/full", authCheck, getProductFull);

// ✅ ให้ user ที่เป็นเจ้าของสินค้านั้นแก้ไขเองได้
router.put("/product/:id", authCheck, updateProductByOwner);

module.exports = router