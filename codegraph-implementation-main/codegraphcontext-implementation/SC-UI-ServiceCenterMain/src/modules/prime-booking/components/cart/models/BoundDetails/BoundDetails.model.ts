import { Connection } from '@/common/models/flights.models'

export interface CartConnection extends Connection {
    connectionIndex: number
    actionVisible: boolean
    isBeingEdited: boolean
    priceChangeMessage?: string | null
    onEdit?: (connectionIndex: number) => void
    onDelete?: (connectionIndex: number) => void
}
