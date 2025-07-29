import express from "express";
import router from "./routes/index.js";
import { Client } from 'pg';

const app = express();
const PORT = process.env.PORT || 4000;

app.use(express.json());
app.use('/api/', router);

app.listen(PORT, () => {
    console.log(`Backend listening on http://localhost:${PORT}`);
});

/*
const DATABASE_URL = "postgres://Dislu:Dislu@postgressql:5000/Dislu_DB";

async function connectToDB() {
    const client = new Client({
        connectionString: DATABASE_URL,
    });

    try {
        await client.connect();
        const res = await client.query('SELECT NOW()');
        console.log("Current time:", res.rows[0]);
    } catch (err) {
        console.error("Database error:", err);
    } finally {
        await client.end();
    }
}

connectToDB();
*/
