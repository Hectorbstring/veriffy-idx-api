import { FastifyRequest, FastifyReply, FastifyInstance, FastifyPluginOptions } from "fastify"
import { CreateIdentityVerificationController } from "../controller/productController/CreateIdentityVerificationController"
import { CreateGovernmentDatabaseController } from "../controller/productController/CreateGovernmentDatabaseController"
import { CreateWatchlistController } from "../controller/productController/CreateWatchlistController"
import { CreateDigitalSignatureCertificateController } from "../controller/productController/CreateDigitalSignatureCertificateController"
import { CreateAIRecommendationAssisantController } from "../controller/productController/CreateAIRecommendationAssistantController"
import { CreateAddressLookupController } from "../controller/productController/CreateAddresLookupController"
import { CreateDeceasedAPIController } from "../controller/productController/CreateDeceasedAPIContreoller"
import { CreateCreditScoreController } from "../controller/productController/CreateCreditScoreController"


export async function identityVerificationRoutes(fastify: FastifyInstance, options: FastifyPluginOptions) {
    fastify.post("/identity-verification", async (request: FastifyRequest, reply: FastifyReply) => {
        return new CreateIdentityVerificationController().handle(request,reply)
    })    
}

export async function governmentDatabaseRoutes(fastify: FastifyInstance, options: FastifyPluginOptions) {
    fastify.post("/government-database", async (request: FastifyRequest, reply: FastifyReply) => {
        return new CreateGovernmentDatabaseController().handle(request,reply)
    })
}

export async function watchlistRoutes(fastify: FastifyInstance, options: FastifyPluginOptions) {
    fastify.post("/watchlist", async (request: FastifyRequest, reply: FastifyReply) => {
        return new CreateWatchlistController().handle(request,reply)
    })
}

export async function digitalsignaturecertificateRoutes(fastify: FastifyInstance, options: FastifyPluginOptions) {
    fastify.post("/digital-signature-certificate", async (request: FastifyRequest, reply: FastifyReply) => {
        return new CreateDigitalSignatureCertificateController().handle(request,reply)
    })
}

export async function aiRecommendationAssistantRoutes(fastify: FastifyInstance, options: FastifyPluginOptions) {
    fastify.post("/ai-recommendation-assistant", async (request: FastifyRequest, reply: FastifyReply) => {
        return new CreateAIRecommendationAssisantController().handle(request,reply)
    })
}

export async function addressLookupRoutes(fastify: FastifyInstance, options: FastifyPluginOptions) {
    fastify.post("/address-lookup", async (request: FastifyRequest, reply: FastifyReply) => {
        return new CreateAddressLookupController().handle(request,reply)
    })
}
export async function deceasedAPIRoutes(fastify: FastifyInstance, options: FastifyPluginOptions) {
    fastify.post("/deceased-api", async (request: FastifyRequest, reply: FastifyReply) => {
        return new CreateDeceasedAPIController().handle(request,reply)
    })
}

export async function creditScoreRoutes(fastify: FastifyInstance, options: FastifyPluginOptions) {
    fastify.post("/credit-score", async (request: FastifyRequest, reply: FastifyReply) => {
        return new CreateCreditScoreController().handle(request,reply)
    })
}