import { Priority } from "@prisma/client";
import prismaClient from "../../prisma";

interface CreateAddressLookupProps {
    status: string
    results: string[]
    completedAt: Date
    progress: number
    priority: Priority
    productId: string
}

class CreateAddressLookupService {
    async execute({status, results, completedAt, progress, priority, productId}: CreateAddressLookupProps) {
        const newAddressLookup = await prismaClient.address_Lookup.create({
            data:{
                status, results, completedAt, progress, priority,
                product:{
                    connect:{
                        id: productId
                    }
                }
            }
        })
        return newAddressLookup
    }
}

export { CreateAddressLookupService }