import { useEffect, useRef, useState } from 'react'
import { InputField, DOBPicker } from '@nevioservicecenter/design-system'
import { themeVars } from '@nevioservicecenter/design-system/theme'
import { useI18n } from '@/common/contexts/i18n-context'
import { fieldMiddleWare } from '@/shared/services/middleware'
import { ComponentVisibilityWrapper } from '@/modules/prime-booking/components/visibility-wrapper/ComponentVisibilityWrapper'
import keyTrans from '@/ui-key-translation.json'
import { PersonalDetail as PersonalDetailModel, PersonalErrorDetail, PassengerErrorType } from '../../models/PassengerDetails.models'
import { getTestId } from '../../utils/PassengerDetails.utils'
import * as styles from './PersonalDetails.css'
import type { PersonalDetailsProps } from '../../models/PersonalDetails.models'
import {
	getDatePickerValue, mapTitleGender, getDOBDateBounds
} from '../../utils/PersonalDetails.utils'
import { useGlobalStore } from '@/common/store/store/globalStore'
import { FieldConfig } from '../../models/Config.models'
import { getDatePickerError } from '../../utils/PersonalDetails.utils'
import {
	getErrorScenario,
	getNameFromAllowedValues,
	getValueFromAllowedValues,
} from '../../utils/PassengerCommon.utils';
import { isPassengerFieldRequired } from '../../utils/requiredField.utils'
import { type HomeLabels } from '@/common/types/home-labels'
import { usePassengerPermissionContext } from '../../utils/passengerPermission.utils'

export function PersonalDetails({
	passengerId,
	passengerIndex,
	currentFormData,
	currentFormErrorData,
	onFieldChange,
	onErrorChange,
	fieldConfigs,
	setPassengerAssociationStatus,
	passengerAssociations,
	isAdult,
	passengerType,
	isInternationalFlight,
	isFormLocked = false,
	isReadOnly
}: PersonalDetailsProps) {

	const { getHomeLabel } = useI18n()
	const {
		permissionFeatureUIID,
		personalDetailsComponentUIID,
		getPersonalFieldUIID,
	} = usePassengerPermissionContext()
	const currentFeatureUIID = permissionFeatureUIID
	const titleRef = useRef<HTMLDivElement>(null)
	const genderRef = useRef<HTMLDivElement>(null)
	const associationRef = useRef<HTMLDivElement>(null);
	const isRequired = (fieldKey: Parameters<typeof isPassengerFieldRequired>[1]) => {
		const fieldMap = {
			gender: 'passengerGender',
			loyaltyProgram: 'passengerLoyaltyProgramCodePassengerForm',
			memberId: 'passengerMemberIdPassengerForm',
		} as const
		const mappedField = fieldMap[fieldKey as keyof typeof fieldMap]
		return mappedField
			? fieldMiddleWare.isRequired(
					permissionFeatureUIID,
					personalDetailsComponentUIID,
					getPersonalFieldUIID(mappedField),
					false,
				)
			: isPassengerFieldRequired(permissionFeatureUIID, fieldKey)
	}

	const [loyaltyDisplayValue, setLoyaltyDisplayValue] = useState(() => {
		const fc = fieldConfigs.find(f => f.ui_id === keyTrans.fields['passengerLoyaltyProgramCodePassengerForm']);
		const displayName = getNameFromAllowedValues(currentFormData.loyaltyProgram || '', fc?.allowedValues);
		return displayName;
	});

	useEffect(() => {
		const fc = fieldConfigs.find(f => f.ui_id === keyTrans.fields['passengerLoyaltyProgramCodePassengerForm']);
		const displayName = getNameFromAllowedValues(currentFormData.loyaltyProgram || '', fc?.allowedValues);
		setLoyaltyDisplayValue(displayName);
	}, [currentFormData.loyaltyProgram]);

	const departureDate = (() => {
		const d = useGlobalStore.getState().departureDate;
		return d ? new Date(d) : new Date();
	})()

	const handleFieldChange = (fieldName: keyof PersonalDetailModel, value: string | Date | undefined, errorScenariosResult: Array<{ condition: boolean; message: string }>) => {
		if (isFormLocked || isReadOnly) {
			return;
		}
		onFieldChange(fieldName, value);
		const hasError = errorScenariosResult.some(scenario => scenario.condition === true);
		const errorType = hasError ? PassengerErrorType.TRUE : PassengerErrorType.FALSE;
		onErrorChange(fieldName as keyof PersonalErrorDetail, errorType);
	}

	// Auto-select the only available adult when there is exactly one adult and one infant
	useEffect(() => {
		if (passengerType === 'INF' && passengerAssociations.length === 1 && !currentFormData.associationId) {
			const only = passengerAssociations[0];
			handleFieldChange('associationId', only.passengerId, []);
			setPassengerAssociationStatus(only.passengerTitle, true, passengerId);
		}
	}, [passengerAssociations]);

	// Sync loyaltyProgram error state whenever the stored value changes or allowedValues load.
	useEffect(() => {
		if (isReadOnly) return;
		const loyaltyFieldConfig = fieldConfigs.find(
			fc => fc.ui_id === keyTrans.fields['passengerLoyaltyProgramCodePassengerForm']
		);
		if (!loyaltyFieldConfig?.allowedValues?.length) return;
		const loyaltyValue = currentFormData.loyaltyProgram;
		if (!loyaltyValue) return;
		const isInAllowedValues = loyaltyFieldConfig.allowedValues.some(opt => opt.value === loyaltyValue);
		onErrorChange('loyaltyProgram', isInAllowedValues ? PassengerErrorType.FALSE : PassengerErrorType.TRUE);
	}, [currentFormData.loyaltyProgram, fieldConfigs]);

	// Sync loyaltyProgram error state whenever the stored value changes or allowedValues load.
	useEffect(() => {
		if (isReadOnly) return;
		const loyaltyFieldConfig = fieldConfigs.find(
			fc => fc.ui_id === keyTrans.fields['passengerLoyaltyProgramCodePassengerForm']
		);
		if (!loyaltyFieldConfig?.allowedValues?.length) return;
		const loyaltyValue = currentFormData.loyaltyProgram;
		if (!loyaltyValue) return;
		const isInAllowedValues = loyaltyFieldConfig.allowedValues.some(opt => opt.value === loyaltyValue);
		onErrorChange('loyaltyProgram', isInAllowedValues ? PassengerErrorType.FALSE : PassengerErrorType.TRUE);
	}, [currentFormData.loyaltyProgram, fieldConfigs]);



	const renderField = (fieldConfig: FieldConfig) => {

		const fieldId = fieldConfig.ui_id;
		const errorScenarios = getErrorScenario(fieldConfig.validation);

		switch (fieldId) {

			case keyTrans.fields['passengerTitle']:
				return (
					<ComponentVisibilityWrapper
						key={fieldId}
						type="field"
						featureUI_ID={currentFeatureUIID}
						componentUI_ID={personalDetailsComponentUIID}
						fieldUI_ID={getPersonalFieldUIID("passengerTitle")}
						defaultVisible={true}
						defaultEnable={true}
					>
						<div className={styles.gridCol1}>
							<InputField
								type="dropdown"
								label={getHomeLabel("title", "Title")}
								aria-label={getHomeLabel("title", "Title")}
								options={[{ name: 'Select Title', value: null }, ...(fieldConfig.allowedValues ?? [])]}
								optionKey="name"
								value={currentFormData.title ? getNameFromAllowedValues(currentFormData.title, fieldConfig.allowedValues) : 'Select Title'}
								disabled={isFormLocked}
								disablePostorder={isReadOnly}
								onChange={(value) => {
									if (value === 'Select Title') {
										onFieldChange('title', '');
										onErrorChange('title', PassengerErrorType.INITIAL);
										return;
									}
									const titleValue = getValueFromAllowedValues(value, fieldConfig.allowedValues);
									handleFieldChange('title', titleValue, errorScenarios(titleValue));
									const autoGender = mapTitleGender(titleValue, 'titleToGender');
									if (autoGender) {
										const genderFieldConfig = fieldConfigs.find(config => config.ui_id === keyTrans.fields['passengerGender']);
										if (genderFieldConfig) {
											const genderValue = getValueFromAllowedValues(autoGender, genderFieldConfig.allowedValues);
											const genderErrorScenarios = getErrorScenario(genderFieldConfig.validation);
											handleFieldChange('gender', genderValue, genderErrorScenarios(genderValue));
										}
									}
								}}
								required={fieldMiddleWare.isRequired(
									currentFeatureUIID,
									personalDetailsComponentUIID,
									getPersonalFieldUIID('passengerTitle'),
									false,
								)}
								testId={getTestId('passengers_title', passengerIndex)}
								error={!currentFormData.title ? [] : errorScenarios(currentFormData.title)}
							/>
						</div>
					</ComponentVisibilityWrapper>
				)

			case keyTrans.fields['passengerLastname']:
				return (
					<ComponentVisibilityWrapper
						key={fieldId}
						type="field"
						featureUI_ID={currentFeatureUIID}
						componentUI_ID={personalDetailsComponentUIID}
						fieldUI_ID={getPersonalFieldUIID("passengerLastname")}
						defaultVisible={true}
						defaultEnable={true}
					>
						<div className={styles.gridCol1}>
							<InputField
								placeholder={getHomeLabel("Enter_the_last_name", "Enter the last name")}
								value={currentFormData.lastName}
								onChange={(value: string) => handleFieldChange('lastName', value, errorScenarios(value))}
								label={getHomeLabel("lastname", "Last Name")}
								aria-label={getHomeLabel("lastname", "Last Name")}
								required={fieldMiddleWare.isRequired(currentFeatureUIID, personalDetailsComponentUIID, getPersonalFieldUIID("passengerLastname"), true)}								requiredFieldColor={themeVars.color.primary3}								testId={getTestId('passengers_lastname', passengerIndex)}
								error={errorScenarios(currentFormData.lastName, currentFormErrorData["lastName"])}
								disabled={isFormLocked}
								disablePostorder={isReadOnly}
							/>
						</div>
					</ComponentVisibilityWrapper>
				)

			case keyTrans.fields['passengerFirstname']:
				return (
					<ComponentVisibilityWrapper
						key={fieldId}
						type="field"
						featureUI_ID={currentFeatureUIID}
						componentUI_ID={personalDetailsComponentUIID}
						fieldUI_ID={getPersonalFieldUIID("passengerFirstname")}
						defaultVisible={true}
						defaultEnable={true}
					>
						<div className={styles.gridCol1}>
							<InputField
								placeholder={getHomeLabel("Enter_the_first_name", "Enter the first name")}
								value={currentFormData.firstName}
								onChange={(value: string) => handleFieldChange('firstName', value, errorScenarios(value))}
								label={getHomeLabel("firstname", "First Name")}
								aria-label={getHomeLabel("firstname", "First Name")}
								required={fieldMiddleWare.isRequired(currentFeatureUIID, personalDetailsComponentUIID, getPersonalFieldUIID("passengerFirstname"), true)}								requiredFieldColor={themeVars.color.primary3}								testId={getTestId('passengers_firstname', passengerIndex)}
								error={errorScenarios(currentFormData.firstName, currentFormErrorData["firstName"])}
								disabled={isFormLocked}
								disablePostorder={isReadOnly}
							/>
						</div>
					</ComponentVisibilityWrapper>
				)

			case keyTrans.fields['passengerGender']: {
				const genderOptions = currentFormData.gender
					? fieldConfig.allowedValues
					: [{ name: '', value: '' }, ...(fieldConfig.allowedValues ?? [])]

				return (
					<ComponentVisibilityWrapper
						key={fieldId}
						type="field"
						featureUI_ID={currentFeatureUIID}
						componentUI_ID={personalDetailsComponentUIID}
						fieldUI_ID={getPersonalFieldUIID("passengerGender")}
						defaultVisible={true}
						defaultEnable={true}
					>
						<div className={styles.gridCol1}>
							<InputField
								type="dropdown"
								label={getHomeLabel("gender", "Gender")}
								aria-label={getHomeLabel("gender", "Gender")}
								options={genderOptions}
								optionKey="name"
								value={getNameFromAllowedValues(currentFormData.gender, fieldConfig.allowedValues)}
								onChange={(value: string) => {
									const genderValue = getValueFromAllowedValues(value, fieldConfig.allowedValues);
									handleFieldChange('gender', genderValue, errorScenarios(genderValue));
								}}
								required={isRequired('gender')}
								requiredFieldColor={themeVars.color.primary3}
								testId={getTestId('passengers_gender', passengerIndex)}
								error={errorScenarios(currentFormData.gender)}
								disabled={isFormLocked}
								disablePostorder={isReadOnly}
							/>
						</div>
					</ComponentVisibilityWrapper>
				)
			}

			case keyTrans.fields['passengerDateOfBirth']: {
				const { minDate: dobMinDate, maxDate: dobMaxDate } = getDOBDateBounds(fieldConfig.range.min, fieldConfig.range.max);
				return (
					<ComponentVisibilityWrapper
						key={fieldId}
						type="field"
						featureUI_ID={currentFeatureUIID}
						componentUI_ID={personalDetailsComponentUIID}
						fieldUI_ID={getPersonalFieldUIID("passengerDateOfBirth")}
						defaultVisible={true}
						defaultEnable={true}
					>
						<div>
							<DOBPicker
								label={getHomeLabel("dob", "DOB")}
								aria-label={getHomeLabel("dob", "DOB")}
								value={getDatePickerValue(currentFormData.dob?.toString())}
									onDateSelect={(date: Date | null) => {
									const ageError = getDatePickerError(date || undefined, fieldConfig.range.min, fieldConfig.range.max, PassengerErrorType.TRUE,isAdult,isInternationalFlight)
									const combinedErrors = ageError ? [{ condition: true, message: ageError }] : errorScenarios(date?.toISOString().split("T")[0] || "")
									handleFieldChange('dob', date || undefined, combinedErrors)
								}}
								minDate={ dobMinDate}
								maxDate={dobMaxDate}
								defaultView="year"
								required={fieldMiddleWare.isRequired(
									currentFeatureUIID,
									personalDetailsComponentUIID,
									getPersonalFieldUIID('passengerDateOfBirth'),
									fieldConfig.required === true || isInternationalFlight === true,
								)}
								// requiredFieldColor={themeVars.color.primary3}
								testId={getTestId('passengers_dob', passengerIndex)}
								error={getDatePickerError(currentFormData.dob, fieldConfig.range.min, fieldConfig.range.max, currentFormErrorData["dob"], isAdult, isInternationalFlight)}
								disabled={isFormLocked}
								disablePostorder={isReadOnly}
							/>
						</div>
					</ComponentVisibilityWrapper>
				)
			}

			case keyTrans.fields['passengerLoyaltyProgramCodePassengerForm']: {
				const isLoyaltyRequired = isRequired('loyaltyProgram') && (fieldConfig.isRequiredByType ?? true)

				return (
					<ComponentVisibilityWrapper
						key={fieldId}
						type="field"
						featureUI_ID={currentFeatureUIID}
						componentUI_ID={personalDetailsComponentUIID}
						fieldUI_ID={getPersonalFieldUIID("passengerLoyaltyProgramCodePassengerForm")}
						defaultVisible={true}
						defaultEnable={true}
					>
						<div>
							<div onKeyDown={(e) => {
								if (e.key === 'Tab') {
									const lower = loyaltyDisplayValue.toLowerCase();
									const first = (fieldConfig.allowedValues ?? [])
										.filter(opt => opt.value?.toLowerCase().includes(lower) || opt.name?.toLowerCase().includes(lower))
										.sort((a, b) => {
											const aExact = a.value?.toLowerCase() === lower || a.name?.toLowerCase() === lower ? -1 : 0;
											const bExact = b.value?.toLowerCase() === lower || b.name?.toLowerCase() === lower ? -1 : 0;
											if (aExact !== bExact) return aExact - bExact;
											const aStarts = (a.value?.toLowerCase().startsWith(lower) || a.name?.toLowerCase().startsWith(lower)) ? 0 : 1;
											const bStarts = (b.value?.toLowerCase().startsWith(lower) || b.name?.toLowerCase().startsWith(lower)) ? 0 : 1;
											return aStarts - bStarts;
										})[0];
									if (first && first.name !== loyaltyDisplayValue) {
										e.preventDefault();
										setLoyaltyDisplayValue(first.name ?? '');
										handleFieldChange('loyaltyProgram', first.value, errorScenarios(first.value));
										onErrorChange('memberId', !!(first.value && !currentFormData.memberId) ? PassengerErrorType.TRUE : PassengerErrorType.FALSE);
									}
								}
							}}>
								<InputField
									type="searchable-dropdown"
									placeholder="Enter the loyalty program"
									optionKey="name"
									iconVisible={false}
									value={loyaltyDisplayValue}
									disableSort={true}
									filterFunction={(input: string) => {
										const lower = input.toLowerCase();
										const filtered = (fieldConfig.allowedValues ?? [])
											.filter(opt => opt.value?.toLowerCase().includes(lower) || opt.name?.toLowerCase().includes(lower));
										if (!lower) {
											return filtered.sort((a, b) => {
												if (a.value?.trim() === 'AY' || a.name?.toLowerCase().startsWith('finnair')) return -1;
												if (b.value?.trim() === 'AY' || b.name?.toLowerCase().startsWith('finnair')) return 1;
												return (a.name ?? '').localeCompare(b.name ?? '');
											});
										}
										return filtered.sort((a, b) => {
											const aExact = a.value?.toLowerCase() === lower || a.name?.toLowerCase() === lower ? -1 : 0;
											const bExact = b.value?.toLowerCase() === lower || b.name?.toLowerCase() === lower ? -1 : 0;
											if (aExact !== bExact) return aExact - bExact;
											const aStarts = (a.value?.toLowerCase().startsWith(lower) || a.name?.toLowerCase().startsWith(lower)) ? 0 : 1;
											const bStarts = (b.value?.toLowerCase().startsWith(lower) || b.name?.toLowerCase().startsWith(lower)) ? 0 : 1;
											return aStarts - bStarts;
										});
									}}
									onChange={(value: string) => {
										setLoyaltyDisplayValue(value);
										const match = fieldConfig.allowedValues?.find(opt => opt.name?.toLowerCase() === value.toLowerCase());
										if (match) {
											handleFieldChange('loyaltyProgram', match.value, errorScenarios(match.value));
											const memberIdCrossFieldError = !!(match.value && !currentFormData.memberId);
											onErrorChange('memberId', memberIdCrossFieldError ? PassengerErrorType.TRUE : PassengerErrorType.FALSE);
										} else if (!value) {
											handleFieldChange('loyaltyProgram', '', errorScenarios(''));
											onErrorChange('memberId', PassengerErrorType.FALSE);
										}
									}}
									label={getHomeLabel("loyalty_program", "Loyalty Program")}
									aria-label={getHomeLabel("loyalty_program", "Loyalty Program")}
									required={isLoyaltyRequired}
									testId={getTestId('passengers_loyaltyprogram', passengerIndex)}
									error={[
										...(errorScenarios(currentFormData.loyaltyProgram || '', currentFormErrorData["loyaltyProgram"]) || []),
										{
											condition: !isReadOnly && !!(currentFormData.loyaltyProgram &&
												!fieldConfig.allowedValues?.some(opt => opt.value === currentFormData.loyaltyProgram)),
											message: `No results found for ${currentFormData.loyaltyProgram}`,
										},
										{
											condition: !!(currentFormData.memberId && !currentFormData.loyaltyProgram),
											message: 'Loyalty Program is required',
										}
									]}
									disabled={isFormLocked}
									disablePostorder={isReadOnly}
								/>
							</div>
						</div>
					</ComponentVisibilityWrapper>
				)
			}

			case keyTrans.fields['passengerMemberIdPassengerForm']: {
				const isMemberIdRequired = isRequired('memberId') && (fieldConfig.isRequiredByType ?? true)
				return (
					<ComponentVisibilityWrapper
						key={fieldId}
						type="field"
						featureUI_ID={currentFeatureUIID}
						componentUI_ID={personalDetailsComponentUIID}
						fieldUI_ID={getPersonalFieldUIID("passengerMemberIdPassengerForm")}
						defaultVisible={true}
						defaultEnable={true}
					>
						<div>
							<InputField
								placeholder="e.g. 365645367"
								value={currentFormData.memberId || ''}
								onChange={(value: string) => {
									handleFieldChange('memberId', value, [
										...errorScenarios(value),
										{ condition: !!(currentFormData.loyaltyProgram && !value), message: 'Member ID is required' }
									]);
									const loyaltyCrossFieldError = !!(value && !currentFormData.loyaltyProgram);
									onErrorChange('loyaltyProgram', loyaltyCrossFieldError ? PassengerErrorType.TRUE : PassengerErrorType.FALSE);
								}}
								label={getHomeLabel("member_id", "Member ID")}
								aria-label={getHomeLabel("member_id", "Member ID")}
								required={isMemberIdRequired}
								requiredFieldColor={themeVars.color.primary3}
								testId={getTestId('passengers_memberid', passengerIndex)}
								error={[
									...(errorScenarios(currentFormData.memberId || '', currentFormErrorData["memberId"]) || []),
									{
										condition: !!(currentFormData.loyaltyProgram && !currentFormData.memberId),
										message: 'Member ID is required',
									}
								]}
								disabled={isFormLocked}
								disablePostorder={isReadOnly}
							/>
						</div>
					</ComponentVisibilityWrapper>
				)
			}

			case keyTrans.fields['infantAssociationSelection']: {
				const dropdownOptions = passengerAssociations.map(association => ({
					name: association.passengerTitle,
					value: association.passengerId
				}));

				const filteredDropdownOptions = passengerAssociations.filter(e => !e.isSelected)
					.map(association => ({
						name: association.passengerTitle,
						value: association.passengerId
					}));

				const isAssociationRequired = fieldMiddleWare.isRequired(currentFeatureUIID, personalDetailsComponentUIID, getPersonalFieldUIID("infantAssociationSelection"), true);

				return (
					<ComponentVisibilityWrapper
						key={fieldId}
						type="field"
						featureUI_ID={currentFeatureUIID}
						componentUI_ID={personalDetailsComponentUIID}
						fieldUI_ID={getPersonalFieldUIID("infantAssociationSelection")}
						defaultVisible={true}
						defaultEnable={true}
					>
						<div className={styles.gridCol1}>
							<h4 className={styles.InfantSelection}>Travelling with{isAssociationRequired && <span style={{ color: 'red' }}> *</span>}</h4>
							<InputField
								type="dropdown"
								label=""
								options={filteredDropdownOptions}
								optionKey="name"
								required={false}
								value={(() => {
									const currentAssociationId = currentFormData.associationId;
									if (currentAssociationId) {
										const selectedOption = dropdownOptions.find(opt => opt.value === currentAssociationId);
										return selectedOption?.name || '';
									}
									return 'Select Association';
								})()}
								onChange={(selectedValue: string) => {
									const matchingOption = dropdownOptions.find(opt => opt.name === selectedValue);
									if (matchingOption) {
										const selectedAssociationId = matchingOption.value;
										handleFieldChange('associationId', selectedAssociationId, errorScenarios(selectedAssociationId));
										setPassengerAssociationStatus(selectedValue, true, passengerId);
									}
								}}
								error={errorScenarios(currentFormData.associationId || '', currentFormErrorData["associationId"])}
								testId={getTestId('passengers_infantassociation', passengerIndex)}
								disabled={isFormLocked}
							/>
						</div>
					</ComponentVisibilityWrapper>
				)
			}

			default:
				return null
		}
	}

	return (
		<ComponentVisibilityWrapper
			type="component"
			featureUI_ID={currentFeatureUIID}
					componentUI_ID={personalDetailsComponentUIID}
			defaultVisible={true}
			defaultEnable={true}
		>
			<div className={styles.personalDetailsContainer}>
				{/* Personal Details Fields Grid - 5 columns */}
				<div className={styles.gridContainer}>
					{fieldConfigs.map(renderField)}
				</div>
			</div>
		</ComponentVisibilityWrapper>
	)
}
