import { Service } from "../models/service-catalogue.model";
import { addServicesCatalogue } from "./ancillary.add.service";
import { removeServicesCatalogue } from "./ancillary.remove.service";
import { addPostOrderService } from "@/shared/services/postOrderService/postOrderService.add.service";
import { PostOrderAddServiceInput, PostOrderTravellerInput, PostOrderTravellerServiceInput } from "@/shared/services/postOrderService/api.models";

function getServiceSelectionKey(service: Service): string {
  return [
    service.id,
    service.passengerId,
    service.boundIndex,
    service.flightId,
    service.type,
    service.serviceCategory,
  ].join("|");
}

// Delay helper
const delay = (ms: number) =>
  new Promise(resolve => setTimeout(resolve, ms));

async function editServicesCatalogue(
  checkoutId: string,
  storedServices: Service[],
  editedServices: Service[]
): Promise<any> {

  if (!storedServices || storedServices.length === 0) {
    return await addServicesCatalogue(checkoutId, editedServices);
  }

  const needToDeleteServices = storedServices.filter(storedService => {
    return editedServices.findIndex(
      editedService => getServiceSelectionKey(editedService) === getServiceSelectionKey(storedService)
    ) === -1;
  });

  const needToAddServices = editedServices.filter(editedService => {
    return storedServices.findIndex(
      storedService => getServiceSelectionKey(storedService) === getServiceSelectionKey(editedService)
    ) === -1;
  });

  let addServiceResponse: any = null;
  let removeServiceResponse: any = null;

  try {
    // ✅ 1. ADD services first (if any)
    if (needToAddServices.length > 0) {
      addServiceResponse = await addServicesCatalogue(
        checkoutId,
        needToAddServices
      );

      // ✅ add 1-second gap ONLY if delete is also needed
      if (needToDeleteServices.length > 0) {
        await delay(1500);
      }
    }

    // ✅ 2. DELETE services next (if any)
    if (needToDeleteServices.length > 0) {
      removeServiceResponse = await removeServicesCatalogue(
        checkoutId,
        needToDeleteServices
      );
    }

    return (
      addServiceResponse ||
      removeServiceResponse || {
        success: true,
        message: "No changes needed",
      }
    );

  } catch (error) {
    console.error("Error during service editing:", error);

    throw new Error(
      `Failed to edit services: ${
        error instanceof Error ? error.message : "Unknown error"
      }`
    );
  }
}

/**
 * Transform services to PostOrderAddServiceInput format
 * Groups services by passenger ID
 */
function transformToPostOrderInput(
  orderId: string,
  services: Service[],
  clientFactToken?: string,
  lastName?:string
): PostOrderAddServiceInput {
  const serviceMap = new Map<string, PostOrderTravellerServiceInput[]>();

  services.forEach(service => {
    if (!serviceMap.has(service.passengerId)) {
      serviceMap.set(service.passengerId, []);
    }

    serviceMap.get(service.passengerId)?.push({
      id: service.id,
      quantity: service.quantity,
    });
  });

  return {
    orderId,
    clientFactToken,
    traveller: Array.from(serviceMap.entries()).map(([id, services]) => ({
      id,
      services,
    })),
    lastName,
  };
}

/**
 * Edit services for manage order flow (post order)
 * Uses addPostOrderServices mutation with orderId instead of checkoutId
 * Only sends NEW services (those not already in storedServices)
 */
async function editPostOrderServicesCatalogue(
  orderId: string,
  storedServices: Service[],
  editedServices: Service[],
  clientFactToken?: string,
  lastName?: string
): Promise<any> {
  // Calculate which services are NEW (in editedServices but not in storedServices)
  const storedServiceIds = new Set(storedServices.map(s => s.id));
  const newServices = editedServices.filter(service => !storedServiceIds.has(service.id));

  // If no new services, nothing to add
  if (!newServices || newServices.length === 0) {
    return {
      success: true,
      message: "No new services to add",
    };
  }

  try {
    // Transform only NEW services to post order format
    const input = transformToPostOrderInput(orderId, newServices, clientFactToken, lastName);
    
  
    // Call post order add service API
    const response = await addPostOrderService(input);

    return response;
  } catch (error) {
    console.error("Error during post order service editing:", error);

    throw new Error(
      `Failed to edit post order services: ${
        error instanceof Error ? error.message : "Unknown error"
      }`
    );
  }
}

export {
  editServicesCatalogue,
  editPostOrderServicesCatalogue
};
