import fastify from "fastify";
import keycloak, { KeycloakOptions } from "fastify-keycloak-adapter";
import "./fastify-keycloak";

const server = fastify();

// Define Keycloak options
const opts: KeycloakOptions = {
  appOrigin: process.env.APP_ORIGIN as string, // Example: 'http://localhost:8888'
  keycloakSubdomain: process.env.KEYCLOAK_SERVER_URL as string, // Example: 'http://localhost:8080/realms/my-realm'
  clientId: process.env.KEYCLOAK_CLIENT_ID as string, // Example: 'client01'
  clientSecret: process.env.KEYCLOAK_CLIENT_SECRET as string, // Client secret from Keycloak
};

// Register Keycloak plugin
server.register(keycloak, opts);

server.after(() => {
  // Protected Route
  server.get(
    "/protected",
    {
      preValidation: (request, reply, done) =>
        server.keycloak.protect()(request, reply, done),
    },
    async (request, reply) => {
      return {
        message: "Access granted to protected route!",
        user: request.keycloak,
      };
    }
  );
});

// Public Route
server.get("/public", async (request, reply) => {
  return { message: "This is a public route." };
});

// Start Server
server.listen({ port: 8888 }, (err, address) => {
  if (err) {
    console.error(err);
    process.exit(1);
  }
  console.log(`Server running at ${address}`);
});
