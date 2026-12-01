import '@testing-library/jest-dom';
import React from 'react';

(global as typeof globalThis & { React: typeof React }).React = React;

// Prevent vanilla-extract runtime errors from design-system theme imports in tests.
jest.mock('@nevioservicecenter/design-system/theme', () => ({
  themeVars: {
    color: {
      primary3: '#000000',
    },
    colors: {
      primary1: '#000000',
      neutral1: '#111111',
      neutral7: '#777777',
      neutral8: '#888888',
      danger1: '#ff0000',
      disabled1: '#cccccc',
    },
    spacing: {
      xxs: '2px',
      xs: '4px',
      sm: '8px',
      md: '16px',
      lg: '24px',
      xl: '32px',
    },
    fontSizes: {
      sm: '12px',
      md: '14px',
      lg: '16px',
    },
    lineHeights: {
      sm: '16px',
      md: '20px',
      lg: '24px',
    },
  },
}));

jest.mock('@/modules/prime-booking/components/visibility-wrapper/ComponentVisibilityWrapper', () => ({
  ComponentVisibilityWrapper: ({ children }: { children: any }) => children,
}));

// Prevent vanilla-extract runtime errors from design-system theme imports in tests.
jest.mock('@nevioservicecenter/design-system/theme', () => ({
  themeVars: {
    color: {
      primary3: '#000000',
    },
    colors: {
      primary1: '#000000',
      neutral1: '#111111',
      neutral7: '#777777',
      neutral8: '#888888',
      danger1: '#ff0000',
      disabled1: '#cccccc',
    },
    spacing: {
      xxs: '2px',
      xs: '4px',
      sm: '8px',
      md: '16px',
      lg: '24px',
      xl: '32px',
    },
    fontSizes: {
      sm: '12px',
      md: '14px',
      lg: '16px',
    },
    lineHeights: {
      sm: '16px',
      md: '20px',
      lg: '24px',
    },
  },
}));

jest.mock('@/modules/prime-booking/components/visibility-wrapper/ComponentVisibilityWrapper', () => ({
  ComponentVisibilityWrapper: ({ children }: { children: any }) => children,
}));

// CRITICAL: Set up fetch mock BEFORE any imports to prevent Apollo Client issues
const mockFetch = jest.fn().mockImplementation(() =>
  Promise.resolve({
    ok: true,
    status: 200,
    statusText: 'OK',
    headers: new Headers({'content-type': 'application/json'}),
    url: 'http://localhost:3000',
    redirected: false,
    type: 'basic',
    clone: function() { 
      return {
        json: () => Promise.resolve({}),
        text: () => Promise.resolve('{}'),
        arrayBuffer: () => Promise.resolve(new ArrayBuffer(0)),
        blob: () => Promise.resolve(new Blob()),
        formData: () => Promise.resolve(new FormData())
      };
    },
    json: () => Promise.resolve({}),
    text: () => Promise.resolve('{}'),
    blob: () => Promise.resolve(new Blob()),
    arrayBuffer: () => Promise.resolve(new ArrayBuffer(0)),
    formData: () => Promise.resolve(new FormData()),
    body: null,
    bodyUsed: false
  } as unknown as Response)
);

// Set up comprehensive fetch API mocking for Apollo Client
global.fetch = mockFetch;
Object.defineProperty(global, 'fetch', {
  value: mockFetch,
  writable: true,
  configurable: true
});

// Mock Headers constructor for Apollo Client
if (typeof global.Headers === 'undefined') {
  global.Headers = class Headers {
    private headers: Map<string, string> = new Map();
    
    constructor(init?: HeadersInit) {
      if (init) {
        if (typeof init === 'object' && init !== null) {
          Object.entries(init).forEach(([key, value]) => {
            this.headers.set(key.toLowerCase(), String(value));
          });
        }
      }
    }
    
    get(name: string): string | null { 
      return this.headers.get(name.toLowerCase()) || null; 
    }
    set(name: string, value: string): void { 
      this.headers.set(name.toLowerCase(), value); 
    }
    has(name: string): boolean { 
      return this.headers.has(name.toLowerCase()); 
    }
    append(name: string, value: string): void { 
      const existing = this.headers.get(name.toLowerCase());
      this.headers.set(name.toLowerCase(), existing ? `${existing}, ${value}` : value);
    }
    delete(name: string): void { 
      this.headers.delete(name.toLowerCase()); 
    }
    forEach(callback: (value: string, key: string) => void): void { 
      this.headers.forEach((value, key) => callback(value, key));
    }
    entries(): IterableIterator<[string, string]> { 
      return this.headers.entries(); 
    }
    keys(): IterableIterator<string> { 
      return this.headers.keys(); 
    }
    values(): IterableIterator<string> { 
      return this.headers.values(); 
    }
    [Symbol.iterator](): IterableIterator<[string, string]> { 
      return this.headers.entries(); 
    }
  };
}

// Mock Request for Apollo Client
if (typeof global.Request === 'undefined') {
  global.Request = class Request {
    url: string;
    method: string;
    headers: Headers;
    body: any;
    bodyUsed: boolean = false;
    cache: RequestCache = 'default';
    credentials: RequestCredentials = 'same-origin';
    destination: RequestDestination = '' as RequestDestination;
    integrity: string = '';
    keepalive: boolean = false;
    mode: RequestMode = 'same-origin';
    redirect: RequestRedirect = 'follow';
    referrer: string = '';
    referrerPolicy: ReferrerPolicy = '' as ReferrerPolicy;
    signal: AbortSignal = new AbortController().signal;
    
    constructor(input: RequestInfo | URL, init?: RequestInit) {
      this.url = typeof input === 'string' ? input : input.toString();
      this.method = init?.method || 'GET';
      this.headers = new Headers(init?.headers);
      this.body = init?.body || null;
    }
    
    clone(): Request { return new Request(this.url, { method: this.method, headers: this.headers, body: this.body }); }
    async json(): Promise<any> { return {}; }
    async text(): Promise<string> { return '{}'; }
    async blob(): Promise<Blob> { return new Blob(); }
    async arrayBuffer(): Promise<ArrayBuffer> { return new ArrayBuffer(0); }
    async formData(): Promise<FormData> { return new FormData(); }
  } as any;
}

// Mock Response for Apollo Client
if (typeof global.Response === 'undefined') {
  global.Response = class Response {
    ok: boolean = true;
    status: number = 200;
    statusText: string = 'OK';
    headers: Headers = new Headers();
    url: string = 'http://localhost:3000';
    redirected: boolean = false;
    type: ResponseType = 'basic';
    body: any = null;
    bodyUsed: boolean = false;
    
    constructor(body?: BodyInit | null, init?: ResponseInit) {
      this.status = init?.status || 200;
      this.statusText = init?.statusText || 'OK';
      this.headers = new Headers(init?.headers);
      this.ok = this.status >= 200 && this.status < 300;
    }
    
    clone(): Response { 
      return new Response(this.body, { 
        status: this.status, 
        statusText: this.statusText, 
        headers: this.headers 
      }); 
    }
    async json(): Promise<any> { return {}; }
    async text(): Promise<string> { return '{}'; }
    async blob(): Promise<Blob> { return new Blob(); }
    async arrayBuffer(): Promise<ArrayBuffer> { return new ArrayBuffer(0); }
    async formData(): Promise<FormData> { return new FormData(); }
  } as any;
}

// Ensure fetch implementation is detected by Apollo Client
Object.defineProperty(globalThis, 'fetch', {
  value: mockFetch,
  writable: true,
  configurable: true
});

// Mock Apollo Client dependencies
const mockApolloClient = {
  query: jest.fn().mockResolvedValue({ data: {} }),
  mutate: jest.fn().mockResolvedValue({ data: {} }),
  cache: { 
    writeQuery: jest.fn(), 
    readQuery: jest.fn(),
    extract: jest.fn(() => ({})),
    restore: jest.fn()
  },
  resetStore: jest.fn(),
};

const mockHttpLink = {
  request: jest.fn().mockResolvedValue({ data: {} }),
};

jest.mock('@apollo/client', () => {
  const original = jest.requireActual('@apollo/client');
  return {
    ...original,
    useQuery: jest.fn(() => ({
      data: null,
      loading: false,
      error: null,
      refetch: jest.fn(),
      fetchMore: jest.fn(),
      updateQuery: jest.fn(),
    })),
    useMutation: jest.fn(() => [
      jest.fn().mockResolvedValue({ data: {} }),
      { data: null, loading: false, error: null }
    ]),
    ApolloClient: jest.fn().mockImplementation(() => mockApolloClient),
    InMemoryCache: jest.fn(() => ({
      extract: jest.fn(() => ({})),
      restore: jest.fn(),
      evict: jest.fn(),
      gc: jest.fn(),
    })),
    createHttpLink: jest.fn(() => mockHttpLink),
    gql: jest.fn((template, ...substitutions) => {
      let result = template[0];
      for (let i = 0; i < substitutions.length; i++) {
        result += substitutions[i] + template[i + 1];
      }
      return {
        kind: 'Document',
        definitions: [{ kind: 'OperationDefinition', name: { value: 'MockQuery' } }]
      };
    }),
    ApolloProvider: ({ children }: { children: any }) => children,
  };
});

// Mock global store
const mockStore = {
  searchDetails: {},
  checkoutResponse: null,
  initiateResIds: null,
  boundServices: [],
  passengersInfo: {},
  setSearchDetails: jest.fn(),
  setCheckoutResponse: jest.fn(),
  setInitiateResIds: jest.fn(),
  setBoundServices: jest.fn(),
  setPassengersInfo: jest.fn(),
  updateConnection: jest.fn(),
  clearConnections: jest.fn(),
  setFlightUpdateIndex: jest.fn(),
  setCartData: jest.fn(),
  getConnections: jest.fn(() => []),
  setFlightUpdate: jest.fn(),
};

// Create a function mock for the hook
const mockUseGlobalStore = jest.fn((selector?: (state: any) => any) => {
  if (typeof selector === 'function') {
    return selector(mockStore);
  }
  return mockStore;
});

// Add getState method to the function
Object.assign(mockUseGlobalStore, {
  getState: jest.fn(() => mockStore)
});

jest.mock('@/common/store/globalStore', () => ({
  useGlobalStore: mockUseGlobalStore,
}));

// Mock secondary global store (store/globalStore)
const mockSecondaryGlobalStore = jest.fn(() => ({
  setCartData: jest.fn(),
  getConnections: jest.fn(() => []),
  setFlightUpdate: jest.fn(),
  clearConnections: jest.fn(),
  setActiveStep: jest.fn(),
  departureDate: '2026-01-15',
}));

Object.assign(mockSecondaryGlobalStore, {
  getState: jest.fn(() => ({
    setCartData: jest.fn(),
    getConnections: jest.fn(() => []),
    setFlightUpdate: jest.fn(),
    clearConnections: jest.fn(),
    setActiveStep: jest.fn(),
    departureDate: '2026-01-15',
  })),
});

jest.mock('@/common/store/store/globalStore', () => ({
  useGlobalStore: mockSecondaryGlobalStore,
  useSetConnections: jest.fn(() => jest.fn()),
  useAddConnection: jest.fn(() => jest.fn()),
  useUpdateConnection: jest.fn(() => jest.fn()),
  useSetUiLocked: jest.fn(() => jest.fn()),
  useUiLocked: jest.fn(() => false),
  useIsSecureFlight: jest.fn(() => false),
  BookingStep: { Seats: 'seat' },
}));

// Mock feature mapping service
jest.mock('@/shared/services/appconfig/FeatureMapping/useFeatureMapping', () => ({
  useGetFeatureMapping: jest.fn(() => ({
    data: { getFeatureMapping: {} },
    loading: false,
    error: null,
  })),
  getFeatureMappingService: jest.fn().mockResolvedValue({}),
}));

// Mock app config client that uses Apollo Client  
jest.mock('@/shared/services/appconfig/client', () => ({
  appConfigClient: mockApolloClient,
  getAppConfigClient: jest.fn(() => mockApolloClient),
}));

// Mock Apollo client manager with comprehensive HTTP link support  
jest.mock('@/common/lib/apollo-client-manager', () => ({
  getApolloClient: jest.fn(() => mockApolloClient),
  ApolloClientManager: jest.fn().mockImplementation(() => ({
    getClient: jest.fn(() => mockApolloClient),
    createEndpointClient: jest.fn(() => mockApolloClient),
  })),
}));

// Mock HTTP link creation for Apollo Client
jest.mock('@apollo/client/link/http', () => ({
  createHttpLink: jest.fn(() => mockHttpLink),
  HttpLink: jest.fn().mockImplementation(() => mockHttpLink),
}));

// Mock all Apollo Client link types
jest.mock('@apollo/client/link/error', () => ({
  onError: jest.fn(() => mockHttpLink),
  ErrorLink: jest.fn().mockImplementation(() => mockHttpLink),
}));

jest.mock('@apollo/client/link/context', () => ({
  setContext: jest.fn(() => mockHttpLink),
}));

jest.mock('@nevioservicecenter/design-system/theme', () => ({
  themeVars: {
    color: {
      mutedText: '#667085',
      primary1: '#0C66E1',
    },
    colors: {
      mutedText: '#667085',
    },
  },
}));

// Mock currency formatting
jest.mock('@/common/lib/currency-formatting', () => ({
  formatCurrency: jest.fn((amount, code) => {
    if (code === 'USD') return `$${amount.toFixed(2)}`;
    if (code === 'EUR') return `€${amount.toFixed(2)}`;
    return `${amount.toFixed(2)}`;
  }),
}));

// Mock models and data utils
jest.mock('@/modules/prime-booking/components/flights/models/FlightResultLists/flightData.models', () => ({
  getConnections: jest.fn(() => []),
}));

// Mock other missing services
jest.mock('@/shared/services/initiateCheckout', () => ({
  initiateCheckoutService: jest.fn(),
}));

jest.mock('@/shared/services/searchPanel', () => ({
  searchPanelService: jest.fn(),
}));

// Mock window.matchMedia
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: jest.fn().mockImplementation(query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: jest.fn(),
    removeListener: jest.fn(),
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    dispatchEvent: jest.fn(),
  })),
});

// Mock IntersectionObserver
global.IntersectionObserver = class IntersectionObserver {
  constructor() {}
  disconnect() {}
  observe() {}
  takeRecords() {
    return [];
  }
  unobserve() {}
} as any;

// Mock ResizeObserver
global.ResizeObserver = class ResizeObserver {
  constructor() {}
  disconnect() {}
  observe() {}
  unobserve() {}
} as any;

// Suppress console errors in tests
const originalError = console.error;
const originalWarn = console.warn;
beforeAll(() => {
  console.error = (...args: any[]) => {
    if (
      typeof args[0] === 'string' &&
      (args[0].includes('Warning: ReactDOM.render') ||
       args[0].includes('Not implemented: HTMLFormElement.prototype.submit') ||
       args[0].includes('Warning: React.createElement') ||
       args[0].includes('Invariant Violation') ||
       args[0].includes('Apollo Client'))
    ) {
      return;
    }
    originalError.call(console, ...args);
  };
  
  console.warn = (...args: any[]) => {
    if (
      typeof args[0] === 'string' &&
      (args[0].includes('ComponentDidMount') ||
       args[0].includes('findDOMNode'))
    ) {
      return;
    }
    originalWarn.call(console, ...args);
  };
});

afterAll(() => {
  console.error = originalError;
});
