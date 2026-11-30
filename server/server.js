
import "dotenv/config";

import express from "express";
import cors from "cors";

import { prisma } from "./config/database.js";
import authRoutes from "./routes/auth.routes.js";
import shopRoutes from "./routes/shops.routes.js";
import publicTrackingRoutes from "./routes/publicTracking.routes.js";

const app = express();

// ==========================================
// APP CONFIGURATION
// ==========================================

// ปิด ETag เพื่อป้องกัน API ตอบกลับ 304 จาก Cache
app.disable("etag");

// Middleware
app.use(cors());
app.use(express.json());

// ==========================================
// API ROUTES
// ==========================================

app.use("/api/auth", authRoutes);
app.use("/api/shops", shopRoutes);
app.use("/api/tracking", publicTrackingRoutes);

// ==========================================
// HEALTH CHECK API
// ==========================================

app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Shipora API is running",
  });
});

// ==========================================
// DATABASE TEST API
// ==========================================

app.get("/api/test-db", async (req, res) => {
  try {
    const userCount = await prisma.user.count();

    res.status(200).json({
      success: true,
      message: "Database connected successfully",
      data: {
        users: userCount,
      },
    });
  } catch (error) {
    console.error("Database error:", error);

    res.status(500).json({
      success: false,
      message: "Database connection failed",
    });
  }
});

// ==========================================
// START SERVER
// ==========================================

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Shipora API running at http://localhost:${PORT}`);
});
