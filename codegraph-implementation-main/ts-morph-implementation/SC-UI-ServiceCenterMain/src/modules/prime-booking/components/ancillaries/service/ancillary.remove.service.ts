import { deleteServiceService } from "@/shared/services/deleteService/deleteServiceService";
import { Service } from "../models/service-catalogue.model";

export async function removeServicesCatalogue(checkoutId: string, services: Service[]) {

    if (!services || services.length === 0) {
        return;
    }

    const serviceIds = services.flatMap(e => Array(e.quantity ?? 1).fill(e.id));
    const request = {
        checkoutId: checkoutId,
        serviceIds: serviceIds
    };

    const response = await deleteServiceService.deleteService(request);

     if (!response?.success) {
        throw new Error(response?.message || "Failed to delete service");
    }
    
}