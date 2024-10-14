import fastify from "fastify";
import { routes } from "./routes/index"
import cors from "@fastify/cors";

const app = fastify({
    bodyLimit: 10485760
})

const start = async () => {
    await app.register(routes)
    await app.register(cors)
    try {
        await app.listen({ port: 3333 })
        console.log('server running')
    } catch (err) {
        process.exit(1)
    }
}
start();