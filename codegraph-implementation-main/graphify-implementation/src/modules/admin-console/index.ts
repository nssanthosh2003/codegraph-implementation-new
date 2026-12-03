// Admin Console Domain - Public API exports

// Components
export { default as AdminConsole } from './components/AdminConsole/AdminConsole';
export { default as Appearance } from './components/Appearance/Appearance';
export { default as DateAndTime } from './components/DateAndTime/DateAndTime';
export { default as FeatureMapping } from './components/FeatureMapping/FeatureMapping';
export { default as Language } from './components/Language/Language';
export { default as PassengerConfiguration } from './components/PassengerConfiguration/PassengerConfiguration';
export { default as RolesAndAccess } from './components/RolesAndAccess/RolesAndAccess';
export { default as Sidebar } from './components/Sidebar/Sidebar';

// Individual Section Components (previously from TravelConfiguration)
export { default as Cabin } from './components/Cabin';
export { default as Carrier } from './components/Carrier';
export { default as Currency } from './components/Currency';
export { default as Waiver } from './components/Waiver';

// Refactored Components (following new domain structure)
export { LocationTable } from './components/LocationTable';
export { FareFamily } from './components/FareFamily';
export { FareTypes } from './components/FareTypes';
export { LoyaltyProgram } from './components/LoyaltyProgram';
export { TripType } from './components/TripType';
export { Promotions } from './components/Promotions';
export { Discounts } from './components/Discounts';
export { SKUMapping } from './components/SKUMapping';

// Backend Services and Hooks


// Types


// Future exports will be added as more components, models, stores, utils, and services are created
// export * from './models';
// export * from './stores';
// export * from './utils';