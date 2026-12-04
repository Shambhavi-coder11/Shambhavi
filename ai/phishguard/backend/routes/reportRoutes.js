const express = require("express");
const {
  createReport,
  getReports,
  updateReportStatus,
} = require("../controllers/reportController");

const router = express.Router();

router.post("/", createReport);
router.get("/", getReports);
router.patch("/:id/status", updateReportStatus);

module.exports = router;
