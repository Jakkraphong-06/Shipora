
import jwt from "jsonwebtoken";

export const authenticate = (req, res, next) => {
  try {
    // 1. รับ Token จาก Request Header
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "กรุณาเข้าสู่ระบบก่อนใช้งาน",
      });
    }

    // 2. แยก Token ออกจาก Bearer
    const token = authHeader.split(" ")[1];

    // 3. ตรวจสอบ JWT Secret
    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is not configured");
    }

    // 4. ตรวจสอบความถูกต้องของ Token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // 5. เก็บ User ID ไว้ใน Request
    req.user = {
      userId: decoded.userId,
    };

    // 6. ส่งต่อไปยัง Controller
    next();
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({
        success: false,
        message: "Token หมดอายุ กรุณาเข้าสู่ระบบใหม่",
      });
    }

    if (error.name === "JsonWebTokenError") {
      return res.status(401).json({
        success: false,
        message: "Token ไม่ถูกต้อง",
      });
    }

    console.error("Authentication error:", error);

    return res.status(500).json({
      success: false,
      message: "เกิดข้อผิดพลาดในการตรวจสอบตัวตน",
    });
  }
};
