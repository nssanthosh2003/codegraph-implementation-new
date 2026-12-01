"use client";

import React, { useState } from 'react';
import {
  sidebarContainer,
  modulesHeader,
  menuList,
  menuItem,
  menuItemActive,
  menuContainer,
  modulesHeaderTab,
  menuItemWithSeparator,
  menuItemAfterSeparator
} from './Sidebar.css';
import { Button } from '@nevioservicecenter/design-system';
import { hidden } from '../Appearance/Appearance.css';
import { ComponentVisibilityWrapper } from '@/modules/prime-booking/components/visibility-wrapper';
import UI_KEY_Translation from '@/ui-key-translation.json';

interface SidebarProps {
  activeSection: string;
  onSectionChange: (section: string) => void;
}

interface MenuItem {
  id: string;
  label: string;
  hidden?: boolean;
  separator?: boolean;
}

const Sidebar: React.FC<SidebarProps> = ({ 
  activeSection, 
  onSectionChange
}) => {

  const [isCollapsed, setIsCollapsed] = useState(false)

  const menuItems: MenuItem[] = [
    { id: 'FeatureMapping', label: 'Feature Mapping'},
    { id: 'RolesAndAccess', label: 'Roles and Access',separator:true },
    { id: 'Appearance', label: 'Appearance' },
    { id: 'AirportManagement', label: 'Airport Management' },
    { id: 'FareFamily', label: 'Fare Family' },
    { id: 'FareTypes', label: 'Commercial Fare Family' },
    { id: 'LoyaltyProgram', label: 'Loyalty Program' },
    { id: 'TripType', label: 'Trip Type' },
    { id: 'Promotions', label: 'Promotions',  hidden: true  },
    { id: 'Discounts', label: 'Discounts',  hidden: true  },
    { id: 'Cabin', label: 'Cabin' , hidden: true },
    { id: 'Carrier', label: 'Carrier',   hidden: true },
    { id: 'Currency', label: 'Currency', hidden: true  },
    { id: 'Waiver', label: 'Waiver', hidden: true },
    { id: 'PassengerConfiguration', label: 'Passengers Configuration' },
    { id: 'SKUMapping', label: 'SKU Mapping'},
    { id: 'Language', label: 'Language', hidden: true },
    { id: 'DateAndTime', label: 'Date and Time', hidden: true },
  ];

  const handleMenuItemClick = (itemId: string) => {
    onSectionChange(itemId);
  };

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

  return (
    <div className={sidebarContainer({isCollapsed})}>
      <div className={menuContainer}>
        <div className={modulesHeaderTab}>
          <Button variant='teritary' color='black' onClick={()=>setIsCollapsed(!isCollapsed)}>
            <span className="material-symbols-outlined">menu</span>
          </Button>
          <div className={modulesHeader({isCollapsed})}>MODULES</div>
        </div>
        <ul className={menuList({isCollapsed})}>
          {menuItems.filter(item => !item.hidden).map((item, idx, arr) => {
            // Add menuItemAfterSeparator to the item immediately after a separator
            const isAfterSeparator = idx > 0 && arr[idx - 1].separator;
            const componentUI_ID = sectionComponentKeys[item.id];
            const menuItemElement = (
              <li
                className={[
                  menuItem,
                  activeSection === item.id ? menuItemActive : '',
                  item.separator ? menuItemWithSeparator : '',
                  isAfterSeparator ? menuItemAfterSeparator : ''
                ].join(' ')}
                onClick={() => handleMenuItemClick(item.id)}
              >
                {item.label}
              </li>
            );

            return componentUI_ID ? (
              <ComponentVisibilityWrapper
                key={item.id}
                type="component"
                featureUI_ID={UI_KEY_Translation.features.adminConsole}
                componentUI_ID={componentUI_ID}
                defaultVisible={true}
                defaultEnable={true}
              >
                {menuItemElement}
              </ComponentVisibilityWrapper>
            ) : (
              <React.Fragment key={item.id}>{menuItemElement}</React.Fragment>
            );
          })}
        </ul>
      </div>
    </div>
  );
};

export default Sidebar;