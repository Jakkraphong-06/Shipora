
import { prisma } from "../config/database.js";

// ==========================================
// ORDER ENUMS
// ==========================================

const ORDER_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
];

const PAYMENT_STATUSES = [
  "UNPAID",
  "PENDING",
  "PAID",
  "REFUNDED",
];

// ==========================================
// MONEY HELPER
// ==========================================

const toMoneyString = (cents) => (cents / 100).toFixed(2);

const isValidMoney = (value) => {
  return (
    typeof value === "number" &&
    Number.isFinite(value) &&
    value >= 0 &&
    Number.isSafeInteger(Math.round(value * 100))
  );
};

// ==========================================
// CREATE ORDER
// ==========================================

export const createOrder = async (req, res) => {
  try {
    const { shopId } = req.params;

    const {
      orderNumber,
      customerId,
      recipientName,
      recipientPhone,
      shippingAddress,
      shippingFee = 0,
      discount = 0,
      note = null,
      source = null,
      items,
    } = req.body;

    // 1. VALIDATE REQUIRED FIELDS

    if (
      !orderNumber ||
      typeof orderNumber !== "string" ||
      !orderNumber.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "กรุณาระบุเลขที่คำสั่งซื้อ",
      });
    }

    if (
      !recipientName ||
      typeof recipientName !== "string" ||
      !recipientName.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "กรุณาระบุชื่อผู้รับสินค้า",
      });
    }

    if (
      !recipientPhone ||
      typeof recipientPhone !== "string" ||
      !recipientPhone.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "กรุณาระบุเบอร์โทรศัพท์ผู้รับ",
      });
    }

    if (
      !shippingAddress ||
      typeof shippingAddress !== "string" ||
      !shippingAddress.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "กรุณาระบุที่อยู่จัดส่ง",
      });
    }

    // 2. VALIDATE NOTE AND SOURCE

    if (
      note !== null &&
      typeof note !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "หมายเหตุต้องเป็นข้อความ",
      });
    }

    if (
      source !== null &&
      typeof source !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "แหล่งที่มาของคำสั่งซื้อต้องเป็นข้อความ",
      });
    }

    // 3. VALIDATE ITEMS

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "กรุณาระบุรายการสินค้าอย่างน้อย 1 รายการ",
      });
    }

    for (const item of items) {
      if (
        !item.productName ||
        typeof item.productName !== "string" ||
        !item.productName.trim()
      ) {
        return res.status(400).json({
          success: false,
          message: "กรุณาระบุชื่อสินค้า",
        });
      }

      if (
        !Number.isInteger(item.quantity) ||
        item.quantity <= 0
      ) {
        return res.status(400).json({
          success: false,
          message: "จำนวนสินค้าต้องเป็นจำนวนเต็มมากกว่า 0",
        });
      }

      if (!isValidMoney(item.unitPrice)) {
        return res.status(400).json({
          success: false,
          message: "ราคาสินค้าต้องเป็นตัวเลขตั้งแต่ 0 ขึ้นไป",
        });
      }

      if (
        item.sku !== undefined &&
        item.sku !== null &&
        typeof item.sku !== "string"
      ) {
        return res.status(400).json({
          success: false,
          message: "SKU ต้องเป็นข้อความ",
        });
      }
    }

    // 4. VALIDATE SHIPPING FEE AND DISCOUNT

    if (!isValidMoney(shippingFee)) {
      return res.status(400).json({
        success: false,
        message: "ค่าจัดส่งต้องเป็นตัวเลขตั้งแต่ 0 ขึ้นไป",
      });
    }

    if (!isValidMoney(discount)) {
      return res.status(400).json({
        success: false,
        message: "ส่วนลดต้องเป็นตัวเลขตั้งแต่ 0 ขึ้นไป",
      });
    }

    // 5. CHECK SHOP MEMBERSHIP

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

    // 6. CHECK CUSTOMER

    if (customerId !== undefined && customerId !== null) {
      if (
        typeof customerId !== "string" ||
        !customerId.trim()
      ) {
        return res.status(400).json({
          success: false,
          message: "รหัสลูกค้าไม่ถูกต้อง",
        });
      }

      const customer = await prisma.customer.findFirst({
        where: {
          id: customerId,
          shopId,
        },
      });

      if (!customer) {
        return res.status(404).json({
          success: false,
          message: "ไม่พบลูกค้าในร้านค้านี้",
        });
      }
    }

    // 7. CALCULATE ORDER TOTAL

    const subtotalCents = items.reduce((total, item) => {
      return total + Math.round(item.unitPrice * 100) * item.quantity;
    }, 0);

    const shippingFeeCents = Math.round(shippingFee * 100);
    const discountCents = Math.round(discount * 100);

    const totalCents =
      subtotalCents + shippingFeeCents - discountCents;

    if (
      !Number.isSafeInteger(subtotalCents) ||
      !Number.isSafeInteger(totalCents) ||
      totalCents < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "ยอดรวมคำสั่งซื้อไม่ถูกต้อง",
      });
    }

    // 8. CREATE ORDER

    const order = await prisma.order.create({
      data: {
        shopId,
        orderNumber: orderNumber.trim(),
        customerId: customerId || null,

        recipientName: recipientName.trim(),
        recipientPhone: recipientPhone.trim(),
        shippingAddress: shippingAddress.trim(),

        subtotal: toMoneyString(subtotalCents),
        shippingFee: toMoneyString(shippingFeeCents),
        discount: toMoneyString(discountCents),
        total: toMoneyString(totalCents),

        // บันทึกหมายเหตุและแหล่งที่มาของคำสั่งซื้อ
        note,
        source,

        items: {
          create: items.map((item) => ({
            productName: item.productName.trim(),
            sku: item.sku?.trim() || null,
            quantity: item.quantity,
            unitPrice: toMoneyString(
              Math.round(item.unitPrice * 100)
            ),
            lineTotal: toMoneyString(
              Math.round(item.unitPrice * 100) * item.quantity
            ),
          })),
        },
      },
      include: {
        items: true,
        customer: true,
      },
    });

    return res.status(201).json({
      success: true,
      message: "สร้างคำสั่งซื้อสำเร็จ",
      data: {
        order,
      },
    });
  } catch (error) {
    console.error("Create order error:", error);

    if (error.code === "P2002") {
      return res.status(409).json({
        success: false,
        message: "เลขที่คำสั่งซื้อนี้มีอยู่แล้ว",
      });
    }

    return res.status(500).json({
      success: false,
      message: "เกิดข้อผิดพลาดในการสร้างคำสั่งซื้อ",
    });
  }
};

// ==========================================
// GET ORDERS
// ==========================================

export const getOrders = async (req, res) => {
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

    const orders = await prisma.order.findMany({
      where: {
        shopId,
      },
      include: {
        items: true,
        customer: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return res.status(200).json({
      success: true,
      message: "ดึงรายการคำสั่งซื้อสำเร็จ",
      data: {
        total: orders.length,
        orders,
      },
    });
  } catch (error) {
    console.error("Get orders error:", error);

    return res.status(500).json({
      success: false,
      message: "เกิดข้อผิดพลาดในการดึงรายการคำสั่งซื้อ",
    });
  }
};

// ==========================================
// GET ORDER BY ID
// ==========================================

export const getOrderById = async (req, res) => {
  try {
    const { shopId, orderId } = req.params;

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

    const order = await prisma.order.findFirst({
      where: {
        id: orderId,
        shopId,
      },
      include: {
        items: true,
        customer: true,
        shipments: {
          include: {
            trackingEvents: {
              orderBy: {
                createdAt: "desc",
              },
            },
          },
        },
      },
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "ไม่พบข้อมูลคำสั่งซื้อ",
      });
    }

    return res.status(200).json({
      success: true,
      message: "ดึงรายละเอียดคำสั่งซื้อสำเร็จ",
      data: {
        order,
      },
    });
  } catch (error) {
    console.error("Get order by ID error:", error);

    return res.status(500).json({
      success: false,
      message: "เกิดข้อผิดพลาดในการดึงรายละเอียดคำสั่งซื้อ",
    });
  }
};

// ==========================================
// UPDATE ORDER
// ==========================================

export const updateOrder = async (req, res) => {
  try {
    const { shopId, orderId } = req.params;

    const {
      orderNumber,
      customerId,
      recipientName,
      recipientPhone,
      shippingAddress,
      shippingFee,
      discount,
      items,
      status,
      paymentStatus,
      note,
      source,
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

    // 2. FIND EXISTING ORDER

    const existingOrder = await prisma.order.findFirst({
      where: {
        id: orderId,
        shopId,
      },
      include: {
        items: true,
        shipments: true,
      },
    });

    if (!existingOrder) {
      return res.status(404).json({
        success: false,
        message: "ไม่พบข้อมูลคำสั่งซื้อ",
      });
    }

    // 3. VALIDATE ORDER NUMBER

    if (
      orderNumber !== undefined &&
      (
        typeof orderNumber !== "string" ||
        !orderNumber.trim()
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "เลขที่คำสั่งซื้อไม่ถูกต้อง",
      });
    }

    // 4. VALIDATE RECIPIENT INFORMATION

    if (
      recipientName !== undefined &&
      (
        typeof recipientName !== "string" ||
        !recipientName.trim()
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "ชื่อผู้รับสินค้าไม่ถูกต้อง",
      });
    }

    if (
      recipientPhone !== undefined &&
      (
        typeof recipientPhone !== "string" ||
        !recipientPhone.trim()
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "เบอร์โทรศัพท์ผู้รับไม่ถูกต้อง",
      });
    }

    if (
      shippingAddress !== undefined &&
      (
        typeof shippingAddress !== "string" ||
        !shippingAddress.trim()
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "ที่อยู่จัดส่งไม่ถูกต้อง",
      });
    }

    // 5. VALIDATE CUSTOMER

    if (customerId !== undefined && customerId !== null) {
      if (
        typeof customerId !== "string" ||
        !customerId.trim()
      ) {
        return res.status(400).json({
          success: false,
          message: "รหัสลูกค้าไม่ถูกต้อง",
        });
      }

      const customer = await prisma.customer.findFirst({
        where: {
          id: customerId,
          shopId,
        },
      });

      if (!customer) {
        return res.status(404).json({
          success: false,
          message: "ไม่พบลูกค้าในร้านค้านี้",
        });
      }
    }

    // 6. VALIDATE SHIPPING FEE AND DISCOUNT

    if (
      shippingFee !== undefined &&
      !isValidMoney(shippingFee)
    ) {
      return res.status(400).json({
        success: false,
        message: "ค่าจัดส่งต้องเป็นตัวเลขตั้งแต่ 0 ขึ้นไป",
      });
    }

    if (
      discount !== undefined &&
      !isValidMoney(discount)
    ) {
      return res.status(400).json({
        success: false,
        message: "ส่วนลดต้องเป็นตัวเลขตั้งแต่ 0 ขึ้นไป",
      });
    }

    // 7. VALIDATE ORDER STATUS

    if (
      status !== undefined &&
      !ORDER_STATUSES.includes(status)
    ) {
      return res.status(400).json({
        success: false,
        message: "สถานะคำสั่งซื้อไม่ถูกต้อง",
      });
    }

    if (
      paymentStatus !== undefined &&
      !PAYMENT_STATUSES.includes(paymentStatus)
    ) {
      return res.status(400).json({
        success: false,
        message: "สถานะการชำระเงินไม่ถูกต้อง",
      });
    }

    // 8. VALIDATE NOTE AND SOURCE

    if (
      note !== undefined &&
      note !== null &&
      typeof note !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "หมายเหตุต้องเป็นข้อความ",
      });
    }

    if (
      source !== undefined &&
      source !== null &&
      typeof source !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "แหล่งที่มาของคำสั่งซื้อต้องเป็นข้อความ",
      });
    }

    // 9. VALIDATE ITEMS

    if (items !== undefined) {
      if (!Array.isArray(items) || items.length === 0) {
        return res.status(400).json({
          success: false,
          message: "ต้องมีรายการสินค้าอย่างน้อย 1 รายการ",
        });
      }

      if (existingOrder.shipments.length > 0) {
        return res.status(409).json({
          success: false,
          message: "ไม่สามารถแก้ไขรายการสินค้าได้ เนื่องจากคำสั่งซื้อนี้มีข้อมูลการจัดส่งแล้ว",
        });
      }

      for (const item of items) {
        if (
          !item.productName ||
          typeof item.productName !== "string" ||
          !item.productName.trim()
        ) {
          return res.status(400).json({
            success: false,
            message: "กรุณาระบุชื่อสินค้า",
          });
        }

        if (
          !Number.isInteger(item.quantity) ||
          item.quantity <= 0
        ) {
          return res.status(400).json({
            success: false,
            message: "จำนวนสินค้าต้องเป็นจำนวนเต็มมากกว่า 0",
          });
        }

        if (!isValidMoney(item.unitPrice)) {
          return res.status(400).json({
            success: false,
            message: "ราคาสินค้าต้องเป็นตัวเลขตั้งแต่ 0 ขึ้นไป",
          });
        }

        if (
          item.sku !== undefined &&
          item.sku !== null &&
          typeof item.sku !== "string"
        ) {
          return res.status(400).json({
            success: false,
            message: "SKU ต้องเป็นข้อความ",
          });
        }
      }
    }

    // 10. CALCULATE NEW TOTAL

    const subtotalCents = items !== undefined
      ? items.reduce((total, item) => {
          return (
            total +
            Math.round(item.unitPrice * 100) * item.quantity
          );
        }, 0)
      : Math.round(Number(existingOrder.subtotal) * 100);

    const shippingFeeCents = Math.round(
      (shippingFee !== undefined
        ? shippingFee
        : Number(existingOrder.shippingFee)) * 100
    );

    const discountCents = Math.round(
      (discount !== undefined
        ? discount
        : Number(existingOrder.discount)) * 100
    );

    const totalCents =
      subtotalCents + shippingFeeCents - discountCents;

    if (
      !Number.isSafeInteger(subtotalCents) ||
      !Number.isSafeInteger(totalCents) ||
      totalCents < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "ยอดรวมคำสั่งซื้อไม่ถูกต้อง",
      });
    }

    // 11. PREPARE UPDATE DATA

    const updateData = {
      subtotal: toMoneyString(subtotalCents),
      shippingFee: toMoneyString(shippingFeeCents),
      discount: toMoneyString(discountCents),
      total: toMoneyString(totalCents),
    };

    if (orderNumber !== undefined) {
      updateData.orderNumber = orderNumber.trim();
    }

    if (customerId !== undefined) {
      updateData.customerId = customerId || null;
    }

    if (recipientName !== undefined) {
      updateData.recipientName = recipientName.trim();
    }

    if (recipientPhone !== undefined) {
      updateData.recipientPhone = recipientPhone.trim();
    }

    if (shippingAddress !== undefined) {
      updateData.shippingAddress = shippingAddress.trim();
    }

    if (status !== undefined) {
      updateData.status = status;
    }

    if (paymentStatus !== undefined) {
      updateData.paymentStatus = paymentStatus;
    }

    if (note !== undefined) {
      updateData.note = note;
    }

    if (source !== undefined) {
      updateData.source = source;
    }

    // 12. UPDATE ORDER USING TRANSACTION

    const updatedOrder = await prisma.$transaction(async (tx) => {
      const data = { ...updateData };

      if (items !== undefined) {
        data.items = {
          deleteMany: {},
          create: items.map((item) => ({
            productName: item.productName.trim(),
            sku: item.sku?.trim() || null,
            quantity: item.quantity,
            unitPrice: toMoneyString(
              Math.round(item.unitPrice * 100)
            ),
            lineTotal: toMoneyString(
              Math.round(item.unitPrice * 100) * item.quantity
            ),
          })),
        };
      }

      return await tx.order.update({
        where: {
          id: orderId,
        },
        data,
        include: {
          items: true,
          customer: true,
          shipments: {
            include: {
              trackingEvents: {
                orderBy: {
                  createdAt: "desc",
                },
              },
            },
          },
        },
      });
    });

    return res.status(200).json({
      success: true,
      message: "แก้ไขคำสั่งซื้อสำเร็จ",
      data: {
        order: updatedOrder,
      },
    });
  } catch (error) {
    console.error("Update order error:", error);

    if (error.code === "P2002") {
      return res.status(409).json({
        success: false,
        message: "เลขที่คำสั่งซื้อนี้มีอยู่แล้ว",
      });
    }

    return res.status(500).json({
      success: false,
      message: "เกิดข้อผิดพลาดในการแก้ไขคำสั่งซื้อ",
    });
  }
};

// ==========================================
// DELETE ORDER
// ==========================================

export const deleteOrder = async (req, res) => {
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

    // 2. FIND EXISTING ORDER

    const order = await prisma.order.findFirst({
      where: {
        id: orderId,
        shopId,
      },
      include: {
        shipments: true,
      },
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "ไม่พบข้อมูลคำสั่งซื้อ",
      });
    }

    // 3. CHECK SHIPMENT

    if (order.shipments.length > 0) {
      return res.status(409).json({
        success: false,
        message: "ไม่สามารถลบคำสั่งซื้อได้ เนื่องจากมีข้อมูลการจัดส่งแล้ว",
      });
    }

    // 4. DELETE ORDER

    await prisma.order.delete({
      where: {
        id: orderId,
      },
    });

    return res.status(200).json({
      success: true,
      message: "ลบคำสั่งซื้อสำเร็จ",
      data: {
        orderId,
        orderNumber: order.orderNumber,
      },
    });
  } catch (error) {
    console.error("Delete order error:", error);

    return res.status(500).json({
      success: false,
      message: "เกิดข้อผิดพลาดในการลบคำสั่งซื้อ",
    });
  }
};
