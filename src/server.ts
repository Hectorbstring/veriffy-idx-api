import fastify, { FastifyReply, FastifyRequest } from "fastify";
import { routes } from "./routes/index";
import cors from "@fastify/cors";
import path from "path";
import fs from "fs/promises";
import fastifyWebSockets from "@fastify/websocket";
import fjwt, { FastifyJWT, JWT } from "@fastify/jwt";
import { VerificationResults } from "./modules/verification/websocket/verification-results";
import axios from "axios";

const app = fastify({
  bodyLimit: 10485760,
  trustProxy: true,
  logger: true,
});

const KEYCLOAK_CONFIG = {
  realm: "verifyidx",
  clientId: "api-client",
  clientSecret: "3CeDOVULyKBRgsiYcXc4D5DAquHFji02",
  authServerUrl: "http://localhost:8080",
};

const start = async () => {
  await app.register(routes, { prefix: "/api/v1" });
  await app.register(fastifyWebSockets);
  await app.register(VerificationResults);

  /*app.decorate("authenticate", async function (request: FastifyRequest, reply: FastifyReply) {
    try {
      const authHeader = request.headers.authorization;
      if (!authHeader) throw new Error("No token provided");
  
      const token = authHeader.split(" ")[1]; // Extract token from "Bearer <token>"
      const introspectUrl = `${KEYCLOAK_CONFIG.authServerUrl}/realms/${KEYCLOAK_CONFIG.realm}/protocol/openid-connect/token/introspect`;
  
      // Verify token with Keycloak
      const { data } = await axios.post(introspectUrl, new URLSearchParams({
        token,
        client_id: KEYCLOAK_CONFIG.clientId,
        client_secret: KEYCLOAK_CONFIG.clientSecret,
      }));
      
      console.log( "juidaabofba oau voau ")
      if (!data.active) throw new Error("Invalid or expired token");

    } catch (error) {
      reply.code(401).send({ error: "Unauthorized" });
    }
  });*/
  app.register(fjwt, {
    secret: KEYCLOAK_CONFIG.clientSecret,
    // secret: "EwA8NovOrHFDi2NcqPfNs9HEXuxawhEp",
  });
  /*await app.register(import('fastify-auth0-verify'), {
    // jwksUrl: '<JWKS url>',
    audience: true,
    secret: KEYCLOAK_CONFIG.clientSecret 
  })*/

  /*app.addHook("preHandler", (req, res, next) => {
    req.jwt = app.jwt;
    return next();
  });*/

  app.decorate(
    "authenticate",
    async function (request: FastifyRequest, reply: FastifyReply) {
      try {
        const authHeader = request.headers.authorization;

        if (!authHeader) throw new Error("No token provided");

        const token = authHeader.split(" ")[1]; // Extract token from "Bearer <token>
        const jwk = await request.jwtDecode();

        const introspectUrl = `${KEYCLOAK_CONFIG.authServerUrl}/realms/${KEYCLOAK_CONFIG.realm}/protocol/openid-connect/token/introspect`;
  
      // Verify token with Keycloak
      const { data } = await axios.post(introspectUrl, new URLSearchParams({
        token,
        client_id: KEYCLOAK_CONFIG.clientId,
        client_secret: KEYCLOAK_CONFIG.clientSecret,
      }));

      if(!data.active){
        console.log(data)
        reply.code(401).send({ error: "Token expired" });
      }
        // const response = await request.jwtVerify()

        // const response = await app.authenticate(request,reply)

      } catch (error) {
        console.log(error);
        reply.code(401).send({ error: "Unauthorized" });
      }
    }
  );

  // Protected route (requires authentication)
  app.get(
    "/protected",
    { preHandler: [app.authenticate] },
    async (request, reply) => {
      return { message: "You have access!", user: request.user };
    }
  );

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
