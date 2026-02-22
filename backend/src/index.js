require("dotenv").config();
const express = require("express");
const cors = require("cors");
const releasesRouter = require("./routes/releases");
const { initDb } = require("./db");

const app = express();
const PORT = process.env.PORT || 3001;

app.use(
  cors({
    origin: process.env.FRONTEND_URL || "*",
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type"],
  }),
);
app.use(express.json());

app.use("/api/releases", releasesRouter);

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

async function start() {
  await initDb();
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

start().catch(console.error);

module.exports = app;
