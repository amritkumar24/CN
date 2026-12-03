const express = require("express");
const { listReportsByStatus } = require("../controllers/reportController");
const requireDoctor = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/:status", requireDoctor, listReportsByStatus);

module.exports = router;
