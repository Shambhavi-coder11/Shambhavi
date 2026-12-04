const express = require("express");
const {
  getHistory,
  getScanById,
  deleteScan,
} = require("../controllers/historyController");

const router = express.Router();

router.get("/", getHistory);
router.get("/:id", getScanById);
router.delete("/:id", deleteScan);

module.exports = router;
