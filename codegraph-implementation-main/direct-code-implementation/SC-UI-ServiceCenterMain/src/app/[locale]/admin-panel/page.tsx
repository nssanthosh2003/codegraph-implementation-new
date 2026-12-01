import Header from "@/common/components/Header/Header";
import { AdminConsole } from "@/modules/admin-console";
import AlertBanner from "@/common/components/NotificationBanner/NotificationBanner";
import ProtectedRoute from "@/common/lib/ProtectedRoute";
import PermissionGuard from "@/common/lib/PermissionGuard";
import AdminApolloWrapper from "@/common/lib/admin-apollo-wrapper";

export default function AdminPage() {
  const airlinecode = process.env.NEXT_PUBLIC_AIRLINECODE || '';
  return(
    <ProtectedRoute>
      {/* <PermissionGuard permission="AdminPanel" fallback={<div>Access Denied!</div>}> */}
    <div className="h-screen flex flex-col bg-gray-50 relative">
      <Header />
      {/* <AlertBanner /> */}
      <div className="flex flex-1 overflow-hidden">
        <div className="flex flex-1 overflow-hidden">
          <AdminApolloWrapper>
            <AdminConsole airlinecode={airlinecode}/>
          </AdminApolloWrapper>
        </div>
      </div>
    </div>
    {/* </PermissionGuard> */}
    </ProtectedRoute>
  )
}