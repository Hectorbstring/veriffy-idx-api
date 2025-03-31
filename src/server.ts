import fastify, { FastifyReply, FastifyRequest } from "fastify";
import { routes } from "./routes/index";
import cors from "@fastify/cors";
import path from "path";
import fs from "fs/promises";
import fastifyWebSockets from "@fastify/websocket";
import { VerificationResults} from "./modules/verification/websocket/verification-results";
import { verificationResults } from "./modules/verification/websocket/verification-pub-sub";
import { VerificationService } from "./modules/verification/verification.service";
import { WorkflowController } from "./modules/workflow/workflow.controller";
import { WorkflowService } from "./modules/workflow/workflow.service";
import { IdentityVerificationService } from "./modules/products/identityVerification/identityVerification.service";

const app = fastify({
  bodyLimit: 10485760,
  trustProxy: true,
  logger: true,
});

const start = async () => {
  await app.register(routes, { prefix: "/api/v1" });
  await app.register(fastifyWebSockets);
  await app.register(VerificationResults)

  const openApiSpecPath = path.join("./openapi.json");
  const openApiSpec = JSON.parse(await fs.readFile(openApiSpecPath, "utf-8"));

  await app.register(import("@fastify/swagger"), {
    mode: "static",
    specification: {
      document: openApiSpec,
    },
  });

  await app.register(import("@fastify/swagger-ui"), {
    routePrefix: "/docs",
  });

  await app.register(cors, {
    origin: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "X-Device-Key", "X-User-Agent"],
    credentials: true,
  });

  app.get("/:id", async (request: FastifyRequest, reply: FastifyReply) => {
    console.log("ffajsbuifa")

    const { id } = request.params as { id: string};
    
    return await new IdentityVerificationService(new WorkflowService()).calculateProgress(id)
    // return reply.status(200).send({ message: "Hello to Verify IDX API" });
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