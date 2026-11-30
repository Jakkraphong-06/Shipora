
import express from "express";

import {
  getPublicTracking,
} from "../controllers/publicTracking.controller.js";

const router = express.Router();

// PUBLIC TRACKING
// ไม่ต้องใช้ Authentication

router.get("/:trackingNumber", getPublicTracking);

export default router;
