import * as fs from "fs";
import * as path from "path";
import * as dotenv from "dotenv";
import { run } from "../index";

// Load environment variables
dotenv.config();

// Database file path from environment or default
const rawDbPath = process.env.DATABASE_URL;
// Resolve relative DATABASE_URL paths against the database package root for consistency
const packageRoot = path.resolve(__dirname, "..", "..");
const dbPath = rawDbPath
  ? (path.isAbsolute(rawDbPath)
      ? rawDbPath
      : path.resolve(packageRoot, rawDbPath))
  : path.resolve(__dirname, "../data/golinks.db");
const migrationsDir = path.resolve(__dirname, "../migrations");

// Ensure data directory exists
const dataDir = path.dirname(dbPath);
if (!fs.existsSync(dataDir)) {
  console.log(`Creating data directory: ${dataDir}`);
  fs.mkdirSync(dataDir, { recursive: true });
}

console.log(`Using database at ${dbPath}`);

// Run migrations in order
const runMigrations = async () => {
  // Get all migration files and sort them
  const migrationFiles = fs
    .readdirSync(migrationsDir)
    .filter((file) => file.endsWith(".sql"))
    .sort();

  console.log("Running migrations:");

  // Process each migration file
  for (const file of migrationFiles) {
    const filePath = path.join(migrationsDir, file);
    const sql = fs.readFileSync(filePath, "utf8");

    console.log(`- Applying migration: ${file}`);

    // Split into individual statements since run() expects single statements
    const statements = sql
      .split(/;\s*\n/)
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    for (const stmt of statements) {
      await run(stmt);
    }
  }

  console.log("All migrations applied successfully");
};

// Run the setup process
const setup = async () => {
  try {
    await runMigrations();
    console.log("Database setup completed successfully");
  } catch (error) {
    console.error("Database setup failed:", error);
    process.exit(1);
  }
};

// Execute the setup
setup();
