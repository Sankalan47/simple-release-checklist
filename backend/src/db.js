const { Pool } = require("pg");

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === "production" ? { rejectUnauthorized: false } : false,
});

const STEPS = [
  "All relevant GitHub pull requests have been merged",
  "CHANGELOG.md files have been updated",
  "All tests are passing",
  "Releases in Github created",
  "Deployed in demo",
  "Tested thoroughly in demo",
  "Deployed in production",
  "Stakeholders have been notified",
  "Release notes published",
  "Post-release monitoring confirmed",
];

async function initDb() {
  const client = await pool.connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS releases (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        due_date TIMESTAMPTZ NOT NULL,
        additional_info TEXT,
        steps_completed INTEGER[] DEFAULT '{}',
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      )
    `);
    console.log("Database initialized");
  } finally {
    client.release();
  }
}

function computeStatus(stepsCompleted) {
  if (stepsCompleted.length === 0) return "planned";
  if (stepsCompleted.length === STEPS.length) return "done";
  return "ongoing";
}

function formatRelease(row) {
  const stepsCompleted = row.steps_completed || [];
  return {
    id: row.id,
    name: row.name,
    dueDate: row.due_date,
    additionalInfo: row.additional_info,
    stepsCompleted,
    status: computeStatus(stepsCompleted),
    steps: STEPS.map((label, index) => ({
      id: index,
      label,
      completed: stepsCompleted.includes(index),
    })),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

module.exports = { pool, initDb, STEPS, formatRelease };
