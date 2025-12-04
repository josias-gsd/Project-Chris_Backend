import express from "express";
import { PrismaClient } from "@prisma/client";

const router = express.Router();
const prisma = new PrismaClient();

router.post("/criar", async (req, res) => {
  try {
    const data = req.body;
    console.log("entrou criar");
    const noteDB = await prisma.note.create({
      data: {
        title: data.title,
        content: data.content,
        userId: req.userID,
      },
    });
    res.status(200).json(noteDB);
  } catch (error) {
    res.status(500).json({ message: "Erro no Servidor" });
  }
});

router.get("/ver", async (req, res) => {
  console.log("entrou no ver");
  try {
    const notes = await prisma.note.findMany({
      where: { userId: req.userID }, // req.userID vem do middleware de autenticação
    });
    console.log("entrou findmany");
    res.status(200).json(notes);
  } catch (error) {
    res.status(500).json({ message: "Erro no Servidor!" });
  }
});
router.get("/ver/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const notes = await prisma.note.findUnique({
      where: { id },
    });
    res.status(200).json(notes);
  } catch (error) {
    res.status(500).json({ message: "Erro no Servidor!" });
  }
});
router.delete("/deletar/:id", async (req, res) => {
  try {
    const { id } = req.params;

    await prisma.note.delete({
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
