'use client'

import { ApolloProvider } from '@apollo/client'
import { getMainApolloClient } from './apollo-client-manager'
import { ReactNode } from 'react'

interface ApolloWrapperProps {
  children: ReactNode
}

export default function ApolloWrapper({ children }: ApolloWrapperProps) {
  // Use the new main Apollo client that can route to multiple endpoints
  const apolloClient = getMainApolloClient()
  
  return (
    <ApolloProvider client={apolloClient}>
      {children}
    </ApolloProvider>
  )
}
