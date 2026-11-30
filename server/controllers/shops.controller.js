
import { randomUUID } from "node:crypto";
import { prisma } from "../config/database.js";

// ==========================================
// CREATE SHOP
// POST /api/shops
// ==========================================
export const createShop = async (req, res) => {
  try {
    const {
      name,
      description,
      phone,
      email,
      address,
    } = req.body;

    if (!name || typeof name !== "string" || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "กรุณาระบุชื่อร้านค้า",
      });
    }

    if (name.trim().length > 150) {
      return res.status(400).json({
        success: false,
        message: "ชื่อร้านค้าต้องไม่เกิน 150 ตัวอักษร",
      });
    }

    const optionalFields = {
      description,
      phone,
      email,
      address,
    };

    for (const [field, value] of Object.entries(optionalFields)) {
      if (value !== undefined && value !== null && typeof value !== "string") {
        return res.status(400).json({
          success: false,
          message: `ข้อมูล ${field} ต้องเป็นข้อความ`,
        });
      }
    }

    const normalizedEmail =
      typeof email === "string" ? email.trim().toLowerCase() : "";

    if (
      normalizedEmail &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)
    ) {
      return res.status(400).json({
        success: false,
        message: "รูปแบบอีเมลไม่ถูกต้อง",
      });
    }

    const slug =
      `${name.trim()}-${randomUUID().slice(0, 8)}`
        .toLowerCase()
        .replace(/[^a-z0-9ก-๙]+/g, "-");

    const shop = await prisma.shop.create({
      data: {
        name: name.trim(),
        slug,
        description: description?.trim() || null,
        phone: phone?.trim() || null,
        email: normalizedEmail || null,
        address: address?.trim() || null,

        members: {
          create: {
            userId: req.user.userId,
            role: "OWNER",
          },
        },
      },
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
        phone: true,
        email: true,
        address: true,
        createdAt: true,
        members: {
          select: {
            userId: true,
            role: true,
            joinedAt: true,
          },
        },
      },
    });

    return res.status(201).json({
      success: true,
      message: "สร้างร้านค้าสำเร็จ",
      data: {
        shop,
      },
    });
  } catch (error) {
    console.error("Create shop error:", error);

    return res.status(500).json({
      success: false,
      message: "เกิดข้อผิดพลาดในการสร้างร้านค้า",
    });
  }
};

// ==========================================
// GET MY SHOPS
// GET /api/shops
// ==========================================
export const getMyShops = async (req, res) => {
  try {
    const memberships = await prisma.shopMember.findMany({
      where: {
        userId: req.user.userId,
      },
      include: {
        shop: {
          select: {
            id: true,
            name: true,
            slug: true,
            description: true,
            phone: true,
            email: true,
            address: true,
            createdAt: true,
            updatedAt: true,
          },
        },
      },
      orderBy: {
        joinedAt: "desc",
      },
    });

    const shops = memberships.map((membership) => ({
      ...membership.shop,
      role: membership.role,
      joinedAt: membership.joinedAt,
    }));

    return res.status(200).json({
      success: true,
      message: "ดึงข้อมูลร้านค้าสำเร็จ",
      data: {
        total: shops.length,
        shops,
      },
    });
  } catch (error) {
    console.error("Get my shops error:", error);

    return res.status(500).json({
      success: false,
      message: "เกิดข้อผิดพลาดในการดึงข้อมูลร้านค้า",
    });
  }
};

// ==========================================
// GET SHOP BY ID
// GET /api/shops/:id
// ==========================================
export const getShopById = async (req, res) => {
  try {
    const { id } = req.params;

    const shop = await prisma.shop.findFirst({
      where: {
        id,
        members: {
          some: {
            userId: req.user.userId,
          },
        },
      },
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
        phone: true,
        email: true,
        address: true,
        createdAt: true,
        updatedAt: true,
        members: {
          select: {
            userId: true,
            role: true,
            joinedAt: true,
          },
        },
      },
    });

    if (!shop) {
      return res.status(404).json({
        success: false,
        message: "ไม่พบร้านค้าหรือคุณไม่มีสิทธิ์เข้าถึง",
      });
    }

    return res.status(200).json({
      success: true,
      message: "ดึงรายละเอียดร้านค้าสำเร็จ",
      data: {
        shop,
      },
    });
  } catch (error) {
    console.error("Get shop error:", error);

    return res.status(500).json({
      success: false,
      message: "เกิดข้อผิดพลาดในการดึงรายละเอียดร้านค้า",
    });
  }
};

// ==========================================
// UPDATE SHOP
// PUT /api/shops/:id
// ==========================================
export const updateShop = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      name,
      description,
      phone,
      email,
      address,
    } = req.body;

    const allowedFields = [
      "name",
      "description",
      "phone",
      "email",
      "address",
    ];

    const hasUpdateField = allowedFields.some((field) =>
      Object.prototype.hasOwnProperty.call(req.body, field)
    );

    if (!hasUpdateField) {
      return res.status(400).json({
        success: false,
        message: "กรุณาระบุข้อมูลที่ต้องการแก้ไข",
      });
    }

    const optionalFields = {
      description,
      phone,
      email,
      address,
    };

    for (const [field, value] of Object.entries(optionalFields)) {
      if (value !== undefined && value !== null && typeof value !== "string") {
        return res.status(400).json({
          success: false,
          message: `ข้อมูล ${field} ต้องเป็นข้อความ`,
        });
      }
    }

    if (name !== undefined) {
      if (typeof name !== "string" || !name.trim()) {
        return res.status(400).json({
          success: false,
          message: "ชื่อร้านค้าต้องไม่เป็นค่าว่าง",
        });
      }

      if (name.trim().length > 150) {
        return res.status(400).json({
          success: false,
          message: "ชื่อร้านค้าต้องไม่เกิน 150 ตัวอักษร",
        });
      }
    }

    const normalizedEmail =
      typeof email === "string" ? email.trim().toLowerCase() : "";

    if (
      normalizedEmail &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)
    ) {
      return res.status(400).json({
        success: false,
        message: "รูปแบบอีเมลไม่ถูกต้อง",
      });
    }

    // ตรวจสอบสมาชิกและสิทธิ์
    const membership = await prisma.shopMember.findFirst({
      where: {
        shopId: id,
        userId: req.user.userId,
      },
      select: {
        role: true,
      },
    });

    if (!membership) {
      return res.status(404).json({
        success: false,
        message: "ไม่พบร้านค้าหรือคุณไม่มีสิทธิ์เข้าถึง",
      });
    }

    if (!["OWNER", "ADMIN"].includes(membership.role)) {
      return res.status(403).json({
        success: false,
        message: "คุณไม่มีสิทธิ์แก้ไขข้อมูลร้านค้า",
      });
    }

    const data = {};

    if (name !== undefined) {
      data.name = name.trim();
    }

    if (description !== undefined) {
      data.description = description.trim() || null;
    }

    if (phone !== undefined) {
      data.phone = phone.trim() || null;
    }

    if (email !== undefined) {
      data.email = normalizedEmail || null;
    }

    if (address !== undefined) {
      data.address = address.trim() || null;
    }

    const shop = await prisma.shop.update({
      where: {
        id,
      },
      data,
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
        phone: true,
        email: true,
        address: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return res.status(200).json({
      success: true,
      message: "แก้ไขข้อมูลร้านค้าสำเร็จ",
      data: {
        shop,
      },
    });
  } catch (error) {
    console.error("Update shop error:", error);

    return res.status(500).json({
      success: false,
      message: "เกิดข้อผิดพลาดในการแก้ไขข้อมูลร้านค้า",
    });
  }
};

// ==========================================
// DELETE SHOP
// DELETE /api/shops/:id
// ==========================================
export const deleteShop = async (req, res) => {
  try {
    const { id } = req.params;

    // ตรวจสอบสมาชิก
    const membership = await prisma.shopMember.findFirst({
      where: {
        shopId: id,
        userId: req.user.userId,
      },
      select: {
        role: true,
      },
    });

    if (!membership) {
      return res.status(404).json({
        success: false,
        message: "ไม่พบร้านค้าหรือคุณไม่มีสิทธิ์เข้าถึง",
      });
    }

    // OWNER เท่านั้นที่ลบได้
    if (membership.role !== "OWNER") {
      return res.status(403).json({
        success: false,
        message: "เฉพาะเจ้าของร้านเท่านั้นที่สามารถลบร้านค้าได้",
      });
    }

    // ตรวจสอบข้อมูลลูกค้าและคำสั่งซื้อ
    const [customerCount, orderCount] = await Promise.all([
      prisma.customer.count({
        where: {
          shopId: id,
        },
      }),
      prisma.order.count({
        where: {
          shopId: id,
        },
      }),
    ]);

    if (customerCount > 0 || orderCount > 0) {
      return res.status(409).json({
        success: false,
        message: "ไม่สามารถลบร้านค้าได้ เนื่องจากยังมีข้อมูลลูกค้าหรือคำสั่งซื้ออยู่",
        data: {
          customers: customerCount,
          orders: orderCount,
        },
      });
    }

    // ลบร้านค้า
    // ShopMember จะถูกลบตาม Cascade
    await prisma.shop.delete({
      where: {
        id,
      },
    });

    return res.status(200).json({
      success: true,
      message: "ลบร้านค้าสำเร็จ",
    });
  } catch (error) {
    console.error("Delete shop error:", error);

    return res.status(500).json({
      success: false,
      message: "เกิดข้อผิดพลาดในการลบร้านค้า",
    });
  }
};
