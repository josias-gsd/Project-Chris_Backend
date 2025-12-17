import express from "express";
import PublicAcess from "./Routers/publicAcess.js";
import Auth from "./middlewares/autenticar.js";
import PrivateAcess from "./Routers/privateAcess.js";
import cors from "cors";
import dotenv from "dotenv";
dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

app.use("/", PublicAcess);
app.use("/", Auth, PrivateAcess);

app.listen(5000, () => console.log("Servidor Voando 🚀"));
