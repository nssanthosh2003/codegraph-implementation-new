# SC-UI-ServiceCenterMain - Codebase Documentation

> Generated from the graphify code graph (`graphify-out/graph.json`, built at commit `f69c26bc`, 2026-11-03).
> Figures are AST-derived (99% EXTRACTED edges). Regenerate the graph with `scripts/codegraph/build-codegraph.ps1`.

## 1. Graph summary

| Metric | Value |
|--------|-------|
| Nodes | 15,580 (code 14,195, document 1,119, concept 238, rationale 28) |
| Edges | 29,778 |
| Communities | 572 |
| Source files with symbols | ~1,500 (about 476 are tests) |

Edge types: `contains` 12,975, `imports` 6,261, `imports_from` 5,658, `calls` 3,166, `re_exports` 1,057, `references` 551, `case_of` 317, `method` 198, `indirect_call` 114, `inherits` 88, `dynamic_import` 42, `implements` 7.

## 2. High-level architecture

Next.js App Router application (UI plus a BFF layer under `src/app/api`) with three feature modules sharing `common` and `shared` code.

```mermaid
flowchart TD
    app["src/app<br/>[locale] pages, api routes, auth"]
    pb["modules/prime-booking<br/>(668 files)"]
    ac["modules/admin-console<br/>(204 files)"]
    mb["modules/manage-booking<br/>(16 files)"]
    common["common<br/>components, store, contexts, lib, utils"]
    shared["shared<br/>services, servicesUtils, hooks"]
    ext["External: Apollo/GraphQL, NextAuth, design-system"]

    app --> pb
    app --> ac
    app --> common
    mb --> pb
    pb --> common
    pb --> shared
    ac --> shared
    common --> shared
    shared --> app
    shared --> ext
```

## 3. Directory map

| Area | Files | Role |
|------|-------|------|
| `src/modules/prime-booking/components` | 668 | Booking flow UI (see section 4) |
| `src/modules/admin-console` | 204 | Admin UI: `components` 86, `model` 49, `utils` 40, `hooks` 28 |
| `src/shared/services` | 199 | Client service layer, one folder per API (section 5) |
| `src/common/components` | 60 | Shared UI: PayeeDetails, PriceBreakdown, cart-component, CustomerInfo, collapsible-card, ReleaseNotes, SupportLogs, Header, Sidebar, NotificationBanner, Smartpad |
| `src/app/api` | 53 | Next.js route handlers (BFF) (section 6) |
| `src/common/lib` | 18 | Apollo client manager, currency formatting, etc. |
| `src/app/[locale]` | 18 | Localized pages and layouts (`(primebooking)`, `admin-panel`, `Refund`) |
| `src/modules/manage-booking` | 16 | Manage-booking models and a thin component layer; reuses prime-booking components |
| `src/common/utils` | 13 | `globalStoreUtils`, `featureUtils`, `flightData`, ... |
| `src/app/auth` | 9 | NextAuth integration |
| `src/common/store` | 3 | Zustand global store |
| `src/common/contexts` | 3 | `i18n-context` and others |
| `src/shared/servicesUtils` | 3 | Base REST service, endpoint config |
| `codegen/` | 3 | GraphQL codegen config |
| `test/` | 476 | Jest suites mirroring `src` |

## 4. Prime-booking module (`src/modules/prime-booking/components`)

| Sub-area | Files |
|----------|-------|
| `services` | 132 |
| `ancillaries` | 123 |
| `order-confirmation` | 114 |
| `flights` | 93 |
| `passengers-details` | 61 |
| `flight-result` | 53 |
| `cart` | 41 |
| `payment-link` | 29 |
| `visibility-wrapper`, `journey-bar`, `booking-steps`, `flight-booking`, `service-tabs`, `status-indicator`, `payment` | 2-4 each |

Notable internals:
- `visibility-wrapper/ComponentVisibilityWrapper.tsx` is used by 139 callers; it gates components by feature configuration.
- `ancillaries/store/ancillary.store.ts` (`useAncillaryStore`) is used 61 times.
- `ancillaries/models/service-catalogue.model.ts` (`Service`) is a core model used 55 times.
- `passengers-details/models/PassengerDetails.models.ts` is used 43 times.
- `flights/hooks/useCheckoutData.ts` and `services/utils/continue-button-processor-old.ts` have syntax regions the parser could not fully read (see section 9).

## 5. Service layer (`src/shared/services`)

One folder per backend capability, typically 3-5 files each (service, types, mapper/utils):

- Search and shop: `flightSearch`, `searchPanel`, `fareFamilies`, `fareNote`
- Cart and checkout: `one-shot-cart`, `retrieveCart`, `initiateCheckout`, `payment`, `payment-link`
- Ancillaries: `serviceCatalogue`, `addService`, `deleteService`, `addServiceCombo`, `deleteServiceCombo`, `addSeat`, `updateSeat`, `deleteSeat`, `seatMap`, `postSeatmap`, `postOrderAddSeat`, `postOrderService`
- Orders: `booking`, `bookingRecords`, `order-retrieve`, `order-confirmation`, `manage-order`, `passengers`, `customerInfo`
- Refund: `refund`, `refundEligibilites`
- Platform: `appconfig` (60 files, largest), `Appearance`, `rbac`, `token`, `middleware`, `internationalization`, `salesforce`, `generic`

`src/shared/servicesUtils` holds the base REST client (`BaseRestService`) and `config/endpoints.ts` (`ServiceEndpoint`, referenced 48 times).

## 6. API routes (`src/app/api`)

Route handlers mostly mirror the service folders (one route per operation, for example `add-seat`, `delete-service-combo`, `flight-search`, `checkout-initiate`, `refund`). Groups with several files:

| Group | Files |
|-------|-------|
| `crm` | 7 |
| `cms` | 4 |
| `payment-link` | 3 |
| `audit`, `auth`, `health` | 2 each |

Cross-cutting: `audit/serverAudit.ts` (`trackApiEvent`) is called from 74 places; `_lib` holds shared route helpers; `graphql` proxies GraphQL.

## 7. State, context, shared utilities

- **Global store**: Zustand `useGlobalStore` in `src/common/store/globalStore.ts` and `src/common/store/store/globalStore.ts`. Together they have about 340 usages, the most-referenced internal symbol. Two copies of the store file exist (see section 9).
- **i18n**: `useI18n()` in `src/common/contexts/i18n-context.tsx` (120 usages); translations come from `src/ui-key-translation.json`.
- **Feature flags**: `useCurrentFeatureUIID()` in `src/common/utils/featureUtils.ts` (59 usages).
- **Formatting**: `formatCurrency()` in `src/common/lib/currency-formatting.ts` (48 usages).
- **Apollo**: `ApolloClientManager` singleton in `src/common/lib/apollo-client-manager.ts`.

## 8. Dependencies

External packages by import count: `react` 421, `@nevioservicecenter/design-system` 261, `@testing-library/react` 221, `@vanilla-extract/css` 172, `@apollo/client` 135, `next` 75, `next-auth` 61.

Strongest internal dependencies (import/call edges, tests excluded):

| From | To | Edges |
|------|----|-------|
| prime-booking | common/store | 439 |
| admin-console | shared/services | 415 |
| prime-booking | shared/services | 387 |
| shared/services | shared/servicesUtils | 124 |
| prime-booking | common/contexts | 121 |
| app/api | common/constants | 111 |
| prime-booking | common/components | 104 |
| prime-booking | common/lib | 77 |
| prime-booking | common/utils | 72 |
| shared/services | common/store | 54 |

## 9. Observations and risks

- **Circular coupling**: `common/components` -> prime-booking (57), `common/store` -> prime-booking (37), `common/hooks` -> prime-booking (25), while prime-booking depends heavily on `common`. `common` is not independent of the booking module.
- **Duplicate store**: `common/store/globalStore.ts` and `common/store/store/globalStore.ts` both define `useGlobalStore`; consolidate.
- **Hub concentration**: `useGlobalStore`, `ComponentVisibilityWrapper`, `useI18n` and `trackApiEvent` are high-fan-in nodes, so changes there have a wide blast radius.
- **Size**: prime-booking has 668 files with `services`, `ancillaries` and `order-confirmation` each above 110; candidates for splitting into domains.
- **Parse issues**: syntax errors in `src/common/utils/globalStoreUtils.ts` (line 170), `useCheckoutData.ts` (line 91), `continue-button-processor-old.ts` (line 133) and two test files; extraction there is partial. The `-old` file suggests dead code.
- **No-symbol files**: 380 files yielded no symbols, mostly `index.ts` re-exports.

## 10. Querying the graph

```powershell
graphify query "how does the global store work"
graphify explain "useGlobalStore"
graphify path "ComponentVisibilityWrapper" "useGlobalStore"
```
