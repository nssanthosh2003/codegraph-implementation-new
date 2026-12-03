'use client'

import * as styles from './Total.css'
import UI_KEY_Translation from "@/ui-key-translation.json";
import { ComponentVisibilityWrapper } from "@/modules/prime-booking/components/visibility-wrapper/ComponentVisibilityWrapper";

interface TotalBarProps {
	selectedServicesCount: number
	totalServicesAdded: number
	selectedAmount: number
	totalAmount: number
	currency: string
	showDeleteButton: boolean
	isDeleting?: boolean
	onDelete?: () => void
	isManageOrderFlow?: boolean
	pendingRowsCount?: number
	purchasedRowsCount?: number
	locallyAddedSelectedCount?: number
	onARDClick?: () => void
}

export function TotalBar({
	selectedServicesCount,
	totalServicesAdded,
	selectedAmount,
	totalAmount,
	currency,
	showDeleteButton,
	isDeleting = false,
	onDelete,
	isManageOrderFlow = false,
	pendingRowsCount = 0,
	purchasedRowsCount = 0,
	locallyAddedSelectedCount = 0,
	onARDClick,
}: TotalBarProps) {
	  const permissionFeatureUIID = isManageOrderFlow
	    ? UI_KEY_Translation.features.manageOrder
	    : UI_KEY_Translation.features.createOrder;
	return (
		<div className={styles.container}>
			<div className={styles.leftSection}>
				<span className={styles.text}>
				Total Services{isManageOrderFlow ? '' : ' added'} :{' '}
				<strong>
					{selectedServicesCount > 0
						? `${selectedServicesCount}/${totalServicesAdded}`
						: totalServicesAdded}
					{isManageOrderFlow && ` (Pending ${pendingRowsCount}, Purchased ${purchasedRowsCount})`}
					</strong>
				</span>
				<span className={styles.text}>
					Total Services Amount :{' '}
					<strong>
						{selectedServicesCount > 0
							? `${currency} ${selectedAmount.toFixed(2)}/${currency} ${totalAmount.toFixed(2)}`
							: `${currency} ${totalAmount.toFixed(2)}`}
					</strong>
				</span>
			</div>
			{isManageOrderFlow && (
				<div className={styles.buttonGroup}>
					<ComponentVisibilityWrapper
						type="component"
						featureUI_ID={permissionFeatureUIID}
						componentUI_ID={UI_KEY_Translation.components.manageOrderServiceSummaryModifyInArd}
						defaultVisible={true}
						defaultEnable={true}
					>
						<button
							type="button"
							className={styles.modifyInARDButton}
							onClick={onARDClick}
							aria-label="Modify in ARD"
						>
						Modify in ARD
						</button>
					</ComponentVisibilityWrapper>
					<ComponentVisibilityWrapper
						type="component"
						featureUI_ID={permissionFeatureUIID}
						componentUI_ID={UI_KEY_Translation.components.manageOrderServiceSummaryDeleteButton}
						defaultVisible={true}
						defaultEnable={true}
					>
						<button
							type="button"
							className={locallyAddedSelectedCount > 0 ? styles.deleteButton : styles.deleteButtonDisabled}
							disabled={locallyAddedSelectedCount === 0}
							onClick={onDelete}
							aria-label={`Delete ${locallyAddedSelectedCount} selected services`}
						>
						<svg
							xmlns="http://www.w3.org/2000/svg"
							height="14px"
							viewBox="0 -960 960 960"
							width="14px"
							fill={locallyAddedSelectedCount > 0 ? '#DF3127' : '#B3B3B3'}
						>
							<path d="M280-120q-33 0-56.5-23.5T200-200v-520h-40v-80h200v-40h240v40h200v80h-40v520q0 33-23.5 56.5T680-120H280Zm400-600H280v520h400v-520ZM360-280h80v-360h-80v360Zm160 0h80v-360h-80v360ZM280-720v520-520Z" />
						</svg>
						Delete ({locallyAddedSelectedCount})
						</button>
					</ComponentVisibilityWrapper>
				</div>
			)}
			{showDeleteButton && !isManageOrderFlow && (
				<ComponentVisibilityWrapper
							  type="component"
							  featureUI_ID={permissionFeatureUIID}
							  componentUI_ID={UI_KEY_Translation.components["deleteServiceBtnServiceSummary"]}
							  defaultVisible={true}
							  defaultEnable={true}
							>
				<button
					type="button"
					className={isDeleting || selectedServicesCount === 0 ? styles.deleteButtonDisabled : styles.deleteButton}
					disabled={isDeleting || selectedServicesCount === 0}
					onClick={onDelete}
					aria-label={`Delete ${selectedServicesCount} selected services`}
				>
					<svg
						xmlns="http://www.w3.org/2000/svg"
						height="14px"
						viewBox="0 -960 960 960"
						width="14px"
						fill={selectedServicesCount > 0 ? '#DF3127' : '#B3B3B3'}
					>
						<path d="M280-120q-33 0-56.5-23.5T200-200v-520h-40v-80h200v-40h240v40h200v80h-40v520q0 33-23.5 56.5T680-120H280Zm400-600H280v520h400v-520ZM360-280h80v-360h-80v360Zm160 0h80v-360h-80v360ZM280-720v520-520Z" />
					</svg>
					Delete ({selectedServicesCount})
				</button>
				</ComponentVisibilityWrapper>
			)}
		</div>
	)
}

export default TotalBar
