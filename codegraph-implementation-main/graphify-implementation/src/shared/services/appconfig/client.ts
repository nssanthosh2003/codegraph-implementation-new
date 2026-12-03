import { ApolloClient, InMemoryCache, createHttpLink, from } from "@apollo/client";
import { setContext } from "@apollo/client/link/context";
import { addTraceIdToHeaders } from "@/common/utils/traceUtils";

const httpLink = createHttpLink({
  uri: '/api/appconfig',
});

const sessionLink = setContext((_, { headers }) => ({
  headers: addTraceIdToHeaders({ ...headers }),
}));

export const client = new ApolloClient({
  link: from([sessionLink, httpLink]),
  cache: new InMemoryCache(),
});