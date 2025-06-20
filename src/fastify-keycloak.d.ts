import "fastify";
import { KeycloakAdapter } from "fastify-keycloak-adapter";
import { KeycloakInstance } from "keycloak-connect";

/*declare module "fastify" {
  interface FastifyInstance {
    keycloak: KeycloakAdapter;
  }
}


declare module "fastify" {
  interface FastifyRequest {
    keycloak?: KeycloakInstance;
  }
}
*/

declare module 'fastify' {
  interface FastifyRequest {
    jwt: JWT
  }
}