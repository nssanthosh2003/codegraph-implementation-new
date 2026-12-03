"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useGlobalStore } from "@/common/store/globalStore";
import { evaluateFieldPermission } from "@/shared/services/appconfig/Permissions";
// Use admin-console domain components
import {
  Sidebar,
  Appearance,
  FeatureMapping,
  RolesAndAccess,
  PassengerConfiguration,
  Language,
  DateAndTime,
  Carrier,
  Cabin,
  Currency,
  TripType,
  Waiver,
  Promotions,
  Discounts,
  FareFamily,
  LocationTable,
  FareTypes,
  LoyaltyProgram,
  SKUMapping
} from '../../';
import { ComponentVisibilityWrapper } from '@/modules/prime-booking/components/visibility-wrapper';
import { LoadingSpinner } from '@/common/components/ui/loading-spinner';
import UI_KEY_Translation from '@/ui-key-translation.json';

interface AdminConsoleProps {
  airlinecode: string;
}

export default function AdminConsole({ airlinecode }: AdminConsoleProps) {
  const router = useRouter();
  const pathname = usePathname();
  const fieldPermissions = useGlobalStore((state) => state.fieldPermissions);
  const userRoles = useGlobalStore((state) => state.userRoles);
  const requiredFields = useGlobalStore((state) => state.requiredFields);
  const isFieldPermissionsLoaded = useGlobalStore((state) => state.isFieldPermissionsLoaded);
  const [activeSection, setActiveSection] = useState("FeatureMapping");

  const mainPermissions = fieldPermissions['']?.fieldPermissions || {};
  const adminConsolePath = UI_KEY_Translation.features.adminConsole;
  const hasAdminConsolePermission = Object.prototype.hasOwnProperty.call(
    mainPermissions,
    adminConsolePath,
  );
  const adminConsoleAction = hasAdminConsolePermission
    ? evaluateFieldPermission(
        adminConsolePath,
        userRoles,
        mainPermissions,
        requiredFields,
      ).action
    : 'hide';
  const hasAdminConsoleAccess =
    adminConsoleAction !== 'hide' && adminConsoleAction !== 'disable';

  useEffect(() => {
    if (isFieldPermissionsLoaded && !hasAdminConsoleAccess) {
      const locale = pathname.split('/')[1] || 'en';
      router.replace(`/${locale}`);
    }
  }, [hasAdminConsoleAccess, isFieldPermissionsLoaded, pathname, router]);

  if (!isFieldPermissionsLoaded) {
    return <LoadingSpinner size="md" text="Checking Admin Console access..." />;
  }

  if (!hasAdminConsoleAccess) {
    return (
      <div className="flex flex-1 items-center justify-center bg-white" role="alert">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-700">Access Denied</h2>
          <p className="mt-2 text-gray-500">
            You do not have permission to access the Admin Console.
          </p>
        </div>
      </div>
    );
  }

  const sectionComponentKeys: Record<string, string> = {
    FeatureMapping: UI_KEY_Translation.components.adminConsoleFeatureMapping,
    RolesAndAccess: UI_KEY_Translation.components.adminConsoleRolesAndAccess,
    Appearance: UI_KEY_Translation.components.adminConsoleAppearance,
    AirportManagement: UI_KEY_Translation.components.adminConsoleAirportManagement,
    FareFamily: UI_KEY_Translation.components.adminConsoleFareFamily,
    FareTypes: UI_KEY_Translation.components.adminConsoleCommercialFareFamily,
    LoyaltyProgram: UI_KEY_Translation.components.adminConsoleLoyaltyProgram,
    TripType: UI_KEY_Translation.components.adminConsoleTripType,
    PassengerConfiguration: UI_KEY_Translation.components.adminConsolePassengerConfiguration,
    SKUMapping: UI_KEY_Translation.components.adminConsoleSkuMapping,
  };

  const renderActiveSection = () => {
    switch (activeSection) {
      case "FeatureMapping":
        return <FeatureMapping airlinecode={airlinecode} />;
      case "RolesAndAccess":
        return <RolesAndAccess airlinecode={airlinecode} />;
      case "Appearance":
        return <Appearance airlinecode={airlinecode} />;
      case "AirportManagement":
        return <LocationTable airlinecode={airlinecode} />;
      case 'Carrier':
        return <Carrier airlinecode={airlinecode} />;
      case 'Cabin':
        return <Cabin airlinecode={airlinecode} />;
      case 'Currency':
        return <Currency airlinecode={airlinecode} />;
      case 'FareTypes':
        return <FareTypes airlinecode={airlinecode} />;
      case 'FareFamily':
        return <FareFamily airlinecode={airlinecode} />;
      case 'LoyaltyProgram':
        return <LoyaltyProgram airlinecode={airlinecode} />;
      case 'TripType':
        return <TripType airlinecode={airlinecode} />;
      case 'Waiver':
        return <Waiver airlinecode={airlinecode} />;
      case 'Promotions':
        return <Promotions airlinecode={airlinecode} />;
      case 'Discounts':
        return <Discounts airlinecode={airlinecode} />;
      case "PassengerConfiguration":
        return <PassengerConfiguration airlinecode={airlinecode} />;
      case "SKUMapping":
        return <SKUMapping airlinecode={airlinecode}/>;
      case "Language":
        return <Language airlinecode={airlinecode} />;
      case "DateAndTime":
        return <DateAndTime airlinecode={airlinecode} />;
      default:
        return <FeatureMapping airlinecode={airlinecode} />;
    }
  };

  return (
    <ComponentVisibilityWrapper
      type="component"
      featureUI_ID={UI_KEY_Translation.features.adminConsole}
      componentUI_ID={UI_KEY_Translation.features.adminConsole}
      defaultVisible={true}
      defaultEnable={true}
    >
    <div data-track-view="admin_panel" style={{ display: 'flex', height: '100vh', width: '100%', backgroundColor: '#f8f9fa' }}>
      <Sidebar
        activeSection={activeSection}
        onSectionChange={setActiveSection}
      />
      <div style={{ flex: 1, width: 'calc(100% - 198px)', backgroundColor: 'white' }}>
        <ComponentVisibilityWrapper
          type="component"
          featureUI_ID={UI_KEY_Translation.features.adminConsole}
          componentUI_ID={sectionComponentKeys[activeSection]}
          defaultVisible={true}
          defaultEnable={true}
        >
          {renderActiveSection()}
        </ComponentVisibilityWrapper>
      </div>
    </div>
    </ComponentVisibilityWrapper>
  );
}

// Make AdminConsole available globally for microfrontend
if (typeof window !== "undefined") {
  (window as any).AdminConsoleModule = {
    default: AdminConsole,
  };
}