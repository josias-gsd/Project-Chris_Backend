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
  try {
    const envios = await prisma.envio.findMany({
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
        facturas: {
          select: {
            total: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    // 🔥 recalcular total real
    const enviosCorrigidos = envios.map((envio) => {
      const totalReal = envio.facturas.reduce(
        (acc, f) => acc + Number(f.total),
        0
      );

      return {
        id: envio.id,
        createdAt: envio.createdAt,
        user: envio.user,
        total: totalReal,
      };
    });

    res.json(enviosCorrigidos);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erro ao buscar envios" });
  }
});

export default router;
