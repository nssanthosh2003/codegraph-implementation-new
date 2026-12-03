'use client'

import { ApolloProvider } from '@apollo/client'
import { client } from '../../shared/services/appconfig/client'
import { ReactNode } from 'react'

interface AdminApolloWrapperProps {
  children: ReactNode
}

export default function AdminApolloWrapper({ children }: AdminApolloWrapperProps) {
  return (
    <ApolloProvider client={client}>
      {children}
    </ApolloProvider>
  )
}