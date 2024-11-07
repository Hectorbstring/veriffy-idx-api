import fastify from "fastify";
import { routes } from "./routes/index";
import cors from "@fastify/cors";

const app = fastify({
  bodyLimit: 10485760,
});

const start = async () => {
  await app.register(routes);
  await app.register(cors, {
    origin: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "X-Device-Key", "X-User-Agent"],
    credentials: true,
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
