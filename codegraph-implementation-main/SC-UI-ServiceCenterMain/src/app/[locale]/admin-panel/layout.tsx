import { ReactNode } from 'react';
import AdminApolloWrapper from '@/common/lib/admin-apollo-wrapper';

export default function AdminLayout ({children}:{children:ReactNode}){
  return(
    <AdminApolloWrapper>
      <div className='bg-gray-50 min-h-screen'>
        {children}
      </div>
    </AdminApolloWrapper>
  )
}