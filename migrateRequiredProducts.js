import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function migrateRequiredProducts() {
  const workflows = await prisma.workflow.findMany();

  for (const workflow of workflows) {
    if (Array.isArray(workflow.requiredProducts)) {
      const transformedProducts = workflow.requiredProducts.map((product, index) => {
        if (product === "identity_verification") {
          return {
            order: index + 1,
            product: "identity_verification",
            services: [
              { name: "liveness" },
              { name: "idscanOnly" },
              { name: "photoIdMatch" }
            ]
          };
        } else if (product === "watchlist") {
          return {
            order: index + 1,
            product: "watchlist",
            services: [
              { name: "global_watchlist" },
              { name: "custom_watchlist" }
            ]
          };
        } else {
          return { order: index + 1, product };
        }
      });

      await prisma.workflow.update({
        where: { id: workflow.id },
        data: { requiredProducts: transformedProducts }
      });

      console.log(`Updated workflow with ID: ${workflow.id}`);
    }
  }

  console.log("Migration completed successfully!");
  await prisma.$disconnect();
}

migrateRequiredProducts().catch((error) => {
  console.error("Migration failed:", error);
  prisma.$disconnect();
  process.exit(1);
});
