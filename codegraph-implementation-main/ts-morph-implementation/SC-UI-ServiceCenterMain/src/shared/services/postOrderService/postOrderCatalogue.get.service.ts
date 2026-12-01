import { postOrderServiceService } from './postOrderServiceService';
import { OrderMetadata, ServiceQueryParams } from './api.services.models';

const postOrderCatalogueCache = new Map<string, any>();

export type PostOrderServiceFilterMode = 'meals' | 'baggage' | 'extras';

export type PostOrderAvailableService = {
  id: string;
  code?: string;
  passengerId?: string;
  flightId?: string;
  name: string;
  route?: string;
  price: number;
  currencyCode: string;
  unitLabel?: string;
  serviceCapping?: number;
  unitCapping?: number;
};

type SkuLike = {
  id: string;
  SKUId?: string;
  code?: string;
  SKUCode?: string;
  name?: string;
  SKUName?: string;
  unitType?: string;
  serviceCategory?: string;
  flightId?: string;
  flightIds?: string[];
  serviceCapping?: number;
  unitCapping?: number;
  price?: {
    totalPrices?: Array<{
      totalAmount?: number;
    }>;
    unitPrices?: Array<{
      flightIds?: string[];
    }>;
  };
  prices?: {
    totalPrices?: Array<{
      totalAmount?: number;
    }>;
  };
};

type ParsedService = {
  id: string;
  code?: string;
  name: string;
  unitType: string;
  category: string;
  price: number;
  route?: string;
  boundIndex: number;
  passengerId: string;
  flightId: string;
  serviceCapping: number;
  unitCapping: number;
};

function normalize(value?: string): string {
  return (value || '').toLowerCase().replace(/\s+/g, '');
}

function getCurrencyCode(response: any): string {
  const currencyData = response?.datalist?.currency;
  if (!currencyData) return '';
  return Object.keys(currencyData)[0] || '';
}

function buildRouteLabel(response: any, flightId?: string): string | undefined {
  if (!flightId) return undefined;
  const flight = response?.datalist?.flights?.[flightId];
  if (!flight) return undefined;
  const from = flight?.departure?.locationCode;
  const to = flight?.arrival?.locationCode;
  return from && to ? `${from}-${to}` : undefined;
}

function isModeMatch(sku: SkuLike, mode: PostOrderServiceFilterMode): boolean {
  const unitType = normalize(sku.unitType || '');

  if (mode === 'meals') {
    return unitType === 'meal';
  }

  if (mode === 'baggage') {
    return unitType === 'baggage';
  }

  return unitType === 'others';
}

function toParsedService(
  sku: SkuLike,
  route: string | undefined,
  boundIndex: number,
  passengerId: string,
  flightId: string
): ParsedService {
  const skuId = String(sku.id || sku.SKUId || '').trim();
  const skuCode = String(sku.code || sku.SKUCode || '').trim();
  const skuName = String(sku.name || sku.SKUName || '').trim();
  const skuPrice =
    sku.price?.totalPrices?.[0]?.totalAmount ??
    sku.prices?.totalPrices?.[0]?.totalAmount ??
    0;

  return {
    id: skuId,
    code: skuCode,
    name: skuName,
    unitType: sku.unitType || '',
    category: sku.serviceCategory || '',
    price: skuPrice,
    route,
    boundIndex,
    passengerId,
    flightId,
    serviceCapping: sku.serviceCapping ?? 1,
    unitCapping: sku.unitCapping ?? 1,
  };
}

function dedupeByKey(services: ParsedService[]): ParsedService[] {
  return services.filter(
    (service, index, list) =>
      list.findIndex(
        (item) =>
          item.id === service.id &&
          item.passengerId === service.passengerId &&
          item.flightId === service.flightId
      ) === index
  );
}

function flattenResponseServices(response: any): ParsedService[] {
  const services: ParsedService[] = [];
  const connections = response?.connections || [];

  connections.forEach((connection: any, boundIndex: number) => {
    const passengers = connection?.passengers || [];

    passengers.forEach((passenger: any) => {
      const passengerId = passenger?.id || '';

      (passenger?.SKUs || []).forEach((sku: SkuLike) => {
        const directSkuFlightIds = Array.isArray(sku?.flightIds)
          ? sku.flightIds
          : sku?.flightId
            ? [sku.flightId]
            : [];

        const unitPriceFlightIds = Array.isArray(sku?.price?.unitPrices)
          ? sku.price.unitPrices.flatMap((unitPrice: any) =>
              Array.isArray(unitPrice?.flightIds) ? unitPrice.flightIds : []
            )
          : [];

        const normalizedFlightIds = Array.from(
          new Set(
            [...directSkuFlightIds, ...unitPriceFlightIds]
              .map((id: any) => String(id || '').trim())
              .filter(Boolean)
          )
        );

        const fallbackRoute = connection?.origin && connection?.destination
          ? `${connection.origin}-${connection.destination}`
          : undefined;

        if (normalizedFlightIds.length > 0) {
          normalizedFlightIds.forEach((skuFlightId) => {
            services.push(
              toParsedService(
                sku,
                buildRouteLabel(response, skuFlightId) || fallbackRoute,
                boundIndex,
                passengerId,
                skuFlightId
              )
            );
          });
        } else {
          services.push(
            toParsedService(
              sku,
              fallbackRoute,
              boundIndex,
              passengerId,
              '*'
            )
          );
        }
      });

      (passenger?.availableServices || []).forEach((available: any) => {
        const sku = available?.SKU || {};
        const skuServices = Array.isArray(sku?.services) ? sku.services : [];
        const serviceFlightIds = skuServices
          .map((item: any) => String(item?.flightId || '').trim())
          .filter(Boolean);

        const directSkuFlightIds = Array.isArray(sku?.flightIds)
          ? sku.flightIds
          : sku?.flightId
            ? [sku.flightId]
            : [];

        const normalizedFlightIds = Array.from(
          new Set(
            [...serviceFlightIds, ...directSkuFlightIds]
              .map((id: any) => String(id || '').trim())
              .filter(Boolean)
          )
        );

        const fallbackRoute = connection?.origin && connection?.destination
          ? `${connection.origin}-${connection.destination}`
          : undefined;

        if (normalizedFlightIds.length > 0) {
          normalizedFlightIds.forEach((skuFlightId) => {
            services.push(
              toParsedService(
                sku,
                buildRouteLabel(response, skuFlightId) || fallbackRoute,
                boundIndex,
                passengerId,
                skuFlightId
              )
            );
          });
        } else {
          services.push(
            toParsedService(
              sku,
              fallbackRoute,
              boundIndex,
              passengerId,
              '*'
            )
          );
        }
      });

      (passenger?.segments || []).forEach((segment: any) => {
        const segmentFlightId = String(segment?.flightId || '');
        const route = buildRouteLabel(response, segmentFlightId);

        (segment?.SKUs || []).forEach((sku: SkuLike) => {
          services.push(
            toParsedService(
              sku,
              route,
              boundIndex,
              passengerId,
              segmentFlightId
            )
          );
        });
      });
    });
  });

  return services;
}

function filterByMode(services: ParsedService[], mode: PostOrderServiceFilterMode): ParsedService[] {
  return services.filter((service) =>
    isModeMatch(
      {
        id: service.id,
        name: service.name,
        unitType: service.unitType,
        serviceCategory: service.category,
      },
      mode
    )
  );
}

export async function getPostOrderServiceCatalogue(
  orderId: string,
  passengerId: string,
  flightId: string,
  boundIndex: number,
  selectedRoute: string | undefined,
  mode: PostOrderServiceFilterMode,
  params?: ServiceQueryParams,
  orderMeta?: OrderMetadata
): Promise<PostOrderAvailableService[]> {
  let response = postOrderCatalogueCache.get(orderId);
  if (!response) {
    response = await postOrderServiceService.getServicesCatalogueByOrderId(orderId, params, orderMeta);
    postOrderCatalogueCache.set(orderId, response);
  }

  const allServices = flattenResponseServices(response);
  if (allServices.length === 0) return [];

  const currencyCode = getCurrencyCode(response);

  const boundScoped = allServices.filter((service) => service.boundIndex === boundIndex);

  const routeNormalized = selectedRoute ? normalize(selectedRoute) : '';
  const flightScoped = boundScoped.filter((service) => {
    if (service.flightId === '*') return true;
    if (flightId && String(service.flightId) === String(flightId)) return true;
    if (routeNormalized && normalize(service.route) === routeNormalized) return true;
    return false;
  });

  const passengerFlightScoped = flightScoped.filter((service) => service.passengerId === passengerId);

  const strictMode = filterByMode(passengerFlightScoped, mode);
  const flightMode = filterByMode(flightScoped, mode);
  const boundMode = filterByMode(boundScoped, mode);

  const matchedServices =
    strictMode.length > 0
      ? strictMode
      : flightMode.length > 0
        ? flightMode
        : boundMode;

  const availableServices: PostOrderAvailableService[] = dedupeByKey(matchedServices).map((service) => ({
    id: service.id,
    code: service.code,
    passengerId: service.passengerId,
    flightId: service.flightId,
    name: service.name,
    route: service.route,
    price: service.price,
    currencyCode,
    serviceCapping: service.serviceCapping,
    unitCapping: service.unitCapping,
  }));

  return availableServices;
}