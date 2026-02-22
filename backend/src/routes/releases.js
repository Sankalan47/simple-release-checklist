const express = require("express");
const router = express.Router();
const { pool, formatRelease } = require("../db");

// GET /api/releases
router.get("/", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM releases ORDER BY due_date ASC");
    res.json(result.rows.map(formatRelease));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /api/releases/:id
router.get("/:id", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM releases WHERE id = $1", [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: "Not found" });
    res.json(formatRelease(result.rows[0]));
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /api/releases
router.post("/", async (req, res) => {
  const { name, dueDate, additionalInfo } = req.body;
  if (!name || !dueDate) {
    return res.status(400).json({ error: "name and dueDate are required" });
  }
  try {
    const result = await pool.query(
      "INSERT INTO releases (name, due_date, additional_info) VALUES ($1, $2, $3) RETURNING *",
      [name, dueDate, additionalInfo || null],
    );
    res.status(201).json(formatRelease(result.rows[0]));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// PATCH /api/releases/:id
router.patch("/:id", async (req, res) => {
  const { additionalInfo, stepsCompleted } = req.body;
  try {
    const fields = [];
    const values = [];
    let idx = 1;

    if (additionalInfo !== undefined) {
      fields.push(`additional_info = $${idx++}`);
      values.push(additionalInfo);
    }
    if (stepsCompleted !== undefined) {
      fields.push(`steps_completed = $${idx++}`);
      values.push(stepsCompleted);
    }

    if (fields.length === 0) return res.status(400).json({ error: "Nothing to update" });

    fields.push(`updated_at = NOW()`);
    values.push(req.params.id);

    const result = await pool.query(
      `UPDATE releases SET ${fields.join(", ")} WHERE id = $${idx} RETURNING *`,
      values,
    );
    if (result.rows.length === 0) return res.status(404).json({ error: "Not found" });
    res.json(formatRelease(result.rows[0]));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// DELETE /api/releases/:id
router.delete("/:id", async (req, res) => {
  try {
    const result = await pool.query("DELETE FROM releases WHERE id = $1 RETURNING id", [
      req.params.id,
    ]);
    if (result.rows.length === 0) return res.status(404).json({ error: "Not found" });
    res.json({ deleted: true });
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

module.exports = router;
