import router from "./routes/index.js";
import express from "express";
//import cors from 'cors';
import "./index.js";
import cors from "cors";
import { refresh_session, validate_request } from "./utils/middleware.js";

var app = express();
const PORT = process.env.PORT || 4000;

app.use(express.json());

//app.use(refresh_session);
//app.use(validate_request);

app.use("/api/", router);
console.log(process.env.FRONT_URL);
app.use(
  cors({
    origin: process.env.FRONT_URL, // frontend URL
    credentials: true, // allow cookies
  })
);

app.listen(PORT, () => {
  console.log(`Backend listening on http://localhost:${PORT}/`);
});
