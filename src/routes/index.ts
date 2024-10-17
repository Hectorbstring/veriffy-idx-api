import { FastifyInstance } from "fastify"
import { WorkflowRoutes } from "../modules/workflow/workflow.route"
import { IdentityVerificationRoutes } from "../modules/identityVerification/IdentityVerificationRoutes"
// import { GovernmentDatabaseRoutes } from "../modules/governmentDatabase/GovernmentDatabaseRoutes"
// import { WatchlistRoutes } from "../modules/watchlist/WatchlistRoutes"
// import { DigitalSignatureCertificateRoutes } from "../modules/digitalSignatureCertificate/DigitalSignatureCertificateRoutes"
// import { AiRecommendationAssistantRoutes } from "../modules/aiRecommendationAssistant/AiRecommendationAssistantRoutes"
// import { AddressLookupRoutes } from "../modules/addressLookup/AddressLookupRoutes"
// import { DeceasedApiRoutes } from "../modules/deceasedApi/DeceasedApiRoutes"
// import { CreditScoreRoutes } from "../modules/creditScore/CreditScoreRoutes"
// import { facetecRoutes } from "../modules/facetec/facetec.route"

export async function routes(fastify: FastifyInstance) {
    fastify.register(WorkflowRoutes, { prefix: '/api/v1' })
    fastify.register(IdentityVerificationRoutes,  { prefix: '/api/v1/product' })
    // fastify.register(GovernmentDatabaseRoutes)
    // fastify.register(WatchlistRoutes)
    // fastify.register(DigitalSignatureCertificateRoutes)
    // fastify.register(AiRecommendationAssistantRoutes)
    // fastify.register(AddressLookupRoutes)
    // fastify.register(DeceasedApiRoutes)
    // fastify.register(CreditScoreRoutes)
    
    // fastify.register(facetecRoutes)
}
