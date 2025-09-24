import pkg from "pg";
const { Pool } = pkg;

const pool = new Pool({
  host: "postgres", 
  user: "postgres",
  password: "postgres",
  database: "demo",
  port: 5432,
});


(async () => {
  try {
    const client = await pool.connect();
    console.log("✅ Postgres connected successfully!");
    client.release();
  } catch (err) {
    console.error("❌ Failed to connect to Postgres:", err);
    process.exit(1);
  }
})();

export default pool;
