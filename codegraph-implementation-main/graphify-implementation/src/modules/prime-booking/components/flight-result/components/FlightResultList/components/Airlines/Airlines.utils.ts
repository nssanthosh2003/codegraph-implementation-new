export const formatFlightCodes = (codes: string[] | undefined): string => {
  if (!codes || !Array.isArray(codes) || codes.length === 0) return ''
  if (codes.length <= 3) return codes.join(', ')

  const displayedCodes = codes.slice(0, 3)
  const remainingCount = codes.length - 3
  return `${displayedCodes.join(', ')} & ${remainingCount} more`
}

export const formatAirlines = (airlineList: string[] | undefined): string => {
    if (!airlineList || !Array.isArray(airlineList) || airlineList.length === 0) return ''
    if (airlineList.length === 1) return airlineList[0]
    if (airlineList.length === 2) return airlineList.join(', ')

    const displayedAirlines = airlineList.slice(0, 2)
    const remainingCount = airlineList.length - 2
    return `${displayedAirlines.join(', ')} & ${remainingCount} more`
  }