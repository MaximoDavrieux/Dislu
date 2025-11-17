import { drizzle, NodePgDatabase } from "drizzle-orm/node-postgres";
import pkg from "pg";
const { Pool } = pkg;

// Crear un pool de conexiones compartido
let pool: pkg.Pool | null = null;
let dbInstance: NodePgDatabase | null = null;

export function getDbConnection(): NodePgDatabase {
  if (!dbInstance) {
    if (!pool) {
      pool = new Pool({
        connectionString: process.env.DB_URL!,
        max: 20, // Máximo de conexiones en el pool
        idleTimeoutMillis: 30000, // Tiempo de espera antes de cerrar una conexión inactiva
        connectionTimeoutMillis: 10000, // Tiempo máximo de espera para obtener una conexión
      });

      // Manejar errores del pool
      pool.on("error", (err) => {
        console.error("Unexpected error on idle client", err);
      });

      console.log("Database connection pool created");
    }

    dbInstance = drizzle(pool);
  }

  return dbInstance;
}

// Función para cerrar el pool de conexiones (útil para testing o shutdown)
export async function closeDbConnection(): Promise<void> {
  if (pool) {
    await pool.end();
    pool = null;
    dbInstance = null;
    console.log("Database connection pool closed");
  }
}

