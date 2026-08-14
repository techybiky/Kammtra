/**
 * Idempotent migration: add the `phone` column to `users`.
 * Run: node scripts/add-phone-column.mjs
 */
import "dotenv/config";
import mysql from "mysql2/promise";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL is not set");
  process.exit(1);
}

const conn = await mysql.createConnection(url);
try {
  const [cols] = await conn.query("SHOW COLUMNS FROM users LIKE 'phone'");
  if (cols.length === 0) {
    await conn.query(
      "ALTER TABLE users ADD COLUMN phone varchar(20) NULL, ADD UNIQUE KEY users_phone_unique (phone)",
    );
    console.log("OK: users.phone column added (unique)");
  } else {
    console.log("OK: users.phone already exists");
  }
} finally {
  await conn.end();
}
