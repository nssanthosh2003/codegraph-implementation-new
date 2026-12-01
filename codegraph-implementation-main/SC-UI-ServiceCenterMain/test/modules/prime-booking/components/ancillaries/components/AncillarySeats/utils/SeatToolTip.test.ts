import { handleSeatLeave } from '@/modules/prime-booking/components/ancillaries/components/AncillarySeats/utils/SeatToolTip'

describe('handleSeatLeave', () => {
  it('clears hovered seat when callback exists', () => {
    const setHoveredSeat = jest.fn()

    handleSeatLeave(setHoveredSeat)

    expect(setHoveredSeat).toHaveBeenCalledWith(null)
  })

  it('is safe when callback is not provided', () => {
    expect(() => handleSeatLeave()).not.toThrow()
  })
})
