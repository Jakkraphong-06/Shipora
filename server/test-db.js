
import { prisma } from "./config/database.js";

async function testDatabase() {
  try {
    await prisma.$connect();

    console.log("Database connected successfully!");

    const users = await prisma.user.findMany();

    console.log("Users in database:", users.length);
  } catch (error) {
    console.error("Database connection failed:");
    console.error(error);
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
}

testDatabase();
