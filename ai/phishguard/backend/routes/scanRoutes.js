const express = require("express");
const { scanUrl, getStats } = require("../controllers/scanController");

const router = express.Router();

router.post("/scan", scanUrl);
router.get("/stats", getStats);

module.exports = router;
