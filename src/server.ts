import fastify from "fastify";
import { routes } from "./routes/index";
import cors from "@fastify/cors";
import path from "path";
import fs from "fs/promises";
import { registerErrorHandler } from "./utils/error_handler";
import cron from "node-cron";
import { checkPendingNuibs } from "./modules/products/gov_Database/nuibWatcher"; 

const app = fastify({
  bodyLimit: 10485760,
  trustProxy: true,
  logger: { level: 'debug' },
});

registerErrorHandler(app);

const start = async () => {
  // Pure route registration
  await app.register(routes, { prefix: `/api/${process.env.API_VERSION}` });

  // Swagger documentation
  const openApiSpecPath = path.join("./verify-idx-openapi.json");
  const openApiSpec = JSON.parse(await fs.readFile(openApiSpecPath, "utf-8"));

  const swagger = await import("@fastify/swagger");
  await app.register(swagger.default, {
    mode: "static",
    specification: {
      document: openApiSpec,
    },
  });
  console.log("...");
  const swaggerUi = await import("@fastify/swagger-ui");
  await app.register(swaggerUi.default, {
    routePrefix: "/docs",
  });

  // CORS configuration
  await app.register(cors, {
    origin: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: [
      "Content-Type",
      "X-Device-Key",
      "x-device-key",
      "X-User-Agent",
      "x-user-agent",
      "Authorization",
      "x-api-key",
      "X-Api-Key",
      "apikey",
      "Accept",
      "tenantId",
      "tenantid",
      "X-Testing-API-Header",
      "x-forwarded-for",
      "x-signature"
    ],
    credentials: true,
  });

  // Basic health check
  app.get("/", async () => ({ health: "OK", message: "Verify IDX API is running!" }));

  // Tarefa CRON de verificação de NUIBs
  cron.schedule("0 3 * * *", async () => {
    console.log("Starting NUIB checking...");
    await checkPendingNuibs();
  });


  try {
    await app.listen({
      host: "0.0.0.0",
      port: process.env.PORT ? Number(process.env.PORT) : 3333,
    });
    console.log("Server running on port localhost 3333");
  } catch (err) {
    console.error("Server failed to start:", err);
    process.exit(1);
  }
};

start();