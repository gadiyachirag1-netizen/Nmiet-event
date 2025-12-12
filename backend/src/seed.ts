import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  // Clean up existing data
  console.log('Cleaning up existing data...');
  await prisma.orderNotification.deleteMany({});
  await prisma.orderStatusLog.deleteMany({});
  await prisma.orderItem.deleteMany({});
  await prisma.order.deleteMany({});
  await prisma.lowStockAlert.deleteMany({});
  await prisma.inventoryLog.deleteMany({});
  await prisma.product.deleteMany({});
  await prisma.user.deleteMany({});

  // Create admin user
  console.log('Creating admin user...');
  const adminPassword = await bcrypt.hash('admin123', 10);
  const admin = await prisma.user.create({
    data: {
      email: 'admin@example.com',
      password: adminPassword,
      name: 'Admin User',
      role: 'ADMIN',
    },
  });
  console.log('Admin user created:', admin.email);

  // Create sample customers
  console.log('Creating sample customers...');
  const customerPassword = await bcrypt.hash('customer123', 10);
  const customer1 = await prisma.user.create({
    data: {
      email: 'customer1@example.com',
      password: customerPassword,
      name: 'John Doe',
      role: 'CUSTOMER',
    },
  });

  const customer2 = await prisma.user.create({
    data: {
      email: 'customer2@example.com',
      password: customerPassword,
      name: 'Jane Smith',
      role: 'CUSTOMER',
    },
  });

  // Create sample products
  console.log('Creating sample products...');
  const products = await Promise.all([
    prisma.product.create({
      data: {
        name: 'Wireless Headphones',
        description: 'Premium noise-canceling wireless headphones',
        price: 199.99,
        inventory: 15,
        category: 'Electronics',
        imageUrl: null,
      },
    }),
    prisma.product.create({
      data: {
        name: 'USB-C Cable',
        description: 'High-speed USB-C cable',
        price: 19.99,
        inventory: 50,
        category: 'Accessories',
        imageUrl: null,
      },
    }),
    prisma.product.create({
      data: {
        name: 'Laptop Stand',
        description: 'Adjustable aluminum laptop stand',
        price: 79.99,
        inventory: 8,
        category: 'Accessories',
        imageUrl: null,
      },
    }),
    prisma.product.create({
      data: {
        name: 'Monitor',
        description: '4K Ultra HD Monitor',
        price: 499.99,
        inventory: 3,
        category: 'Electronics',
        imageUrl: null,
      },
    }),
    prisma.product.create({
      data: {
        name: 'Keyboard',
        description: 'Mechanical gaming keyboard',
        price: 149.99,
        inventory: 12,
        category: 'Electronics',
        imageUrl: null,
      },
    }),
    prisma.product.create({
      data: {
        name: 'Mouse',
        description: 'Wireless ergonomic mouse',
        price: 59.99,
        inventory: 2,
        category: 'Accessories',
        imageUrl: null,
      },
    }),
  ]);

  console.log('Created', products.length, 'products');

  // Create sample orders
  console.log('Creating sample orders...');
  const order1 = await prisma.order.create({
    data: {
      orderNumber: `ORD-${Date.now()}-1`,
      userId: customer1.id,
      totalAmount: 299.98,
      status: 'DELIVERED',
      shippingAddress: '123 Main St, City, Country',
      items: {
        create: [
          {
            productId: products[0].id,
            quantity: 1,
            price: 199.99,
          },
          {
            productId: products[1].id,
            quantity: 5,
            price: 19.99,
          },
        ],
      },
      statusLogs: {
        create: [
          {
            userId: admin.id,
            fromStatus: 'PENDING',
            toStatus: 'CONFIRMED',
            reason: 'Payment verified',
          },
          {
            userId: admin.id,
            fromStatus: 'CONFIRMED',
            toStatus: 'PROCESSING',
            reason: 'Preparing shipment',
          },
          {
            userId: admin.id,
            fromStatus: 'PROCESSING',
            toStatus: 'SHIPPED',
            reason: 'Order shipped',
          },
          {
            userId: admin.id,
            fromStatus: 'SHIPPED',
            toStatus: 'DELIVERED',
            reason: 'Delivered',
          },
        ],
      },
      notifications: {
        create: [
          {
            type: 'order_created',
            message: 'Your order has been created',
          },
          {
            type: 'status_update',
            message: 'Your order has been confirmed',
          },
          {
            type: 'shipment',
            message: 'Your order has been shipped. Tracking: TRK123456',
          },
          {
            type: 'status_update',
            message: 'Your order has been delivered',
          },
        ],
      },
    },
  });

  const order2 = await prisma.order.create({
    data: {
      orderNumber: `ORD-${Date.now()}-2`,
      userId: customer1.id,
      totalAmount: 79.99,
      status: 'PROCESSING',
      shippingAddress: '123 Main St, City, Country',
      items: {
        create: [
          {
            productId: products[2].id,
            quantity: 1,
            price: 79.99,
          },
        ],
      },
      statusLogs: {
        create: [
          {
            userId: admin.id,
            fromStatus: 'PENDING',
            toStatus: 'CONFIRMED',
            reason: null,
          },
          {
            userId: admin.id,
            fromStatus: 'CONFIRMED',
            toStatus: 'PROCESSING',
            reason: null,
          },
        ],
      },
      notifications: {
        create: [
          {
            type: 'order_created',
            message: 'Your order has been created',
          },
          {
            type: 'status_update',
            message: 'Your order is being processed',
          },
        ],
      },
    },
  });

  const order3 = await prisma.order.create({
    data: {
      orderNumber: `ORD-${Date.now()}-3`,
      userId: customer2.id,
      totalAmount: 659.98,
      status: 'SHIPPED',
      shippingAddress: '456 Oak Ave, City, Country',
      items: {
        create: [
          {
            productId: products[3].id,
            quantity: 1,
            price: 499.99,
          },
          {
            productId: products[4].id,
            quantity: 1,
            price: 149.99,
          },
        ],
      },
      statusLogs: {
        create: [
          {
            userId: admin.id,
            fromStatus: 'PENDING',
            toStatus: 'CONFIRMED',
            reason: null,
          },
          {
            userId: admin.id,
            fromStatus: 'CONFIRMED',
            toStatus: 'PROCESSING',
            reason: null,
          },
          {
            userId: admin.id,
            fromStatus: 'PROCESSING',
            toStatus: 'SHIPPED',
            reason: 'In transit',
          },
        ],
      },
      notifications: {
        create: [
          {
            type: 'order_created',
            message: 'Your order has been created',
          },
          {
            type: 'shipment',
            message: 'Your order has been shipped. Tracking: TRK789012',
          },
        ],
      },
    },
  });

  // Create low stock alerts
  console.log('Creating low stock alerts...');
  await prisma.lowStockAlert.create({
    data: {
      productId: products[3].id, // Monitor with 3 units
      threshold: 10,
    },
  });

  await prisma.lowStockAlert.create({
    data: {
      productId: products[5].id, // Mouse with 2 units
      threshold: 10,
    },
  });

  // Create inventory logs
  console.log('Creating inventory logs...');
  await prisma.inventoryLog.create({
    data: {
      productId: products[0].id,
      quantity: -1,
      reason: 'order_fulfillment',
    },
  });

  console.log('Database seeded successfully!');
  console.log('\nAdmin credentials:');
  console.log('Email: admin@example.com');
  console.log('Password: admin123');
  console.log('\nCustomer credentials:');
  console.log('Email: customer1@example.com');
  console.log('Password: customer123');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
