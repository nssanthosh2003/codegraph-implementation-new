import { useState, useEffect } from "react";
import { InputField } from "@nevioservicecenter/design-system";
import { themeVars } from "@nevioservicecenter/design-system/theme";
import { useI18n } from "@/common/contexts/i18n-context";
import {
  getFilteredPassengerTypes,
  getAvailableDiscountCodes,
  getAvailableLoyaltyPrograms,
  getPassengerCount,
  validatePassenger,
  validatePassengerCount,
} from "../../utils";
import * as styles from "./PassengerFormFields.css";
import { PassengerFormFieldsProps } from "../../models/flight-search.model";
import { fieldMiddleWare } from "@/shared/services/middleware/feature-mapping/field.middleware";
import { ComponentVisibilityWrapper } from "../../../../../visibility-wrapper/ComponentVisibilityWrapper";
import UI_KEY_Translation from "@/ui-key-translation.json";

export default function PassengerFormFields({
  passenger,
  searchPanelData,
  flightSearch,
  additionalPassengers,
  index,
  onPassengerChange,
  disabled,
  featureUI_ID,
}: PassengerFormFieldsProps) {
  const { getHomeLabel } = useI18n();
  const passengerComponentUIID = index !== undefined
    ? UI_KEY_Translation.components["additionalPassenger"]
    : UI_KEY_Translation.components["flightSearch"];

  const isInfantPassenger = passenger.guestType.toLowerCase().includes("infant");
  const isDiscountCodeRequired = fieldMiddleWare.isRequired(
    featureUI_ID,
    UI_KEY_Translation.components["flightSearch"],
    UI_KEY_Translation.fields["passengerDiscountCode"],
    false,
  );
  const isLoyaltyRequired = fieldMiddleWare.isRequired(
    featureUI_ID,
    UI_KEY_Translation.components["flightSearch"],
    UI_KEY_Translation.fields["passengerLoyaltyProgramCode"],
    false,
  );
  const isMemberIdRequired = fieldMiddleWare.isRequired(
    featureUI_ID,
    UI_KEY_Translation.components["flightSearch"],
    UI_KEY_Translation.fields["passengerMemberId"],
    false,
  );
  const showDiscountRequired = isDiscountCodeRequired && !isInfantPassenger;
  const showLoyaltyRequired = isLoyaltyRequired && !isInfantPassenger;
  const showMemberIdRequired = isMemberIdRequired && !isInfantPassenger;

  const [loyaltyDisplayValue, setLoyaltyDisplayValue] = useState(() =>
    passenger.loyaltyProgram
      ? (getAvailableLoyaltyPrograms(searchPanelData).find(
          (loy: any) => loy.code === passenger.loyaltyProgram,
        )?.name ?? passenger.loyaltyProgram)
      : "",
  );

  useEffect(() => {
    const name = passenger.loyaltyProgram
      ? (getAvailableLoyaltyPrograms(searchPanelData).find(
          (loy: any) => loy.code === passenger.loyaltyProgram,
        )?.name ?? passenger.loyaltyProgram)
      : "";
    setLoyaltyDisplayValue(name);
  }, [passenger.loyaltyProgram]);

  // Create a unique identifier for test IDs
  // Use 'main' for the primary passenger (when index is undefined) or the actual index for additional passengers
  const testIdSuffix = index !== undefined ? index + 1 : "main";

  return (
    <ComponentVisibilityWrapper
      type="component"
      featureUI_ID={featureUI_ID}
      componentUI_ID={passengerComponentUIID}
      defaultVisible={true}
      defaultEnable={true}
    >
      <ComponentVisibilityWrapper
        type="field"
        featureUI_ID={featureUI_ID}
        componentUI_ID={UI_KEY_Translation.components["flightSearch"]}
        fieldUI_ID={UI_KEY_Translation.fields["passengerTypeSelection"]}
        defaultVisible={true}
        defaultEnable={true}
      >
        <InputField
          type="dropdown"
          label={getHomeLabel("passengers", "Passengers")}
          hoverBorderWidth="1.5px"
          hoverBorderColor="#000000"
          options={getFilteredPassengerTypes(
            searchPanelData,
            flightSearch,
            additionalPassengers,
            index,
          )}
          optionKey="name"
          value={(() => {
                if (passenger.count <= 1) return passenger.guestType;

                const match = passenger.guestType.match(/^(.+?)\s*(\(.*\))?$/);
                const word = match?.[1] ?? passenger.guestType;
                const code = match?.[2] ? ` ${match[2]}` : "";

                let plural;

                if (word.startsWith("Child")) {
                plural = word.replace(/^Child/, "Children");
                } else {
                plural = `${word}s`;
                }

                return `${plural}${code}`;
                })()}
          onChange={(value) => onPassengerChange("guestType", value)}
          disabled={disabled}
          requiredFieldColor={themeVars.color.primary3}
          error={validatePassenger(
            passenger.guestType,
            searchPanelData,
            flightSearch,
            additionalPassengers,
          )}
          testId={`passenger-guestType-${testIdSuffix}`}
          required={fieldMiddleWare.isRequired(
            featureUI_ID,
            UI_KEY_Translation.components["flightSearch"],
            UI_KEY_Translation.fields["passengerTypeSelection"],
            true,
          )}
        />
      </ComponentVisibilityWrapper>

      <ComponentVisibilityWrapper
        type="field"
        featureUI_ID={featureUI_ID}
        componentUI_ID={UI_KEY_Translation.components["flightSearch"]}
        fieldUI_ID={UI_KEY_Translation.fields["passengerCountStepper"]}
        defaultVisible={true}
        defaultEnable={true}
      >
      <div className={styles.counterWrapper}>
        <InputField
          type="counter"
          label={getHomeLabel("count", "Count")}
          lowerLimit={1}
          hoverBorderWidth="1.5px"
          hoverBorderColor="#000000"
          upperLimit={getPassengerCount(
            searchPanelData,
            passenger.guestType,
            flightSearch.count,
            flightSearch.guestType,
            additionalPassengers,
            index,
            index === undefined,
          )}
          value={passenger.count}
          onChange={(value) => onPassengerChange("count", value)}
          disabled={disabled}
          requiredFieldColor={themeVars.color.primary3}
          error={validatePassengerCount(
            passenger.count,
            passenger.guestType,
            searchPanelData,
            flightSearch,
            additionalPassengers,
          )}
          required={fieldMiddleWare.isRequired(
            featureUI_ID,
            UI_KEY_Translation.components["flightSearch"],
            UI_KEY_Translation.fields["passengerCountStepper"],
            true,
          )}
          testId={`passenger-count-${testIdSuffix}`}
          aria-label={`Number of ${passenger.guestType} passengers`}
        />
      </div>
      </ComponentVisibilityWrapper>

      <ComponentVisibilityWrapper
        type="field"
        featureUI_ID={featureUI_ID}
        componentUI_ID={UI_KEY_Translation.components["flightSearch"]}
        fieldUI_ID={UI_KEY_Translation.fields["passengerDiscountCode"]}
        defaultVisible={true}
        defaultEnable={true}
      >
        <InputField
          type="searchable-dropdown"
          value={passenger.discountCode}
          placeholder={getHomeLabel("placeholder_discount", "e.g. abc12345")}
          label={getHomeLabel("discount_code", "Discount Code")}
          iconVisible={false}
          disabled={disabled}
          hoverBorderWidth="1.5px"
          hoverBorderColor="#000000"
          filterFunction={(input: string) =>
            getAvailableDiscountCodes(
              searchPanelData,
              passenger.guestType,
            ).filter(
              (disc: any) =>
                disc.code.toLowerCase().includes(input.toLowerCase()),
            )
          }
          optionKey="code"
          onChange={(value) => onPassengerChange("discountCode", value)}
          error={[
            {
              condition: (passenger.discountCode &&
                !getAvailableDiscountCodes(searchPanelData, passenger.guestType)
                  .map((dis: any) => dis.code)
                  .includes(passenger.discountCode)) as boolean,
              message: "Please select a Code from the list",
            },
          ]}
          required={showDiscountRequired}
          testId={`passenger-discountCode-${testIdSuffix}`}
        />
      </ComponentVisibilityWrapper>

      <ComponentVisibilityWrapper
        type="field"
        featureUI_ID={featureUI_ID}
        componentUI_ID={UI_KEY_Translation.components["flightSearch"]}
        fieldUI_ID={UI_KEY_Translation.fields["passengerLoyaltyProgramCode"]}
        defaultVisible={true}
        defaultEnable={true}
        >
        <div onKeyDown={(e) => {
          if (e.key === 'Tab') {
            const lower = loyaltyDisplayValue.toLowerCase();
            const results = getAvailableLoyaltyPrograms(searchPanelData).filter(
              (loy: any) => loy.code.toLowerCase().includes(lower) || loy.name.toLowerCase().includes(lower)
            ).sort((a: any, b: any) => {
              const aExact = a.code.toLowerCase() === lower || a.name.toLowerCase() === lower ? -1 : 0;
              const bExact = b.code.toLowerCase() === lower || b.name.toLowerCase() === lower ? -1 : 0;
              if (aExact !== bExact) return aExact - bExact;
              const aStarts = (a.code.toLowerCase().startsWith(lower) || a.name.toLowerCase().startsWith(lower)) ? 0 : 1;
              const bStarts = (b.code.toLowerCase().startsWith(lower) || b.name.toLowerCase().startsWith(lower)) ? 0 : 1;
              return aStarts - bStarts;
            });
            const first = results[0];
            if (first && first.name !== loyaltyDisplayValue) {
              e.preventDefault();
              setLoyaltyDisplayValue(first.name);
              onPassengerChange("loyaltyProgram", first.code);
            }
          }
        }}>
        <InputField
          type="searchable-dropdown"
          value={loyaltyDisplayValue}
          placeholder={getHomeLabel("placeholder_loyalty", "Enter the loyalty program")}
          label={getHomeLabel("loyalty_program", "Loyalty Program")}
          iconVisible={false}
          disabled={disabled || passenger.guestType.toLowerCase().includes("infant")}
          disableSort={true}
          hoverBorderWidth="1.5px"
          hoverBorderColor="#000000"
          filterFunction={(input: string) => {
            const lower = input.toLowerCase();
            const matches = getAvailableLoyaltyPrograms(searchPanelData).filter(
              (loy: any) =>
                loy.code.toLowerCase().includes(lower) ||
                loy.name.toLowerCase().includes(lower),
            );
            return matches.sort((a: any, b: any) => {
              const aExact = a.code.toLowerCase() === lower || a.name.toLowerCase() === lower ? -1 : 0;
              const bExact = b.code.toLowerCase() === lower || b.name.toLowerCase() === lower ? -1 : 0;
              if (aExact !== bExact) return aExact - bExact;
              const aStarts = (a.code.toLowerCase().startsWith(lower) || a.name.toLowerCase().startsWith(lower)) ? 0 : 1;
              const bStarts = (b.code.toLowerCase().startsWith(lower) || b.name.toLowerCase().startsWith(lower)) ? 0 : 1;
              return aStarts - bStarts;
            });
          }}
          optionKey="name"
          onChange={(value) => {
            setLoyaltyDisplayValue(value);
            const program = getAvailableLoyaltyPrograms(searchPanelData).find(
              (loy: any) => loy.name.toLowerCase() === value.toLowerCase(),
            );
            if (program) {
              onPassengerChange("loyaltyProgram", program.code);
            } else if (!value) {
              onPassengerChange("loyaltyProgram", "");
            }
          }}
          error={[
            {
              condition: (passenger.loyaltyProgram &&
                !getAvailableLoyaltyPrograms(searchPanelData)
                  .map((loy: any) => loy.code)
                  .includes(passenger.loyaltyProgram)) as boolean,
              message: `No results found for ${passenger.loyaltyProgram}`,
            },
            {
              condition: showLoyaltyRequired && !!passenger.memberId && !passenger.loyaltyProgram,
              message: "Loyalty Program is required",
            },
          ]}
          required={showLoyaltyRequired}
          testId={`passenger-loyaltyProgram-${testIdSuffix}`}
        />
        </div>
        
      </ComponentVisibilityWrapper>

      <ComponentVisibilityWrapper
        type="field"
        featureUI_ID={featureUI_ID}
        componentUI_ID={UI_KEY_Translation.components["flightSearch"]}
        fieldUI_ID={UI_KEY_Translation.fields["passengerMemberId"]}
        defaultVisible={true}
        defaultEnable={true}
      >
        <InputField
          value={passenger.memberId}
          label={getHomeLabel("member_id", "Member ID")}
          placeholder={getHomeLabel("placeholder_member", "e.g. 36215254")}
          onChange={(value) => onPassengerChange("memberId", value)}
          hoverBorderWidth="1.5px"
          hoverBorderColor="#000000"
          disabled={disabled || passenger.guestType.toLowerCase().includes("infant")}
          error={[
            {
              condition: showMemberIdRequired && !!passenger.loyaltyProgram && !passenger.memberId,
              message: "Member ID is required",
            },
          ]}
          required={showMemberIdRequired}
          testId={`passenger-memberId-${testIdSuffix}`}
        />
      </ComponentVisibilityWrapper>
    </ComponentVisibilityWrapper>
  );
}
