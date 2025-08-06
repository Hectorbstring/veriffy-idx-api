import fastify from "fastify";
import { routes } from "./routes/index";
import cors from "@fastify/cors";
import path from "path";
import fs from "fs/promises";
import { verifyAuth } from "./utils/authMiddleware.util";

const app = fastify({
  bodyLimit: 10485760,
  trustProxy: true,
  logger: true,
});

const start = async () => {
  // Pure route registration
  await app.register(routes, { prefix: "/api/v1" });

  // Swagger documentation
  const openApiSpecPath = path.join("./verify-idx-openapi.json");
  const openApiSpec = JSON.parse(await fs.readFile(openApiSpecPath, "utf-8"));

  await app.register(import("@fastify/swagger"), {
    mode: "static",
    specification: {
      document: openApiSpec,
    },
  });
  console.log("Processando");

  await app.register(import("@fastify/swagger-ui"), {
    routePrefix: "/docs",
  });

  // CORS configuration
  await app.register(cors, {
    origin: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: [
      "Content-Type",
      "X-Device-Key",
      "X-User-Agent",
      "Authorization",
      "x-api-key",
      "Accept",
      "apikey",
      "tenantid"
    ],
    credentials: true,
  });

  // Basic health check
  app.get("/", async () => ({ message: "Verify IDX API" }));
  

  // Verify API keys

  app.post(`/api/${process.env.API_VERSION}/apikeys/validate`, async (request, reply) => {
      
    const apikey = request.headers["x-api-key"] || request.headers["apikey"];
    const tenantId = request.headers["tenant"] || request.headers["tenantid"]; 
    
    // Check if both API key and tenant ID are provided
    if (!apikey || !tenantId) {
      return reply.status(400).send({ error: "API key and Tenant ID are required." });
    }

     await verifyAuth(request).then(isAuthenticated => {
      if (!isAuthenticated) {
        return reply.status(401).send({ message:"false" });
      }
      return reply.status(200).send({ message: "true" });

    }).catch(err => {
    
      console.error("Authentication error:", err);
      return reply.status(500).send({ error: "An error occured while validating the apikey" });
    });
  });

  app.get("/health", async () => ({ status: "ok" }));
  // Start server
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