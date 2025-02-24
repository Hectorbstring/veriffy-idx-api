import fastify, { FastifyReply, FastifyRequest } from "fastify";
import { routes } from "./routes/index";
import cors from "@fastify/cors";
import path from "path";
import fs from "fs/promises";

const app = fastify({
  bodyLimit: 10485760,
  trustProxy: true,
  logger: true
});

const start = async () => {
  await app.register(routes, { prefix: "/api/v1" });

  const openApiSpecPath = path.join("./openapi.json");
  const openApiSpec = JSON.parse(await fs.readFile(openApiSpecPath, "utf-8"));

  await app.register(import("@fastify/swagger"), {
    mode: "static",
    specification: {
      document: openApiSpec, // Use the OpenAPI JSON specification
    },
  });
  
  await app.register(import('@fastify/swagger-ui'), {
    routePrefix: '/api/v1/api-docs',
    uiConfig: {
      docExpansion: 'full',
      deepLinking: false
    },
    uiHooks: {
      onRequest: function (request, reply, next) { next() },
      preHandler: function (request, reply, next) { next() }
    },
    staticCSP: true,
    transformStaticCSP: (header) => header,
    transformSpecification: (swaggerObject, request, reply) => { return swaggerObject },
    transformSpecificationClone: true
  })

  await app.register(cors, {
    origin: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "X-Device-Key", "X-User-Agent"],
    credentials: true,
  });

  app.get("/", async (request: FastifyRequest, reply: FastifyReply) => {
    return reply.status(200).send({ message: "Hello to Verify IDX API" });
  });

  app.get("/ip/:test", async (request, reply) => {
    const forwardedFor = request.headers["x-forwarded-for"];
    console.log("X-Forwarded-For:", forwardedFor);
    return { clientIp: request.ip };
  });



  try {
    await app.listen({
      host: "0.0.0.0",
      port: process.env.PORT ? Number(process.env.PORT) : 3333,
    });
    console.log("server running");
  } catch (err) {
    process.exit(1);
  }
};

start();
