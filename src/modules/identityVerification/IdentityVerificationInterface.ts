export interface IdentityVerificationProps {
    status: string
    steps: string[]
    results: string[]
    startedAt: Date
    retryCount: number
    progress: number
    priority: string
    productId: string
}
