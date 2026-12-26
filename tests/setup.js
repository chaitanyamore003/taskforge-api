const { randomUUID } = require("node:crypto");
const { readdirSync, readFileSync } = require("node:fs");
const { join } = require("node:path");
const { Client } = require("pg");

// Each suite gets a fresh database in Jest's temporary PostgreSQL cluster.
const adminUrl = new URL(process.env.TASKFORGE_JEST_URL);
if (adminUrl.hostname !== "127.0.0.1") throw new Error("Expected local Jest database");
const database = "test_" + randomUUID().replaceAll("-", "");
process.env.DATABASE_URL = new URL("/" + database, adminUrl).href;
process.env.JWT_SECRET_KEY = randomUUID();
process.env.JWT_EXPIRES_IN = "1h";
const prisma = require("../src/config/prisma");

beforeAll(async () => {
  const admin = new Client({ connectionString: adminUrl.href });
  await admin.connect();
  try {
    await admin.query(`CREATE DATABASE ${database}`);
  } finally {
    await admin.end();
  }

  const client = new Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  try {
    const migrations = join(__dirname, "../prisma/migrations");
    for (const entry of readdirSync(migrations, { withFileTypes: true })) {
      if (entry.isDirectory()) {
        await client.query(readFileSync(join(migrations, entry.name, "migration.sql"), "utf8"));
      }
    }
  } finally {
    await client.end();
  }
});

afterAll(() => prisma.$disconnect());
