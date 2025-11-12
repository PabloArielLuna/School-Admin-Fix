const { Pool } = require("pg");
const { env } = require("./env");

const db = new Pool({
  connectionString: env.DATABASE_URL,
});

// 🔍 Intento de conexión inmediato al iniciar el servidor
db.connect()
  .then(() => console.log("✅ Conexión exitosa a la base de datos"))
  .catch((err) => console.error("❌ Error al conectar con la base de datos:", err.message));

module.exports = { db };