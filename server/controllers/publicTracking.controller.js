
import { prisma } from "../config/database.js";

// ==========================================
// PUBLIC TRACKING
// ==========================================

export const getPublicTracking = async (req, res) => {
  try {
    const trackingNumber = req.params.trackingNumber?.trim();

    // 1. VALIDATE TRACKING NUMBER

    if (
      !trackingNumber ||
      trackingNumber.length > 100
    ) {
      return res.status(400).json({
        success: false,
        message: "กรุณาระบุเลขพัสดุให้ถูกต้อง",
      });
    }

    // 2. FIND SHIPMENT

    const shipment = await prisma.shipment.findFirst({
      where: {
        trackingNumber,
      },
      select: {
        id: true,
        carrier: true,
        trackingNumber: true,
        status: true,
        shippedAt: true,
        deliveredAt: true,
        createdAt: true,

        trackingEvents: {
          orderBy: {
            eventAt: "desc",
          },
          select: {
            status: true,
            description: true,
            location: true,
            eventAt: true,
          },
        },
      },
    });

    // 3. CHECK SHIPMENT

    if (!shipment) {
      return res.status(404).json({
        success: false,
        message: "ไม่พบข้อมูลพัสดุ กรุณาตรวจสอบเลขพัสดุอีกครั้ง",
      });
    }

    // 4. RESPONSE

    return res.status(200).json({
      success: true,
      message: "ตรวจสอบสถานะพัสดุสำเร็จ",
      data: {
        shipment: {
          carrier: shipment.carrier,
          trackingNumber: shipment.trackingNumber,
          status: shipment.status,
          shippedAt: shipment.shippedAt,
          deliveredAt: shipment.deliveredAt,
          createdAt: shipment.createdAt,
        },
        total: shipment.trackingEvents.length,
        trackingEvents: shipment.trackingEvents,
      },
    });
  } catch (error) {
    console.error("Public tracking error:", error);

    return res.status(500).json({
      success: false,
      message: "เกิดข้อผิดพลาดในการตรวจสอบสถานะพัสดุ",
    });
  }
};
