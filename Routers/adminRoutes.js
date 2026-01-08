import express from "express";
import { PrismaClient } from "@prisma/client";
import { ObjectId } from "bson";
const router = express.Router();
const prisma = new PrismaClient();
/* 🔥 VER TODAS AS FACTURAS */
router.get("/facturas", async (req, res) => {
  const facturas = await prisma.factura.findMany({
    where: { status: "ENVIADA" }, // 🔥 AQUI
    include: {
      user: {
        select: {
          name: true,
          nif: true,
          email: true,
          contacto: true,
          serie: true,
          descricao: true,
        },
      },
    },
    orderBy: { date: "desc" },
  });

  res.json(facturas);
});

/* 🔥 APROVAR FACTURA */
router.put("/facturas/:id/aprovar", async (req, res) => {
  const { id } = req.params;

  const factura = await prisma.factura.update({
    where: { id },
    data: { status: "APROVADA" },
  });

  res.json(factura);
});

/* 🔥 REJEITAR FACTURA */
router.put("/facturas/:id/rejeitar", async (req, res) => {
  const { id } = req.params;

  const factura = await prisma.factura.update({
    where: { id },
    data: { status: "REJEITADA" },
  });

  res.json(factura);
});

/* 🔥 LISTAR USUÁRIOS */
router.get("/users", async (req, res) => {
  const users = await prisma.user.findMany({
    select: {
      id: true,
      name: true,
      nif: true,
      email: true,
      role: true,
    },
  });

  res.json(users);
});
router.get("/envios", async (req, res) => {
  console.log("mês,ano 2:...");
  try {
    let { month, year } = req.query;

    console.log("mês,ano 2:", month, year);
    month = month !== undefined ? Number(month) : new Date().getMonth();
    year = year !== undefined ? Number(year) : new Date().getFullYear();

    if (isNaN(month) || isNaN(year)) {
      return res.status(400).json({ error: "Mês ou ano inválido" });
    }
    console.log("mês,ano:", month, year);
    const envios = await prisma.envio.findMany({
      where: { month, year },
      include: { user: true, facturas: true },
    });
    console.log("envios:", envios);
    return res.json(envios);
  } catch (err) {
    console.error("Erro ao buscar envios:", err);
    return res.status(500).json({ error: "Erro interno ao buscar envios" });
  }
});

export default router;
