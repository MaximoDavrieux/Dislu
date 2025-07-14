import express from "express";

const app = express();
const PORT = process.env.PORT || 4000;

app.use(express.json());

app.get("/api/ping", (_, res) => {
	res.json({ message: "pong" });
});

app.listen(PORT, () => {
	console.log(`Backend listening on http://localhost:${PORT}`);
});
