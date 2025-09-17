const express = require("express");
const router = express.Router();
const { createListing, updateListing } = require("../controllers/listing");
const { authCheck } = require("../middlewares/authCheck");

// CREATE Listing
router.post("/listing", authCheck, createListing);

// UPDATE Listing
router.put("/listing/:id", authCheck, updateListing);

module.exports = router;
