// // Mock data for the flight booking system

// import { CustomerInfo, FlightSegment, BoundFlight, Passenger, CartItem, FlightLeg } from './types';

// export const mockCustomer: CustomerInfo = {
//   name: 'Steeve Smith',
//   loyaltyId: 'AY362532E3',
//   phone: '+44 7911123456',
//   email: 'steeves12@gmail.com',
//   loyaltyPoints: 500,
// };

// export const mockFlightSegment: FlightSegment = {
//   origin: 'LHR',
//   destination: 'ZRH',
//   departureDate: 'Friday, 08 October',
//   returnDate: 'Sunday, 17 October',
//   adults: 2,
//   children: 1,
// };

// export const mockBounds: BoundFlight[] = [
//   {
//     boundNumber: 1,
//     flightNumbers: ['AY237', 'BA323'],
//     route: 'LHR-HEL-ZRH',
//     aircraft: 'A320',
//   },
//   {
//     boundNumber: 2,
//     flightNumbers: ['AY237'],
//     route: 'ZRH-LHR',
//     aircraft: 'A320',
//   },
// ];

// export const mockPassengers: Passenger[] = [
//   {
//     id: 'p1',
//     type: 'adult',
//     title: 'Mr',
//     firstName: 'Steeve',
//     lastName: 'Smith',
//     bookingRef: 'AY34362736',
//   },
//   {
//     id: 'p2',
//     type: 'adult',
//     title: 'Mrs',
//     firstName: 'Jenny',
//     lastName: 'Smith',
//     bookingRef: '',
//     specialNeeds: 'Travelling with Infant',
//   },
//   {
//     id: 'p3',
//     type: 'child',
//     title: 'Mr',
//     firstName: 'Alan',
//     lastName: 'Smith',
//     bookingRef: '',
//   },
// ];

// export const mockFlightLegs: FlightLeg[] = [
//   {
//     legId: 'leg1',
//     origin: 'LHR',
//     destination: 'HEL',
//     aircraft: 'A320',
//     cabinClass: 'economy',
//   },
//   {
//     legId: 'leg2',
//     origin: 'HEL',
//     destination: 'ZRH',
//     aircraft: 'A320',
//     cabinClass: 'economy',
//   },
// ];

// export const mockCartItems: CartItem[] = [
//   {
//     itemId: 'cart1',
//     boundNumber: 1,
//     departureTime: '19:00',
//     departureDate: '08 Oct',
//     arrivalTime: '01:40',
//     arrivalDate: '09 Oct',
//     origin: 'LHR',
//     destination: 'ZRH',
//     duration: '6hr 40m',
//     stops: 'HEL',
//     fareBreakdown: [
//       { code: 'ADT', description: 'Eco Super Light', quantity: 2, amount: 800.68 },
//       { code: 'CHD', description: 'Eco Super Light', quantity: 1, amount: 300.34 },
//     ],
//     totalFare: 1101.02,
//   },
//   {
//     itemId: 'cart2',
//     boundNumber: 2,
//     departureTime: '01:00',
//     departureDate: '17 Oct',
//     arrivalTime: '02:40',
//     arrivalDate: '17 Oct',
//     origin: 'ZRH',
//     destination: 'LHR',
//     duration: '1hr 40m',
//     stops: 'Non-Stop',
//     fareBreakdown: [
//       { code: 'ADT', description: 'Eco Super Light', quantity: 2, amount: 800.68 },
//       { code: 'CHD', description: 'Eco Super Light', quantity: 1, amount: 300.34 },
//     ],
//     totalFare: 1101.02,
//   },
// ];

// export const mockFlightData = {
//   customer: mockCustomer,
//   flightSegment: mockFlightSegment,
//   bounds: mockBounds,
//   passengers: mockPassengers,
//   flightLegs: mockFlightLegs,
//   cartItems: mockCartItems,
// };


