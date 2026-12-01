import { ServicesInput, TravellerServiceInput } from "@/shared/services/addService/api.models";
import { Service } from "../models/service-catalogue.model";
import { addServiceService } from "@/shared/services/addService/addServiceService";

/**
 * Transforms service data to ServicesInput format for API call
 * @param checkoutId - The checkout session ID
 * @param service - The service to be added
 * @returns ServicesInput formatted for the API
 */
function transformToServicesInput(checkoutId: string, services: Service[]): ServicesInput {

    const serviceMap = new Map<string, TravellerServiceInput[]>();

    services.forEach(service => {
        if (!serviceMap.has(service.passengerId)) {
            serviceMap.set(service.passengerId, []);
        }
        serviceMap.get(service.passengerId)?.push(
            ...Array.from({ length: service.quantity }, () => ({
                id: service.id,
                quantity: 1,
                inputs: undefined
            }))
        );  
    });

    return {
        checkoutId: checkoutId,
        traveller: Array.from(serviceMap.entries()).map(([key, value]) => {
            return {
                id: key,
                services: value
            };
        })
    };
}

export async function addServicesCatalogue(checkoutId: string, services: Service[]) {

    try {
        if (!services || services.length === 0) {
          
            return;
        }

        

        // Use the modular transformation function
        const servicesInput = transformToServicesInput(checkoutId, services);
        const result = await addServiceService.addService(servicesInput);
        return services;
    }
    catch (error) {
        console.error(`Error while add the services to upstream!`);
        throw new Error(`Error while add the services to upstream!`);
    }
}