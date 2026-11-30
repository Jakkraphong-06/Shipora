
import { prisma } from "../config/database.js";

// ==========================================
// TRACKING EVENT STATUS
// ==========================================

const TRACKING_STATUSES = [
  "PENDING",
  "PICKED_UP",
  "IN_TRANSIT",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
  "FAILED",
  "RETURNED",
];

// ==========================================
// CREATE TRACKING EVENT
// ==========================================

export const createTrackingEvent = async (req, res) => {
  try {
    const { shopId, orderId, shipmentId } = req.params;

    const {
      status,
      description,
      location,
    } = req.body;

    // 1. VALIDATE STATUS

    if (
      !status ||
      !TRACKING_STATUSES.includes(status)
    ) {
      return res.status(400).json({
        success: false,
        message: "กรุณาระบุสถานะการจัดส่งที่ถูกต้อง",
      });
    }

    // 2. VALIDATE DESCRIPTION

    if (
      description !== undefined &&
      (
        typeof description !== "string" ||
        !description.trim()
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "รายละเอียดเหตุการณ์ไม่ถูกต้อง",
      });
    }

    // 3. VALIDATE LOCATION

    if (
      location !== undefined &&
      (
        typeof location !== "string" ||
        !location.trim()
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "สถานที่ไม่ถูกต้อง",
      });
    }

    // 4. CHECK SHOP MEMBERSHIP

    const shopMember = await prisma.shopMember.findFirst({
      where: {
        shopId,
        userId: req.user.userId,
      },
    });

    if (!shopMember) {
      return res.status(404).json({
        success: false,
        message: "ไม่พบร้านค้าหรือคุณไม่มีสิทธิ์เข้าถึง",
      });
    }

    // 5. CHECK ORDER

    const order = await prisma.order.findFirst({
      where: {
        id: orderId,
        shopId,
      },
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "ไม่พบคำสั่งซื้อในร้านค้านี้",
      });
    }

    // 6. CHECK SHIPMENT

    const shipment = await prisma.shipment.findFirst({
      where: {
        id: shipmentId,
        orderId,
      },
    });

    if (!shipment) {
      return res.status(404).json({
        success: false,
        message: "ไม่พบข้อมูลการจัดส่ง",
      });
    }

    // 7. CREATE TRACKING EVENT AND UPDATE SHIPMENT

    const result = await prisma.$transaction(async (tx) => {
      const trackingEvent = await tx.trackingEvent.create({
        data: {
          shipmentId,
          status,
          description: description?.trim() || null,
          location: location?.trim() || null,
          eventAt: new Date(),
        },
      });

      const updateData = {
        status,
      };

      if (
        status === "PICKED_UP" &&
        !shipment.shippedAt
      ) {
        updateData.shippedAt = new Date();
      }

      if (
        status === "DELIVERED" &&
        !shipment.deliveredAt
      ) {
        updateData.deliveredAt = new Date();
      }

      await tx.shipment.update({
        where: {
          id: shipmentId,
        },
        data: updateData,
      });

      return trackingEvent;
    });

    // 8. RESPONSE

    return res.status(201).json({
      success: true,
      message: "เพิ่มประวัติการจัดส่งสำเร็จ",
      data: {
        trackingEvent: result,
      },
    });
  } catch (error) {
    console.error("Create tracking event error:", error);

    return res.status(500).json({
      success: false,
      message: "เกิดข้อผิดพลาดในการเพิ่มประวัติการจัดส่ง",
    });
  }
};

// ==========================================
// GET TRACKING EVENTS
// ==========================================

export const getTrackingEvents = async (req, res) => {
  try {
    const { shopId, orderId, shipmentId } = req.params;

    // 1. CHECK SHOP MEMBERSHIP

    const shopMember = await prisma.shopMember.findFirst({
      where: {
        shopId,
        userId: req.user.userId,
      },
    });

    if (!shopMember) {
      return res.status(404).json({
        success: false,
        message: "ไม่พบร้านค้าหรือคุณไม่มีสิทธิ์เข้าถึง",
      });
    }

    // 2. CHECK ORDER

    const order = await prisma.order.findFirst({
      where: {
        id: orderId,
        shopId,
      },
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "ไม่พบคำสั่งซื้อในร้านค้านี้",
      });
    }

    // 3. CHECK SHIPMENT

    const shipment = await prisma.shipment.findFirst({
      where: {
        id: shipmentId,
        orderId,
      },
    });

    if (!shipment) {
      return res.status(404).json({
        success: false,
        message: "ไม่พบข้อมูลการจัดส่ง",
      });
    }

    // 4. GET TRACKING EVENTS

    const trackingEvents = await prisma.trackingEvent.findMany({
      where: {
        shipmentId,
      },
      orderBy: {
        eventAt: "desc",
      },
    });

    // 5. RESPONSE

    return res.status(200).json({
      success: true,
      message: "ดึงประวัติการจัดส่งสำเร็จ",
      data: {
        shipment: {
          id: shipment.id,
          carrier: shipment.carrier,
          trackingNumber: shipment.trackingNumber,
          status: shipment.status,
        },
        total: trackingEvents.length,
        trackingEvents,
      },
    });
  } catch (error) {
    console.error("Get tracking events error:", error);

    return res.status(500).json({
      success: false,
      message: "เกิดข้อผิดพลาดในการดึงประวัติการจัดส่ง",
    });
  }
};
