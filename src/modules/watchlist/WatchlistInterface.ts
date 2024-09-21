export interface WatchlistProps {
    status: string,
    type: string,
    dependsOn: string[],
    results: string[],
    progress: number,
    priority: string,
    productId: string
}
