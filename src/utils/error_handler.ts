import { FastifyError, FastifyInstance } from "fastify";
import { ZodError } from "zod";
import  logger  from "./logger";

export function registerErrorHandler(app: FastifyInstance<any, any, any, any>) {
  app.setErrorHandler((error: FastifyError, request, reply) => {
    if (error instanceof ZodError) {
      logger.warn("Erro de validação Zod", { path: request.routerPath, issues: error.errors });
      return reply.status(400).send({
        error: "Erro de validação dos dados enviados.",
      });
    }

    logger.error("Erro inesperado", { path: request.routerPath, error });
    return reply.status(500).send({ error: "Erro interno do servidor" });
  });
}
