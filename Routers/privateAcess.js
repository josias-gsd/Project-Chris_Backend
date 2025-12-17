import express from "express";
import { PrismaClient } from "@prisma/client";

const router = express.Router();
const prisma = new PrismaClient();

router.post("/criar", async (req, res) => {
  try {
    const data = req.body;
    console.log("entrou criar");
    const userDB = await prisma.user.create({
      data: {
        title: data.title,
        content: data.content,
        userId: req.userID,
      },
    });
    res.status(200).json(userDB);
  } catch (error) {
    res.status(500).json({ message: "Erro no Servidor" });
  }
});

router.get("/ver", async (req, res) => {
  console.log("entrou no ver");
  console.log("req.userID =", req.userID);
  console.log("tipo =", typeof req.userID);
  try {
    const users = await prisma.user.findUnique({
      where: { id: req.userID }, // req.userID vem do middleware de autenticação
    });
    console.log("entrou findmany");
    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({ message: "Erro no Servidor!" });
  }
});
router.get("/ver/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const users = await prisma.user.findUnique({
      where: { id },
    });
    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({ message: "Erro no Servidor!" });
  }
});
router.delete("/deletar/:id", async (req, res) => {
  try {
    const { id } = req.params;

    await prisma.user.delete({
      where: { id },
    });

    alert("Nota deletada com sucesso!");
  } catch (erro) {
    res.status(500).json({ message: "erro no servidor" });
  }
});

router.put("/atualizar/:id", async (req, res) => {
  try {
    const { title, content } = req.body;
    const { id } = req.params;

    await prisma.note.update({
      where: { id },
      data: {
        title,
        content,
      },
    });
    res.status(200).json({ message: "Alteração feita com Sucesso!" });
  } catch (error) {
    res.status(500).json({ message: "Erro no Servidor" });
  }
});

export default router;
