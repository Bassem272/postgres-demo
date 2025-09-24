import express from "express";
import pool from "./db.js";
import PgBoss from "pg-boss";

const app = express();

const boss = new PgBoss({
  connectionString:
  process.env.PG_CONNECTION ||
  "postgres://postgres:postgres@postgres:5432/demo",
  poolSize: 10, // Number of concurrent database connections
  max: 20, // Maximum connections in pool
  newJobCheckInterval: 500, // How often to check for new jobs (ms)
  expireCheckInterval: 1000, // How often to check for expired jobs
  deleteCheckInterval: 1000, // How often to clean up completed jobs
});

async function init() {
  try {
    await boss.start();
    console.log("✅ PgBoss started successfully");
    //  create the queue
    await boss.createQueue("demo-job");
    console.log("✅ Queue created: demo-job");
    // Worker1: process jobs
    await boss.work(
      "demo-job",
      {
        teamSize: 5, // Number of concurrent jobs this worker can handle
        teamConcurrency: 3, // How many jobs to fetch at once
        newJobCheckInterval: 200,
      },
      async (job) => {
        const messages = 100; // assume 100 messages
        const avgPerMessage = 100; // ms per message (tunable)
        await new Promise((resolve) =>
          setTimeout(resolve, messages * avgPerMessage)
        );
        console.log("👷‍♀️worker_1 📥 Received job object:", job);
      }
    );
    // Worker2: process jobs
    await boss.work(
      "demo-job",
      {
        teamSize: 5, // Number of concurrent jobs this worker can handle
        teamConcurrency: 3, // How many jobs to fetch at once
        newJobCheckInterval: 200,
      },
      async (job) => {
        const messages = 100; // assume 100 messages
        const avgPerMessage = 100; // ms per message (tunable)
        await new Promise((resolve) =>
          setTimeout(resolve, messages * avgPerMessage)
        );
        console.log("👩‍🏭worker_2 📥 Received job object:", job);
      }
    );

    app.get("/job", async (req, res) => {
      try {
        console.log("📤 Sending job...");
        const jobId = await boss.send("demo-job", {
          time: new Date().toISOString(),
        });
        console.log("📄 Job ID returned:", jobId);
        res.json({ status: "job scheduled", jobId });
      } catch (err) {
        console.error("❌ Error scheduling job:", err);
        res.status(500).json({ error: err.message });
      }
    });

    app.get("/health", async (req, res) => {
      try {
        await pool.query("SELECT 1");
        res.json({ status: "ok" });
      } catch (err) {
        res.status(500).json({ status: "db-error", message: err.message });
      }
    });

    const port = process.env.PORT || 3000;
    app.listen(port, () => console.log(`🚀 Server running on port ${port}`));
  } catch (err) {
    console.error("❌ Initialization error:", err);
    process.exit(1);
  }
}

init();
