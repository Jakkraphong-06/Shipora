
import { prisma } from "../config/database.js";

// ==========================================
// SHIPMENT STATUS
// ==========================================

const SHIPMENT_STATUSES = [
  "PENDING",
  "PICKED_UP",
  "IN_TRANSIT",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
  "FAILED",
  "RETURNED",
];

// ==========================================
// GET SHOP SHIPMENTS
// ==========================================

export const getShopShipments = async (req, res) => {
  try {
    const { shopId } = req.params;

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

    const shipments = await prisma.shipment.findMany({
      where: {
        order: {
          is: {
            shopId,
          },
        },
      },
      include: {
        order: {
          select: {
            orderNumber: true,
            recipientName: true,
            recipientPhone: true,
            shippingAddress: true,
            customer: {
              select: {
                email: true,
                address: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return res.status(200).json({
      success: true,
      message: "ดึงรายการจัดส่งสำเร็จ",
      data: {
        total: shipments.length,
        shipments,
      },
    });
  } catch (error) {
    console.error("Get shop shipments error:", error);

    return res.status(500).json({
      success: false,
      message: "เกิดข้อผิดพลาดในการดึงรายการจัดส่ง",
    });
  }
};

// ==========================================
// CREATE SHIPMENT
// ==========================================

export const createShipment = async (req, res) => {
  try {
    const { shopId, orderId } = req.params;
    const { carrier, trackingNumber } = req.body;

    // 1. VALIDATE REQUIRED FIELDS

    if (
      !carrier ||
      typeof carrier !== "string" ||
      !carrier.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "กรุณาระบุบริษัทขนส่ง",
      });
    }

    if (
      !trackingNumber ||
      typeof trackingNumber !== "string" ||
      !trackingNumber.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "กรุณาระบุเลขพัสดุ",
      });
    }

    // 2. CHECK SHOP MEMBERSHIP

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

    // 3. CHECK ORDER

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

    // 4. CREATE SHIPMENT

    const shipment = await prisma.shipment.create({
      data: {
        orderId,
        carrier: carrier.trim(),
        trackingNumber: trackingNumber.trim(),
      },
      include: {
        order: true,
        trackingEvents: true,
      },
    });

    // 5. RESPONSE

    return res.status(201).json({
      success: true,
      message: "สร้างข้อมูลการจัดส่งสำเร็จ",
      data: {
        shipment,
      },
    });
  } catch (error) {
    console.error("Create shipment error:", error);

    return res.status(500).json({
      success: false,
      message: "เกิดข้อผิดพลาดในการสร้างข้อมูลการจัดส่ง",
    });
  }
};

// ==========================================
// GET SHIPMENTS
// ==========================================

export const getShipments = async (req, res) => {
  try {
    const { shopId, orderId } = req.params;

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

    // 3. GET SHIPMENTS

    const shipments = await prisma.shipment.findMany({
      where: {
        orderId,
      },
      include: {
        trackingEvents: {
          orderBy: {
            eventAt: "desc",
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    // 4. RESPONSE

    return res.status(200).json({
      success: true,
      message: "ดึงรายการจัดส่งสำเร็จ",
      data: {
        total: shipments.length,
        shipments,
      },
    });
  } catch (error) {
    console.error("Get shipments error:", error);

    return res.status(500).json({
      success: false,
      message: "เกิดข้อผิดพลาดในการดึงรายการจัดส่ง",
    });
  }
};

// ==========================================
// GET SHIPMENT BY ID
// ==========================================

export const getShipmentById = async (req, res) => {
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

    // 3. GET SHIPMENT

    const shipment = await prisma.shipment.findFirst({
      where: {
        id: shipmentId,
        orderId,
      },
      include: {
        order: {
          include: {
            customer: true,
            items: true,
          },
        },
        trackingEvents: {
          orderBy: {
            eventAt: "desc",
          },
        },
      },
    });

    if (!shipment) {
      return res.status(404).json({
        success: false,
        message: "ไม่พบข้อมูลการจัดส่ง",
      });
    }

    // 4. RESPONSE

    return res.status(200).json({
      success: true,
      message: "ดึงรายละเอียดการจัดส่งสำเร็จ",
      data: {
        shipment,
      },
    });
  } catch (error) {
    console.error("Get shipment by ID error:", error);

    return res.status(500).json({
      success: false,
      message: "เกิดข้อผิดพลาดในการดึงรายละเอียดการจัดส่ง",
    });
  }
};

// ==========================================
// UPDATE SHIPMENT
// ==========================================

export const updateShipment = async (req, res) => {
  try {
    const { shopId, orderId, shipmentId } = req.params;

    const {
      carrier,
      trackingNumber,
      status,
    } = req.body;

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

    // 3. FIND SHIPMENT

    const existingShipment = await prisma.shipment.findFirst({
      where: {
        id: shipmentId,
        orderId,
      },
    });

    if (!existingShipment) {
      return res.status(404).json({
        success: false,
        message: "ไม่พบข้อมูลการจัดส่ง",
      });
    }

    // 4. VALIDATE CARRIER

    if (
      carrier !== undefined &&
      (
        typeof carrier !== "string" ||
        !carrier.trim()
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "ชื่อบริษัทขนส่งไม่ถูกต้อง",
      });
    }

    // 5. VALIDATE TRACKING NUMBER

    if (
      trackingNumber !== undefined &&
      (
        typeof trackingNumber !== "string" ||
        !trackingNumber.trim()
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "เลขพัสดุไม่ถูกต้อง",
      });
    }

    // 6. VALIDATE STATUS

    if (
      status !== undefined &&
      !SHIPMENT_STATUSES.includes(status)
    ) {
      return res.status(400).json({
        success: false,
        message: "สถานะการจัดส่งไม่ถูกต้อง",
      });
    }

    // 7. PREPARE UPDATE DATA

    const updateData = {};

    if (carrier !== undefined) {
      updateData.carrier = carrier.trim();
    }

    if (trackingNumber !== undefined) {
      updateData.trackingNumber = trackingNumber.trim();
    }

    if (status !== undefined) {
      updateData.status = status;

      if (
        status === "PICKED_UP" &&
        !existingShipment.shippedAt
      ) {
        updateData.shippedAt = new Date();
      }

      if (
        status === "DELIVERED" &&
        !existingShipment.deliveredAt
      ) {
        updateData.deliveredAt = new Date();
      }
    }

    // 8. UPDATE SHIPMENT

    const shipment = await prisma.shipment.update({
      where: {
        id: shipmentId,
      },
      data: updateData,
      include: {
        order: true,
        trackingEvents: {
          orderBy: {
            eventAt: "desc",
          },
        },
      },
    });

    // 9. RESPONSE

    return res.status(200).json({
      success: true,
      message: "แก้ไขข้อมูลการจัดส่งสำเร็จ",
      data: {
        shipment,
      },
    });
  } catch (error) {
    console.error("Update shipment error:", error);

    return res.status(500).json({
      success: false,
      message: "เกิดข้อผิดพลาดในการแก้ไขข้อมูลการจัดส่ง",
    });
  }
};

// ==========================================
// DELETE SHIPMENT
// ==========================================

export const deleteShipment = async (req, res) => {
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

    // 3. FIND SHIPMENT

    const shipment = await prisma.shipment.findFirst({
      where: {
        id: shipmentId,
        orderId,
      },
      include: {
        _count: {
          select: {
            trackingEvents: true,
          },
        },
      },
    });

    if (!shipment) {
      return res.status(404).json({
        success: false,
        message: "ไม่พบข้อมูลการจัดส่ง",
      });
    }

    // 4. CHECK TRACKING EVENTS

    if (shipment._count.trackingEvents > 0) {
      return res.status(409).json({
        success: false,
        message: "ไม่สามารถลบข้อมูลการจัดส่งที่มีประวัติ Tracking แล้วได้",
      });
    }

    // 5. DELETE SHIPMENT

    await prisma.shipment.delete({
      where: {
        id: shipmentId,
      },
    });

    // 6. RESPONSE

    return res.status(200).json({
      success: true,
      message: "ลบข้อมูลการจัดส่งสำเร็จ",
      data: {
        shipmentId: shipment.id,
        trackingNumber: shipment.trackingNumber,
      },
    });
  } catch (error) {
    console.error("Delete shipment error:", error);

    return res.status(500).json({
      success: false,
      message: "เกิดข้อผิดพลาดในการลบข้อมูลการจัดส่ง",
    });
  }
};
