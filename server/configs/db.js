import { neon } from '@neondatabase/serverless';

const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  console.error("❌ DATABASE_URL is not set in environment variables");
}

let sql;

try {
  sql = neon(DATABASE_URL || '');
} catch (err) {
  console.error("❌ Failed to initialize database connection:", err.message);
  sql = async () => {
    throw new Error("Database not configured. Please set DATABASE_URL.");
  };
}

export default sql;
