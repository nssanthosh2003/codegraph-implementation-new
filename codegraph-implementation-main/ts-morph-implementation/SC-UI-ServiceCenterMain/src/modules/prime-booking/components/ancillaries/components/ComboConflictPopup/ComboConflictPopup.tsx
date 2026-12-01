"use client"
import { Button, Card, Icon } from "@nevioservicecenter/design-system";
import * as styles from "./ComboConflictPopup.css";
import { AncillaryFilters, ServiceRegistryItem, ServiceRegistrySource } from "../../models/service-catalogue.model";
import type { ConflictResolveItem as ConflictResolveItemData } from "../../Ancillary.types";
import { getConflictResolveItem } from "../../utils/dtoMapper";
import { navigateToSeat, removeConflictingServices } from "../../utils/resolveConflict.utils";
import { useState } from "react";
import { createPortal } from "react-dom";

interface ComboConflictPopupProps {
    serviceRegistryitems: ServiceRegistryItem[] ,
    conflictSource:AncillaryFilters,
    popupSourceLabel:string,
    onClose: () => void,
}

export default function ComboConflictPopup({ serviceRegistryitems, onClose,conflictSource,popupSourceLabel }: ComboConflictPopupProps){
    const [removing,setRemoving] = useState(false);
    const conflictsResolvedItems = getConflictResolveItem(serviceRegistryitems);
    const seatConflict = conflictsResolvedItems.some(item=>item.conflictType===ServiceRegistrySource.seatCombo);

    const groupedItemsByPax = conflictsResolvedItems.reduce(
        (groupedItems, conflictItem) => {
            const paxId = conflictItem.pax.id;
            if (!groupedItems[paxId]) {
                groupedItems[paxId] = [];
            }
            groupedItems[paxId].push(conflictItem);
            return groupedItems;
        },
        {} as Record<string, ConflictResolveItemData[]>,
    );
    
    return createPortal(<div className={styles.overlay}>
        <Card
            variant="default"
            size="medium"
            className={styles.Container}
            header={
                <div className={styles.Header}>
                    <button className={styles.CloseButton} onClick={onClose}><Icon variant="closeblack"/></button>
                    <Icon variant="warning" size="large"/>
                    <div>Would you like to Remove Following Services?</div>
                </div>
            }
            >
                <>
                    <div className={styles.ConflictsContainer}>
                        {Object.entries(groupedItemsByPax).map(([paxId, groupedItems]) => (
                            <div key={paxId} className={styles.PerPaxItemContainer}>
                                <div className={styles.PaxName}>{`${groupedItems.at(0)?.pax.firstName} ${groupedItems.at(0)?.pax.lastName}`}</div>
                                {groupedItems.map((item, index) => (
                                    <ConflictResolveItem
                                        key={`${item.pax.id}-${item.flight.flightId}-${index}`}
                                        item={item}
                                    />
                                ))}
                            </div>
                        ))}
                    </div>
                    
                    <div className={styles.ButtonContainer}>
                        {seatConflict && <Button 
                            size="medium" 
                            variant="secondary"
                            onClick={()=>{navigateToSeat(serviceRegistryitems,popupSourceLabel,conflictSource); onClose();}}
                        >Go to Seat Selection</Button>}
                        <Button 
                            size="medium" 
                            variant="primary"
                            loading={removing}
                            disabled={removing}
                            onClick={ async()=>{
                                setRemoving(true)
                                await removeConflictingServices(serviceRegistryitems)
                                setRemoving(false);
                                onClose();
                            }}
                        >Remove Services</Button>
                    </div>
                </>
        </Card>
    </div>, document.body)
}

function ConflictResolveItem({ item }: { item: ConflictResolveItemData }){
    return <div className={styles.ConflictResolveItem}>
        <div className={styles.FlightLabel}>{item.flight.label}</div>  
        <div className={styles.ExstServContainer}>
            <div className={styles.ServiceName} title={item.existingService}>{item.existingService}</div>
            <div className={styles.StrikeThrough}>{item.existingServicePrice}</div>
        </div>
        <div className={styles.ExstServContainer}>
            <div>{item.newService}</div>
            <div className={styles.NewServicePrice}>{item.newServicePrice}</div>
        </div>
    </div>
}