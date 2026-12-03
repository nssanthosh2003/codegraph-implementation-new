"use client";

import { useEffect, useRef, useMemo, useState } from "react"
import { useSession } from "next-auth/react";
import Header from "@/common/components/Header/Header"
import NotificationBanner from "@/common/components/NotificationBanner/NotificationBanner"
import Space from "@/common/components/Space/Space"
import Sidebar from "@/common/components/Sidebar/Sidebar"
import RightPanel from "@/common/components/right-panel"
import { useStore } from "@/store"
import ProtectedRoute from "@/common/lib/ProtectedRoute"
import { PrimeBooking } from "@/modules/prime-booking"
import { ManageOrder, ManageOrderConfirmation } from "@/modules/manage-booking"
import { useFeatureMapping } from "@/common/hooks/useFeatureMapping"
import { useGlobalStore } from "@/common/store/globalStore"
import { BookingStep, useGlobalStore as useNewGlobalStore } from "@/common/store/store/globalStore"
import { evaluateFieldPermission } from "@/shared/services/appconfig/Permissions"
import { ComponentVisibilityWrapper } from "@/modules/prime-booking/components/visibility-wrapper"
import CustomerInfo from "@/common/components/CustomerInfo/CustomerInfo"
import UI_KEY_Translation from "@/ui-key-translation.json"

export default function HomePage() {
  const { setBookingStep } = useStore();
  const { data: session } = useSession();
  
  // State for manage order results (when user only has manage_order permission)
  const [manageOrderResult, setManageOrderResult] = useState<any>(null);

  // Use individual selectors to avoid object recreation issues
  const featureMapping = useGlobalStore((state: any) => state.featureMapping);
  const isFeatureMappingLoaded = useGlobalStore(
    (state: any) => state.isFeatureMappingLoaded,
  );
  
  // Get permissions state
  const fieldPermissions = useGlobalStore((state: any) => state.fieldPermissions);
  const userRoles = useGlobalStore((state: any) => state.userRoles);
  const currentRequestScope = useGlobalStore((state: any) => state.currentRequestScope);
  const requiredFields = useGlobalStore((state: any) => state.requiredFields);
  const isFieldPermissionsLoaded = useGlobalStore((state: any) => state.isFieldPermissionsLoaded);
  const activeStep = useNewGlobalStore((state) => state.activeStep)
  const setActiveStep = useNewGlobalStore((state) => state.setActiveStep)

  // Determine which module to render based on permissions
  const moduleToRender = useMemo(() => {
    if (!isFieldPermissionsLoaded) {
      // Still loading permissions, show nothing yet
      return null
    }

    const mainPermissions = fieldPermissions?.['']?.fieldPermissions || {}
    const hasModulePermission = (modulePath: string) =>
      Object.prototype.hasOwnProperty.call(mainPermissions, modulePath)

    // Check create_order permission
    const createOrderAction = hasModulePermission('create_order')
      ? evaluateFieldPermission(
          'create_order',
          userRoles,
          mainPermissions,
          requiredFields
        ).action
      : 'hide'

    // Check manage_order permission
    const manageOrderAction = hasModulePermission('manage_order')
      ? evaluateFieldPermission(
          'manage_order',
          userRoles,
          mainPermissions,
          requiredFields
        ).action
      : 'hide'

    

    // A disabled module is not a valid landing destination. Select only modules
    // that are visible and enabled for the current user.
    const canAccessModule = (action: string) => action !== 'hide' && action !== 'disable'

    // Determine which module to show
    if (canAccessModule(createOrderAction)) {
      return 'create_order'
    } else if (canAccessModule(manageOrderAction)) {
      return 'manage_order'
    } else {
      // Both hidden
      return 'none'
    }
  }, [fieldPermissions, userRoles, currentRequestScope, requiredFields, isFieldPermissionsLoaded])

  // Keep the navigation state aligned with permission-based module selection.
  // Without Create Order, Manage Order is the initial active destination.
  useEffect(() => {
    if (moduleToRender === 'manage_order' && activeStep !== BookingStep.ManageOrder) {
      setActiveStep(BookingStep.ManageOrder)
    }
  }, [moduleToRender, activeStep, setActiveStep])

  // useEffect(() => {
  //   // Initialize authentication token on app startup
  //   console.log('🔑 Initializing authentication token...')
  //   TokenService.initializeToken()
  //     .then(() => {
  //       console.log('✅ Token initialization completed')
  //     })
  //     .catch((error) => {
  //       console.error('❌ Token initialization failed:', error)
  //     })

  //   // Set the booking step to flights for home page
  //   setBookingStep("flights")
  // }, [setBookingStep])

  // Load feature mapping on mount and when the logged-in role changes.
  useEffect(() => {
    if (process.env.NEXT_PUBLIC_FEATURE_MAPPING_FLAG === "false") return;

    const rawRoles = (session as any)?.roles;
    const role = Array.isArray(rawRoles) ? rawRoles.join(",") : (rawRoles || "");
    const userRoles = Array.isArray(rawRoles) ? rawRoles : (rawRoles ? [rawRoles] : []);
    
    const { loadFeatureMapping } = useGlobalStore.getState();

    // Initial load with the logged-in user's role
    loadFeatureMapping(role).catch((error: unknown) => {
      console.error("❌ Feature mapping loading failed:", error);
    });
    
    // Note: Main permissions loading is now handled by PermissionsInitializer component
  }, [(session as any)?.roles]); // Re-run when the logged-in role changes

  // Log feature mapping when it's loaded
  useEffect(() => {
    if (isFeatureMappingLoaded && featureMapping) {
      console.log("🎯 RBAC Feature Mapping loaded in store:", featureMapping);
    }
  }, [featureMapping, isFeatureMappingLoaded]);

  // Reset manage order result when navigating away from manage_order module
  useEffect(() => {
    if (moduleToRender !== 'manage_order' && manageOrderResult) {
      setManageOrderResult(null);
    }
  }, [moduleToRender, manageOrderResult]);

  return (
    <ProtectedRoute>
      <div className="h-screen flex flex-col bg-gray-50 relative">
        <Header />
        {/* <NotificationBanner /> */}
        <Space />
        <div className="flex flex-1 overflow-hidden">
          <Sidebar />
          <div className="flex flex-1 overflow-hidden">
            {/* Render based on user permissions */}
            {moduleToRender === 'create_order' && (
              <>
                <ComponentVisibilityWrapper
                  type="component"
                  featureUI_ID={UI_KEY_Translation.features.createOrder}
                  componentUI_ID={UI_KEY_Translation.components.createOrder}
                  defaultVisible={true}
                >
                  <PrimeBooking />
                </ComponentVisibilityWrapper>
                <RightPanel />
              </>
            )}
            
            {moduleToRender === 'manage_order' && (
              <>
                <main className="flex-1 flex flex-col overflow-hidden bg-white" role="main" aria-label="Manage order">
                  <CustomerInfo />
                  {manageOrderResult ? (
                    <ManageOrderConfirmation
                      orderConfirmation={manageOrderResult}
                      onBack={() => setManageOrderResult(null)}
                    />
                  ) : (
                    <ManageOrder onOrderFound={(result) => setManageOrderResult(result)} />
                  )}
                </main>
                <RightPanel />
              </>
            )}
            
            {moduleToRender === 'none' && (
              <div className="flex items-center justify-center flex-1">
                <div className="text-center">
                  <h2 className="text-2xl font-bold text-gray-700 mb-2">
                    Access Denied
                  </h2>
                  <p className="text-gray-500">
                    You don't have permission to access any booking modules.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
