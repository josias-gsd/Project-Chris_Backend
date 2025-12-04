import express from "express";
import RouterNota from "./Routers/nota.js";
import Auth from "./middlewares/autenticar.js";
import PrivateAcess from "./Routers/privateAcess.js";
import cors from "cors";

const app = express();
app.use(cors());
app.use(express.json());

app.use("/", RouterNota);
app.use("/", Auth, PrivateAcess);

app.listen(5000, () => console.log("Servidor Voando 🚀"));
