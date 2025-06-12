import fastify, { FastifyReply, FastifyRequest } from "fastify";
import { routes } from "./routes/index";
import cors from "@fastify/cors";
import path from "path";
import fs from "fs/promises";
import fastifyWebSockets from "@fastify/websocket";
import { VerificationResults } from "./modules/verification/websocket/verification-results";
import axios from "axios";

const app = fastify({
  bodyLimit: 10485760,
  trustProxy: true,
  logger: true,
});

const start = async () => {
  await app.register(routes, { prefix: "/api/v1" });
  await app.register(fastifyWebSockets);
  await app.register(VerificationResults);

  app.decorate(
    "authenticate",
    async function (request: FastifyRequest, reply: FastifyReply) {
      const publicPaths = [
        "/docs/",
        "/api/v1/swagger.json",
        "/api/v1/swagger-ui",
        "/",
      ];
      console.log("Request URL:", request.url);
      if (publicPaths.includes(request.url)) {
        return;
      }

      try {
        const apikey = request.headers["x-api-key"];
        const tenant = request.headers["tenant"];
        const keycloakMiddleware = process.env.KEYKLOAK_MIDDLEWARE_URL

        if (!apikey)
          return reply.code(401).send({ error: "No API key provided" });
    
        if (!tenant)
          return reply.code(401).send({ error: "No tenant provided" });

        const verifyToken: string = `${keycloakMiddleware}/api/tenants/${tenant}/apikeys/verify`;

        // Verify token with Keycloak
        const response = await axios.get(verifyToken, {
          headers: {
            "X-API-Key": apikey,
            "Content-Type": "application/json",
          },
        });

        if (response.status === 200) {
          console.log("Token verified successfully");

        // retrieve tenant information
        const response = await axios.get(`${keycloakMiddleware}/api/tenants/${tenant}`, {
          headers: {
            "Content-Type": "application/json",
          },
        });
          request.user = response.data;

          console.log("User authenticated:", request.user);
          return;
        } else if (response.status === 401) {
          console.log("Token verification failed");
          return reply.code(401).send({ error: "Unauthorized" });
        }
      } catch (error) {
        console.log(error);
        return reply.code(401).send({ error: "Unauthorized" });
      }
    }
  );

  //Register Authentication for all routes
  app.addHook("onRequest", async (request, reply) => {

    if(request.method === "OPTIONS") {
      // Handle preflight requests
      return ;
    }

    await app.authenticate(request, reply);
  });

  app.get(
    "/protected",
    // { preHandler: [app.authenticate] },
    async (request, reply) => {
      return { message: "You have access!" };
    }
  );

  const openApiSpecPath = path.join("./verify-idx-openapi.json");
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
    allowedHeaders: ["Content-Type",
    "X-Device-Key",
    "X-User-Agent",
    "Authorization",
    "x-api-key",
    "Accept"],
    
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
