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
  const { month, year } = req.query;

  const where = {};
  if (month !== undefined) where.month = Number(month);
  if (year !== undefined) where.year = Number(year);

  const envios = await prisma.envio.findMany({
    where,
    include: {
      user: {
        select: {
          name: true,
          nif: true,
          email: true,
          contacto: true,
          regime: true,
          descricao: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  res.json(envios);
});

export default router;
