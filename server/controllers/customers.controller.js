
import { prisma } from "../config/database.js";

// ==========================================
// CREATE CUSTOMER
// ==========================================

export const createCustomer = async (req, res) => {
  try {
    const { shopId } = req.params;
    const { name, phone, email, address, note } = req.body;

    // Validate name
    if (!name || typeof name !== "string" || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "กรุณาระบุชื่อลูกค้า",
      });
    }

    // Validate optional fields
    const optionalFields = { phone, email, address, note };

    for (const [field, value] of Object.entries(optionalFields)) {
      if (value !== undefined && value !== null && typeof value !== "string") {
        return res.status(400).json({
          success: false,
          message: `ข้อมูล ${field} ต้องเป็นข้อความ`,
        });
      }
    }

    const normalizedEmail = email?.trim().toLowerCase() || null;

    if (
      normalizedEmail &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)
    ) {
      return res.status(400).json({
        success: false,
        message: "รูปแบบอีเมลไม่ถูกต้อง",
      });
    }

    // Check shop membership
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

    // Create customer
    const customer = await prisma.customer.create({
      data: {
        shopId,
        name: name.trim(),
        phone: phone?.trim() || null,
        email: normalizedEmail,
        address: address?.trim() || null,
        note: note?.trim() || null,
      },
    });

    return res.status(201).json({
      success: true,
      message: "เพิ่มข้อมูลลูกค้าสำเร็จ",
      data: {
        customer,
      },
    });
  } catch (error) {
    console.error("Create customer error:", error);

    return res.status(500).json({
      success: false,
      message: "เกิดข้อผิดพลาดในการเพิ่มข้อมูลลูกค้า",
    });
  }
};

// ==========================================
// GET CUSTOMERS
// ==========================================

export const getCustomers = async (req, res) => {
  try {
    const { shopId } = req.params;

    // Check shop membership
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

    // Get customers
    const customers = await prisma.customer.findMany({
      where: {
        shopId,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return res.status(200).json({
      success: true,
      message: "ดึงข้อมูลลูกค้าสำเร็จ",
      data: {
        customers,
      },
    });
  } catch (error) {
    console.error("Get customers error:", error);

    return res.status(500).json({
      success: false,
      message: "เกิดข้อผิดพลาดในการดึงข้อมูลลูกค้า",
    });
  }
};

// ==========================================
// GET CUSTOMER BY ID
// ==========================================

export const getCustomerById = async (req, res) => {
  try {
    const { shopId, customerId } = req.params;

    // Check shop membership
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

    // Find customer in this shop
    const customer = await prisma.customer.findFirst({
      where: {
        id: customerId,
        shopId,
      },
    });

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "ไม่พบข้อมูลลูกค้า",
      });
    }

    return res.status(200).json({
      success: true,
      message: "ดึงรายละเอียดลูกค้าสำเร็จ",
      data: {
        customer,
      },
    });
  } catch (error) {
    console.error("Get customer by ID error:", error);

    return res.status(500).json({
      success: false,
      message: "เกิดข้อผิดพลาดในการดึงรายละเอียดลูกค้า",
    });
  }
};

// ==========================================
// UPDATE CUSTOMER
// ==========================================

export const updateCustomer = async (req, res) => {
  try {
    const { shopId, customerId } = req.params;
    const { name, phone, email, address, note } = req.body;

    // Validate name
    if (!name || typeof name !== "string" || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "กรุณาระบุชื่อลูกค้า",
      });
    }

    // Validate optional fields
    const optionalFields = { phone, email, address, note };

    for (const [field, value] of Object.entries(optionalFields)) {
      if (value !== undefined && value !== null && typeof value !== "string") {
        return res.status(400).json({
          success: false,
          message: `ข้อมูล ${field} ต้องเป็นข้อความ`,
        });
      }
    }

    const normalizedEmail = email?.trim().toLowerCase() || null;

    if (
      normalizedEmail &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)
    ) {
      return res.status(400).json({
        success: false,
        message: "รูปแบบอีเมลไม่ถูกต้อง",
      });
    }

    // Check shop membership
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

    // Check customer belongs to this shop
    const existingCustomer = await prisma.customer.findFirst({
      where: {
        id: customerId,
        shopId,
      },
    });

    if (!existingCustomer) {
      return res.status(404).json({
        success: false,
        message: "ไม่พบข้อมูลลูกค้า",
      });
    }

    // Update customer
    const customer = await prisma.customer.update({
      where: {
        id: customerId,
      },
      data: {
        name: name.trim(),
        phone: phone?.trim() || null,
        email: normalizedEmail,
        address: address?.trim() || null,
        note: note?.trim() || null,
      },
    });

    return res.status(200).json({
      success: true,
      message: "แก้ไขข้อมูลลูกค้าสำเร็จ",
      data: {
        customer,
      },
    });
  } catch (error) {
    console.error("Update customer error:", error);

    return res.status(500).json({
      success: false,
      message: "เกิดข้อผิดพลาดในการแก้ไขข้อมูลลูกค้า",
    });
  }
};

// ==========================================
// DELETE CUSTOMER
// ==========================================

export const deleteCustomer = async (req, res) => {
  try {
    const { shopId, customerId } = req.params;

    // Check shop membership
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

    // Check customer belongs to this shop
    const existingCustomer = await prisma.customer.findFirst({
      where: {
        id: customerId,
        shopId,
      },
    });

    if (!existingCustomer) {
      return res.status(404).json({
        success: false,
        message: "ไม่พบข้อมูลลูกค้า",
      });
    }

    // Delete customer
    const customer = await prisma.customer.delete({
      where: {
        id: customerId,
      },
    });

    return res.status(200).json({
      success: true,
      message: "ลบข้อมูลลูกค้าสำเร็จ",
      data: {
        customer,
      },
    });
  } catch (error) {
    console.error("Delete customer error:", error);

    return res.status(500).json({
      success: false,
      message: "เกิดข้อผิดพลาดในการลบข้อมูลลูกค้า",
    });
  }
};
