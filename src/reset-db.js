import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient({
  datasources: { db: { url: "mongodb+srv://vitiliomartins2003:palavrapasse@verifyidx.lhvn8.mongodb.net/verifyidx?retryWrites=true&w=majority&appName=verifyidx" } }
});

async function resetDatabase() {
  console.log("🧹 Limpando todas as coleções...");

  // Apaga verificações e produtos relacionados
  await prisma.iDScan.deleteMany({});
  await prisma.faceMatch.deleteMany({});
  await prisma.liveness.deleteMany({});
  await prisma.enrollment.deleteMany({});
  await prisma.govDB_NUIT.deleteMany({});
  await prisma.govDB_NUIB.deleteMany({});
  await prisma.creditScore.deleteMany({});
  await prisma.watchlist.deleteMany({});
  await prisma.nuibRequest.deleteMany({});
  await prisma.nuitRequest.deleteMany({});

  await prisma.verification.deleteMany({});
  await prisma.workflow.deleteMany({});
  await prisma.webhook.deleteMany({});
  await prisma.tenantProductUsageLog.deleteMany({});
//   await prisma.tenant.deleteMany({});
//   await prisma.user.deleteMany({});

  console.log("🧹 Todas as coleções limpas.");

  console.log("✨ Criando dados iniciais...");}
  resetDatabase()
  .catch(err => {
    console.error("❌ Erro ao resetar o banco:", err);
  })
  .finally(() => prisma.$disconnect());