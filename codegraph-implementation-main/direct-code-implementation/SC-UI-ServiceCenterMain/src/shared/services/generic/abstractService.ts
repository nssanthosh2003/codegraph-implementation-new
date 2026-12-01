export interface AbstractService<INPUT, REQ, RES> {
    initiateRequest (request: INPUT): Promise<RES>;
    buildRequest (request: INPUT): REQ;
}