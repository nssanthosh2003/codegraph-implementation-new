# Seat Selection Modal - Passenger Name Mapping Fix

## Issue Summary
The seat selection modal displayed "Mr. Chandru Murugesan" for ALL seat entries, regardless of which passenger was actually assigned to each seat.

## Root Cause
The `getPassengerName()` function in `Seats&Services.tsx` had flawed logic that always fell back to returning the FIRST passenger when the passenger ID didn't match the EXN format.

## Solution
Direct Key Access: Passenger IDs from confirmedSeats are already in the correct format (ADT-1, ADT-2, CHD-1, etc.)

## Files Changed
1. /src/domains/cart/components/Seats&Services/Seats&Services.tsx - Fixed getPassengerName function
2. /test/domains/cart/components/SeatsAndServices.passenger-mapping.test.tsx - Added test coverage

## Impact
- Fixed: Each seat entry now displays the correct passenger name
- Validated: Passenger names in modal match the background passenger list
