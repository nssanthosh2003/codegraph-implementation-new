
import { useGlobalStore } from "@/common/store/store/globalStore";
import { UseSeatMappingStore } from "../store/SeatmappingStore";
import { deleteServiceService } from "@/shared/services/deleteService/deleteServiceService";

interface Input {
    bundleId: string
    flightId: string
}

export async function handleDeleteBundle(input: Input[]){
    const { checkoutId,removeConfirmedSeatByBundleId } = useGlobalStore.getState();
    const { removeSelectedSeatByBundleId } = UseSeatMappingStore.getState();
    if (!checkoutId) return;

    const bundleIds = input.map((i)=>i.bundleId)
    const Response = await deleteServiceService.deleteService({
        checkoutId:checkoutId,
        serviceIds:bundleIds
    });
    if(Response.success){
        input.forEach((i)=>{
            // Remove bundle seats from backend state (ConfirmedSeats)
            removeConfirmedSeatByBundleId(i.bundleId, i.flightId);
            // Remove bundle seats from UI selection state (SelectedSeats)
        // This removes all seats with matching bundleId across all passengers
            removeSelectedSeatByBundleId(i.bundleId);
        })
    } else {
        throw new Error("Failed to delete seat bundle");
    }
}