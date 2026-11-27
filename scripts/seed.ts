import { config } from "dotenv";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import rawProducts from "../data/product.json";
import { Product } from "../src/models/Product";
import { User } from "../src/models/User";

const envPath = [".env.local", ".env"]
  .map((file) => resolve(process.cwd(), file))
  .find((file) => existsSync(file));

if (envPath) config({ path: envPath });

const uri = process.env.MONGODB_URI;
if (!uri) throw new Error("MONGODB_URI is missing. Add it to .env.local before seeding.");

const adminEmail = process.env.SEED_ADMIN_EMAIL ?? "admin@nextcart.dev";
const adminPassword = process.env.SEED_ADMIN_PASSWORD ?? "Admin@12345";
const userEmail = process.env.SEED_USER_EMAIL ?? "customer@nextcart.dev";
const userPassword = process.env.SEED_USER_PASSWORD ?? "Customer@12345";

async function main() {
  await mongoose.connect(uri as string);

  const deleted = await Product.deleteMany({});
  console.log(`Cleared ${deleted.deletedCount} existing products.`);

  await Product.insertMany(
    rawProducts.map((product) => ({
      ...product,
      isActive: true,
    })),
    { ordered: true },
  );

  const adminHash = await bcrypt.hash(adminPassword, 12);
  const userHash = await bcrypt.hash(userPassword, 12);

  await User.updateOne(
    { email: adminEmail.toLowerCase() },
    {
      $set: {
        name: "NextCart Admin",
        email: adminEmail.toLowerCase(),
        password: adminHash,
        role: "ADMIN",
      },
      $setOnInsert: { createdAt: new Date() },
    },
    { upsert: true },
  );

  await User.updateOne(
    { email: userEmail.toLowerCase() },
    {
      $set: {
        name: "Demo Customer",
        email: userEmail.toLowerCase(),
        password: userHash,
        role: "USER",
      },
      $setOnInsert: { createdAt: new Date() },
    },
    { upsert: true },
  );

  const productCount = await Product.countDocuments();
  const userCount = await User.countDocuments();

  console.log(`Seed complete: ${productCount} products, ${userCount} users.`);
  console.log(`Admin login: ${adminEmail} / ${adminPassword}`);
  console.log(`Customer login: ${userEmail} / ${userPassword}`);

  await mongoose.disconnect();
}

main().catch(async (error: unknown) => {
  console.error("Seed failed:", error instanceof Error ? error.message : "Unknown error");
  await mongoose.disconnect();
  process.exit(1);
});
