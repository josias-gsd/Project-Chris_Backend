import express from "express";
import { PrismaClient } from "@prisma/client";
import { ObjectId } from "bson";
const router = express.Router();
const prisma = new PrismaClient();

router.post("/criar", async (req, res) => {
  console.log("entrou criar");

  try {
    const data = req.body;
    console.log("req.userID =", req.userID);
    const factura = await prisma.factura.create({
      data: {
        numero: data.numero,
        total: data.total,
        status: "pendente", // 🔥
        userId: new ObjectId(req.userID), // 🔥 AQUI ESTÁ A CORREÇÃO
      },
    });

    res.status(201).json(factura);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erro no Servidor", error });
  }
});

router.get("/ver", async (req, res) => {
  try {
    let { month, year } = req.query;

    month = Number(month);
    year = Number(year);

    if (isNaN(month) || isNaN(year)) {
      return res.status(400).json({ error: "Mês ou ano inválido" });
    }

    const start = new Date(year, month, 1);
    const end = new Date(year, month + 1, 1);

    const facturas = await prisma.factura.findMany({
      where: {
        userId: new ObjectId(req.userID),
        date: {
          gte: start,
          lt: end,
        },
      },
      orderBy: { date: "asc" },
    });

    // ⚠️ SE NÃO TIVER FACTURAS → VEM []
    return res.json(facturas);
  } catch (err) {
    console.error("Erro ao buscar facturas:", err);
    return res.status(500).json({ error: "Erro interno" });
  }
});

router.get("/ver/:id", async (req, res) => {
  console.log("entrou ver id");
  try {
    const { id } = req.params;
    const users = await prisma.factura.findUnique({
      where: {
        id: new ObjectId(id), // 🔥 conversão correta
      },
    });
    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({ message: "Erro no Servidor!" });
  }
});
router.get("/eu", async (req, res) => {
  console.log("entrou /eu");
  console.log("req.userID =", req.userID);

  try {
    const user = await prisma.user.findUnique({
      where: {
        id: req.userID, // 🔥 vem do middleware
      },
    });

    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ message: "Erro no Servidor!" });
  }
});
// ELIMINAR
router.delete("/deletar/:id", async (req, res) => {
  const { id } = req.params;

  try {
    await prisma.factura.delete({
      where: {
        id,
      },
    });

    res.json({ message: "Factura eliminada com sucesso" });
  } catch (error) {
    res.status(500).json({ message: "Erro ao eliminar factura" });
  }
});

router.put("/actualizar/:id", async (req, res) => {
  const { id } = req.params;
  const { numero, total } = req.body;

  try {
    const factura = await prisma.factura.update({
      where: {
        id,
      },
      data: {
        numero,
        total,
      },
    });

    res.json(factura);
  } catch (error) {
    res.status(500).json({ message: "Erro ao editar factura" });
  }
});
router.post("/enviar", async (req, res) => {
  try {
    let { month, year } = req.body;

    if (month === undefined || year === undefined) {
      return res.status(400).json({ message: "Mês e ano obrigatórios" });
    }

    month = Number(month);
    year = Number(year);

    // 🔎 buscar apenas facturas pendentes
    const facturas = await prisma.factura.findMany({
      where: {
        userId: req.userID,
      },
    });

    if (facturas.length === 0) {
      return res.status(400).json({ message: "Nenhuma factura pendente" });
    }

    const totalPeriodo = facturas.reduce((acc, f) => acc + Number(f.total), 0);

    // 🔎 procura envio do mês
    const envioExistente = await prisma.envio.findFirst({
      where: {
        userId: req.userID,
        month,
        year,
      },
    });

    let envio;

    if (envioExistente) {
      // 🔁 ATUALIZA
      envio = await prisma.envio.update({
        where: { id: envioExistente.id },
        data: {
          total: totalPeriodo,
          facturas: {
            set: facturas.map((f) => ({ id: f.id })), // 👈 substitui tudo
          },
        },
      });
    } else {
      // 🆕 CRIA
      envio = await prisma.envio.create({
        data: {
          userId: req.userID,
          total: totalPeriodo,
          month,
          year,
          facturas: {
            connect: facturas.map((f) => ({ id: f.id })),
          },
        },
      });
    }

    // ✅ marcar facturas como enviadas
    await prisma.factura.updateMany({
      where: {
        id: { in: facturas.map((f) => f.id) },
      },
      data: {
        status: "ENVIADA",
        envioId: envio.id,
      },
    });

    return res.json({ message: "Envio registado com sucesso", envio });
  } catch (err) {
    console.error("Erro ao enviar:", err);
    return res.status(500).json({ message: "Erro no servidor" });
  }
});

export default router;
