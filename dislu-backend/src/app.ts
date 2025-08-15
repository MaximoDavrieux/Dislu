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
