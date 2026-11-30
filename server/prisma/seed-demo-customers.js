import bcrypt from 'bcryptjs';
import { prisma } from '../config/database.js';

const USER_EMAIL = 'test@shipora.com';
const SHOP_SLUG = 'shipora-test-store';
const CUSTOMER_COUNT = 80;

const firstNames = ['กมล', 'กานต์', 'ขวัญ', 'จิราพร', 'ชลธิชา', 'ณัฐ', 'ธนา', 'นภัส', 'ปวีณ์', 'พิมพ์ชนก'];

const lastNames = ['ใจดี', 'แสงทอง', 'สุขสันต์', 'บุญมี', 'วัฒนกุล', 'ศรีสมบัติ', 'มั่นคง', 'เจริญทรัพย์'];

function createCustomers(shopId) {
  return Array.from({ length: CUSTOMER_COUNT }, (_, index) => {
    const number = String(index + 1).padStart(3, '0');

    return {
      id: `shipora-demo-customer-${number}`,
      shopId,
      name: `${firstNames[index % firstNames.length]} ${lastNames[Math.floor(index / firstNames.length)]}`,
      phone: `080-000-${number}`,
      email: `demo.customer.${number}@gmail.com`,
      address: `บ้านเลขที่ ${index + 1} ถนนตัวอย่าง เขตจำลอง กรุงเทพมหานคร`,
      note: 'ข้อมูลจำลองสำหรับทดสอบระบบ',
    };
  });
}

async function seedDemoCustomers() {
  if (process.env.RUN_DEMO_SEED !== 'true') {
    throw new Error(
      'Seeding is disabled. Set RUN_DEMO_SEED=true to confirm a local demo-data write.',
    );
  }

  const password = process.env.DEMO_TEST_PASSWORD;
  if (!password || password.length < 8) {
    throw new Error('Set DEMO_TEST_PASSWORD to the test account password (at least 8 characters).');
  }

  const passwordHash = await bcrypt.hash(password, 12);

  try {
    const shop = await prisma.$transaction(async (tx) => {
      const user = await tx.user.upsert({
        where: { email: USER_EMAIL },
        update: {
          name: 'Test User',
          passwordHash,
        },
        create: {
          name: 'Test User',
          email: USER_EMAIL,
          passwordHash,
        },
      });

      const existingShop = await tx.shop.findUnique({
        where: { slug: SHOP_SLUG },
        include: {
          members: {
            select: { userId: true },
          },
        },
      });

      if (existingShop && !existingShop.members.some((member) => member.userId === user.id)) {
        throw new Error(`Shop slug "${SHOP_SLUG}" exists but is not owned by ${USER_EMAIL}.`);
      }

      const demoShop =
        existingShop ||
        (await tx.shop.create({
          data: {
            name: 'Shipora Test Store',
            slug: SHOP_SLUG,
            description: 'ร้านค้าตัวอย่างสำหรับทดสอบระบบ Shipora',
            email: USER_EMAIL,
            members: {
              create: {
                userId: user.id,
                role: 'OWNER',
              },
            },
          },
          include: {
            members: {
              select: { userId: true },
            },
          },
        }));

      const customers = createCustomers(demoShop.id);
      const existingCustomers = await tx.customer.findMany({
        where: {
          id: {
            in: customers.map((customer) => customer.id),
          },
        },
        select: {
          id: true,
          shopId: true,
        },
      });

      if (existingCustomers.some((customer) => customer.shopId !== demoShop.id)) {
        throw new Error('A demo customer ID is already used by another shop.');
      }

      await Promise.all(
        customers.map((customer) =>
          tx.customer.upsert({
            where: { id: customer.id },
            update: customer,
            create: customer,
          }),
        ),
      );

      return demoShop;
    });

    console.log(`Seeded ${CUSTOMER_COUNT} demo customers for ${USER_EMAIL} in ${shop.name}.`);
  } catch (error) {
    console.error('Demo customer seed failed:', error);
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
}

seedDemoCustomers();
