import fastify, { FastifyReply, FastifyRequest } from "fastify";
import { routes } from "./routes/index";
import cors from "@fastify/cors";

const app = fastify({
  bodyLimit: 10485760,
  trustProxy: true,
});

const start = async () => {
  await app.register(routes, { prefix: "/api/v1" });
  await app.register(cors, {
    origin: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "X-Device-Key", "X-User-Agent"],
    credentials: true,
  });

  app.get("/", async (request: FastifyRequest, reply: FastifyReply) => {
    return reply.status(200).send({ message: "Hello to Verify IDX API" });
  });

  app.get("/ip", async (request, reply) => {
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
