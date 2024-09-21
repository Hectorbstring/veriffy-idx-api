import prismaClient from "../../database";
import { AddressLookupProps } from "./AddressLookupInterface";

class AddressLookupService {
    async create({status, results, completedAt, progress, priority, productId}: AddressLookupProps) {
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
export { AddressLookupService }