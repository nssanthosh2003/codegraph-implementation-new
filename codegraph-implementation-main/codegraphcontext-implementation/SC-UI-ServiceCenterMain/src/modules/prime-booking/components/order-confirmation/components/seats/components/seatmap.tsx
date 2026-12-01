'use client'
import { useState } from 'react'
import { Legend } from "@/modules/prime-booking/components/ancillaries/components/AncillarySeats/components/legend"
import { SingleFlightSeatMap } from "@/modules/prime-booking/components/order-confirmation/components/seats/components/SingleFlightSeatMap"
import { Button, Toaster } from "@nevioservicecenter/design-system"
import * as styles from './SeatPage.css'
import { useManageOrderStore } from '../store/manageOrderStore'
import { Flight } from '../models/postseat.type'
import { HandleAddSeat } from '../utils/addSeat'

interface SeatmapProps {
  activePassengerId?: string
  flight?: Flight
}

export default function Seatmap({ activePassengerId, flight }: SeatmapProps) {
  const { passengers, clearSelectedSeats } = useManageOrderStore.getState();
  const [addLoading, setAddLoading] = useState(false)
  const [showToaster, setShowToaster] = useState(false)
  const [buttonDisable, setButtonDisable] = useState(false)
  const [apiError, setApiError] = useState('')
  const currentFlight: Flight | null = flight
    ? {
        flightId: flight.flightId,
        origin: flight.origin,
        destination: flight.destination,
        marketingAirlineCode:flight.marketingAirlineCode,
        marketingAirlineNumber:flight.marketingAirlineNumber,
        operationAirlineName:flight.operationAirlineName,
        aircraftName:flight.aircraftName,
      }
    : null


  if (!currentFlight) return null

  return (
    <>
      <Legend />
      <SingleFlightSeatMap
        currentFlight={currentFlight}
        selectedpassenger={activePassengerId ?? passengers?.[0]?.passengerId}
        passengers={passengers}
      />
      <div className={styles.ButtonContainer}>
        <Button variant='secondary' size='medium' testId="cancel seat" onClick={clearSelectedSeats}>Cancel</Button>
        <Button
          variant='primary'
          size='medium'
          testId="Add seat"
          loading={addLoading}
          disabled={buttonDisable}
          onClick={() => void HandleAddSeat(setAddLoading, setButtonDisable, setApiError, setShowToaster)}
        >
          Add Seat
        </Button>
      </div>
      <Toaster
        variant="error"
        content={apiError || ''}
        position="top-right"
        timer={5000}
        showToaster={showToaster}
        onClose={() => { setShowToaster(false); setApiError('') }}
      />
    </>
  )
}
