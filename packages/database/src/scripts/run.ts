import * as fs from "fs";
import * as path from "path";
import * as dotenv from "dotenv";
import { run, all } from "../index";

// Load environment variables
dotenv.config();

// Database file path from environment or default
// Default must match runtime default in src/index.ts -> packages/database/data/golinks.db
const rawDbPath = process.env.DATABASE_URL;
const packageRoot = path.resolve(__dirname, "..", "..");
const defaultDbPath = path.resolve(packageRoot, "data/golinks.db");
const dbPath = rawDbPath
  ? (path.isAbsolute(rawDbPath)
      ? rawDbPath
      : path.resolve(packageRoot, rawDbPath))
  : defaultDbPath;
const migrationsDir = path.resolve(__dirname, "../migrations");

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

    // Split into individual statements and run sequentially
    const statements = sql
      .split(/;\s*\n/)
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    for (const stmt of statements) {
      // Skip duplicate add column if it already exists (SQLite has no IF NOT EXISTS for ADD COLUMN)
      if (/ALTER\s+TABLE\s+links\s+ADD\s+COLUMN\s+segment_template/i.test(stmt)) {
        const cols = await all<{ name: string }>("PRAGMA table_info(links);");
        if (cols.some((c) => c.name === "segment_template")) {
          console.log("  - segment_template already exists, skipping ALTER TABLE");
          continue;
        }
      }
      await run(stmt);
    }
  }

  console.log("All migrations applied successfully");
};

// Run the migrations
const migrate = async () => {
  try {
    await runMigrations();
    console.log("Migrations completed successfully");
  } catch (error) {
    console.error("Migrations failed:", error);
    process.exit(1);
  }
};

// Execute the migrations
migrate();
