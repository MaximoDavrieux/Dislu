import router from "./routes/index.js";
import express from "express";
//import cors from 'cors';
import cors from "cors";
import "./index.js";
import { refresh_session, validate_request } from "./utils/middleware.js";

var app = express();
const PORT = process.env.PORT || 4000;

app.use(express.json());

app.use(
  cors({
    origin: process.env.FRONT_URL, // frontend URL
    credentials: true, // allow cookies
  })
);

app.use(refresh_session);
app.use(validate_request);

//app.use(async (req, res, next) => await validate_request(req, res, next));
//app.use(async (req, res, next) => await refresh_session(req, res, next));
app.use("/api/", router);
console.log(process.env.FRONT_URL);
app.use(
  cors({
    origin: process.env.FRONT_URL, // frontend URL
    credentials: true, // allow cookies
  })
);

console.log(process.env.NODE_ENV);
if (process.env.NODE_ENV !== "production")
  console.log("Se inicia en modo desarrollo")
else console.log("Se inicia en modo produccion")
app.listen(PORT, () => {
  console.log(`Backend listening on http://localhost:${PORT}/`);
});
