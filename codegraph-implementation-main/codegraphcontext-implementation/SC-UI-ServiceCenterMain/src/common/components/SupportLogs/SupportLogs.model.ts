export interface SupportLogs {
  traceId: string;
  errors: Error[];
}

export interface Error {
  timestamp: string;
  message: string;
  requestId: string;
}