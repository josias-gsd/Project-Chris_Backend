// prisma/prisma.config.ts
export default {
  datasource: {
    provider: "postgresql", // ou 'mysql', 'sqlite' conforme seu caso
    url: process.env.DATABASE_URL,
  },
  // outras opções de configuração de migrate/gerenciamento podem ir aqui
};
