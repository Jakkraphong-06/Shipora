import { prisma } from '../config/database.js';

const USER_EMAIL = 'test@shipora.com';
const SHOP_SLUG = 'shipora-test-store';
const ORDER_COUNT = 20;
const ORDER_STATUSES = [
  'PENDING',
  'PENDING',
  'PENDING',
  'PENDING',
  'PENDING',
  'CONFIRMED',
  'CONFIRMED',
  'CONFIRMED',
  'CONFIRMED',
  'CONFIRMED',
  'PROCESSING',
  'PROCESSING',
  'PROCESSING',
  'SHIPPED',
  'SHIPPED',
  'SHIPPED',
  'SHIPPED',
  'DELIVERED',
  'DELIVERED',
  'DELIVERED',
];
const SHIPMENT_STATUSES = [
  'PICKED_UP',
  'IN_TRANSIT',
  'OUT_FOR_DELIVERY',
  'IN_TRANSIT',
  'DELIVERED',
  'DELIVERED',
  'DELIVERED',
  'PROCESSING',
];

function createDemoOrders(shopId, customers) {
  return Array.from({ length: ORDER_COUNT }, (_, index) => {
    const number = String(index + 1).padStart(3, '0');
    const customer = customers[index];
    const quantity = (index % 3) + 1;
    const unitPrice = 120 + index * 10;
    const subtotal = quantity * unitPrice;
    const shippingFee = index % 2 === 0 ? 40 : 0;
    const discount = index % 5 === 0 ? 20 : 0;
    const status = ORDER_STATUSES[index];

    return {
      id: `shipora-demo-order-${number}`,
      shopId,
      customerId: customer.id,
      orderNumber: `DEMO-${number}`,
      status,
      paymentStatus: status === 'PENDING' ? 'UNPAID' : 'PAID',
      recipientName: customer.name,
      recipientPhone: customer.phone || `080-000-${number}`,
      shippingAddress: customer.address || 'Demo shipping address',
      subtotal: subtotal.toFixed(2),
      shippingFee: shippingFee.toFixed(2),
      discount: discount.toFixed(2),
      total: (subtotal + shippingFee - discount).toFixed(2),
      note: 'Demo order for local testing',
      source: 'DEMO',
      createdAt: new Date(Date.now() - index * 24 * 60 * 60 * 1000),
      items: [
        {
          productName: `Demo Product ${index + 1}`,
          sku: `DEMO-SKU-${number}`,
          quantity,
          unitPrice: unitPrice.toFixed(2),
          lineTotal: subtotal.toFixed(2),
        },
      ],
    };
  });
}

function createDemoShipments(orders) {
  const carriers = ['Flash Express', 'Thailand Post', 'Kerry Express', 'J&T Express'];

  return orders.slice(13).map((order, index) => {
    const status = SHIPMENT_STATUSES[index];
    const shippedAt = new Date(order.createdAt.getTime() + 12 * 60 * 60 * 1000);

    return {
      id: `shipora-demo-shipment-${order.orderNumber.slice(-3)}`,
      orderId: order.id,
      carrier: carriers[index % carriers.length],
      trackingNumber: `DEMO-TRK-${order.orderNumber.slice(-3)}`,
      status,
      shippedAt,
      deliveredAt:
        status === 'DELIVERED'
          ? new Date(shippedAt.getTime() + 2 * 24 * 60 * 60 * 1000)
          : null,
    };
  });
}

async function seedDemoOrders() {
  if (process.env.RUN_DEMO_ORDER_SEED !== 'true') {
    throw new Error(
      'Seeding is disabled. Set RUN_DEMO_ORDER_SEED=true to confirm a local demo-data write.',
    );
  }

  try {
    const result = await prisma.$transaction(async (tx) => {
      const user = await tx.user.findUnique({
        where: { email: USER_EMAIL },
        select: { id: true },
      });

      if (!user) {
        throw new Error(`Test account ${USER_EMAIL} was not found.`);
      }

      const demoShop = await tx.shop.findUnique({
        where: { slug: SHOP_SLUG },
        include: {
          members: {
            where: { userId: user.id },
            select: { userId: true },
          },
        },
      });

      if (!demoShop || demoShop.members.length === 0) {
        throw new Error(`Test account ${USER_EMAIL} does not own the demo shop.`);
      }

      const customerIds = Array.from({ length: ORDER_COUNT }, (_, index) =>
        `shipora-demo-customer-${String(index + 1).padStart(3, '0')}`,
      );
      const customers = await tx.customer.findMany({
        where: {
          shopId: demoShop.id,
          id: { in: customerIds },
        },
      });

      if (customers.length !== ORDER_COUNT) {
        throw new Error(
          `Expected ${ORDER_COUNT} demo customers in ${demoShop.name}, found ${customers.length}.`,
        );
      }

      const orders = createDemoOrders(
        demoShop.id,
        customerIds.map((id) => customers.find((customer) => customer.id === id)),
      );
      const orderIds = orders.map((order) => order.id);
      const orderNumbers = orders.map((order) => order.orderNumber);
      const existingOrders = await tx.order.findMany({
        where: {
          OR: [
            { id: { in: orderIds } },
            {
              shopId: demoShop.id,
              orderNumber: { in: orderNumbers },
            },
          ],
        },
        select: {
          id: true,
          shopId: true,
          orderNumber: true,
        },
      });

      if (
        existingOrders.some(
          (existing) =>
            existing.shopId !== demoShop.id ||
            (orderNumbers.includes(existing.orderNumber) &&
              !orderIds.includes(existing.id)),
        )
      ) {
        throw new Error('A demo order ID or order number is already used by another order.');
      }

      const shipments = createDemoShipments(orders);
      const shipmentById = new Map(
        shipments.map((shipment) => [shipment.id, shipment]),
      );
      const existingShipments = await tx.shipment.findMany({
        where: {
          OR: [
            { id: { in: shipments.map((shipment) => shipment.id) } },
            ...shipments.map((shipment) => ({
              carrier: shipment.carrier,
              trackingNumber: shipment.trackingNumber,
            })),
          ],
        },
        select: {
          id: true,
          orderId: true,
          carrier: true,
          trackingNumber: true,
        },
      });

      if (
        existingShipments.some((existing) => {
          const matchingId = shipmentById.get(existing.id);
          return (
            (matchingId && matchingId.orderId !== existing.orderId) ||
            shipments.some(
              (shipment) =>
                shipment.id !== existing.id &&
                shipment.carrier === existing.carrier &&
                shipment.trackingNumber === existing.trackingNumber,
            )
          );
        })
      ) {
        throw new Error('A demo shipment ID or tracking number is already used by another shipment.');
      }

      await Promise.all(
        orders.map((order) =>
          tx.order.upsert({
            where: { id: order.id },
            create: {
              ...order,
              items: { create: order.items },
            },
            update: {
              ...order,
              items: {
                deleteMany: {},
                create: order.items,
              },
            },
          }),
        ),
      );

      await Promise.all(
        shipments.map((shipment) =>
          tx.shipment.upsert({
            where: { id: shipment.id },
            create: shipment,
            update: shipment,
          }),
        ),
      );

      return { shop: demoShop, shipmentCount: shipments.length };
    });

    console.log(
      `Seeded ${ORDER_COUNT} demo orders and ${result.shipmentCount} demo shipments for ${USER_EMAIL} in ${result.shop.name}.`,
    );
  } catch (error) {
    console.error('Demo order seed failed:', error);
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
}

seedDemoOrders();
