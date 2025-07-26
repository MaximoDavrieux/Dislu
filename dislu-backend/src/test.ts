import "dotenv/config";
import { db } from "./db/client"; // usa client.ts
import { users } from "./db/schema";

// src/test.ts
async function main() {
    // Insertar un usuario
    await db.insert(users).values({
        name: "Maxi",
        email: "maxi@example.com",
    });

    // Obtener usuarios
    const allUsers = await db.select().from(users);
    console.log("Usuarios:", allUsers);
}

main().catch(console.error);
