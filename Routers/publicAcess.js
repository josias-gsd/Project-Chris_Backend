import express from "express";
import { PrismaClient } from "@prisma/client";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";

const router = express.Router();
const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET;

router.post("/login", async (req, res) => {
  try {
    const user = req.body;
    console.log(user);
    const userDB = await prisma.user.findUnique({
      where: { nif: user.nif },
    });

    if (!userDB) {
      return res.status(404).json({ message: "Usuário não encontrado" });
    }

    const isMatch = await bcrypt.compare(user.password, userDB.password);

    if (!isMatch) {
      return res.status(400).json({ message: "Senha Invalida" });
    }

    const token = jwt.sign(
      {
        id: userDB.id, // ✅ DO BANCO
        role: userDB.role, // 🔥 IMPORTANTE
      },
      JWT_SECRET,
      { expiresIn: "30d" }
    );

    console.log("entrou,userId:", userDB.id);
    console.log("entrou, token ai:", { token });
    res.status(200).json(token);
    console.log("entrou viu");
    console.log(token, userDB);
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: "Erro no Servidor" });
  }
});
router.post("/alterar", async (req, res) => {
  try {
    //const user = req.body;

    await prisma.user.update({
      where: { nif: "999" },
      data: { role: "admin" },
    });
    console.log("usuario alterado");

    res.status(200).json({ message: "usuario alterado" });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: "Erro no Servidor" });
  }
});

router.post("/cadastrar", async (req, res) => {
  try {
    const user = req.body;

    const salt = await bcrypt.genSalt(10);
    const hashPassword = await bcrypt.hash(user.password, salt);
    const userDB = await prisma.user.create({
      data: {
        name: user.name,
        email: user.email,
        password: hashPassword,
        nif: user.nif,
        contacto: user.contacto,
        serie: user.serie,
        descricao: user.descricao,
        regime: user.regime,
      },
    });
    console.log("po", userDB);
    res.status(200).json(userDB);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Erro no Servidor" });
  }
});

export default router;
