import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient({
  datasources: { db: { url: "mongodb+srv://vitiliomartins2003:palavrapasse@verifyidx.lhvn8.mongodb.net/verifyidx?retryWrites=true&w=majority&appName=verifyidx" } }
});


async function checkDatabase() {
  const tenants = await prisma.tenant.count();
  const users = await prisma.user.count();
  const products = await prisma.product.count();
  const apiKeys = await prisma.apiKey.count();
  const tenantProducts = await prisma.tenantProduct.count();

  console.log("Tenants:", tenants);
  console.log("Users:", users);
  console.log("Products:", products);
  console.log("ApiKeys:", apiKeys);
  console.log("TenantProducts:", tenantProducts);

  // Adicione outras coleções se quiser
}

checkDatabase()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
