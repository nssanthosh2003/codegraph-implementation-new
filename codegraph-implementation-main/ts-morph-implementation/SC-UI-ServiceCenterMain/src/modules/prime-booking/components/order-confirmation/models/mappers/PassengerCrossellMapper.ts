import { CombinedPassengerDetails } from '@/common/models/passenger.models';
import { type ContactInfo, type PersonalDetail } from '@/modules/prime-booking/components/passengers-details/models/PassengerDetails.models';
import { type Response } from '@/shared/services/order-retrieve/api.models';

type RetrieveOrderPassenger = {
	id?: string;
	passengerTypeCode?: string;
	identityDetails?: {
		firstName?: string;
		lastName?: string;
		title?: string;
		dateOfBirth?: string;
		accompanyingTravelerId?: string | null;
	} | null;
	contactDetails?: {
		mobile?: Array<ContactChannel | null> | null;
		landline?: Array<ContactChannel | null> | null;
		fax?: Array<ContactChannel | null> | null;
		email?: Array<ContactEmail | null> | null;
	} | null;
};

type ContactChannel = {
	countryCode?: string | null;
	countryPhoneExtension?: string | null;
	number?: string | null;
	purpose?: string | null;
};

type ContactEmail = {
	emailAddress?: string | null;
	purpose?: string | null;
};

type FrequentFlyerCard = {
	travelerId?: string | null;
	companyCode?: string | null;
	cardNumber?: string | null;
};

type ContactSourceType = 'mobile' | 'landline' | 'fax';

type SelectedContactSource = {
	sourceType: ContactSourceType;
	value: ContactChannel;
};

function normalizeContactChannels(
	values?: Array<ContactChannel | null> | null,
): ContactChannel[] | undefined {
	if (!Array.isArray(values)) {
		return undefined;
	}

	return values.filter((item): item is ContactChannel => Boolean(item));
}

function normalizeContactEmails(
	values?: Array<ContactEmail | null> | null,
): ContactEmail[] | undefined {
	if (!Array.isArray(values)) {
		return undefined;
	}

	return values.filter((item): item is ContactEmail => Boolean(item));
}

function normalizeTitle(title?: string): string {
	if (!title) {
		return '';
	}

	const normalized = title.toLowerCase().replace('.', '').trim();
	if (normalized === 'mr' || normalized === 'ms' || normalized === 'mrs' || normalized === 'dr') {
		return normalized;
	}

	return '';
}

function mapDateOfBirth(dateOfBirth?: string): Date | undefined {
	if (!dateOfBirth) {
		return undefined;
	}

	const parsedDate = new Date(dateOfBirth);
	return Number.isNaN(parsedDate.getTime()) ? undefined : parsedDate;
}

function normalizePurpose(purpose?: string | null): string {
	if (!purpose) {
		return 'standard';
	}

	const normalized = purpose.toLowerCase().trim();
	if (normalized === 'standard' || normalized === 'notification' || normalized === 'information') {
		return normalized;
	}

	return 'standard';
}

function normalizeCountryCode(countryCode?: string | null): string {
	if (!countryCode) {
		return '';
	}

	const normalized = countryCode.trim();
	if (!normalized) {
		return '';
	}

	return normalized;
}

function getPreferredContactSource(contactDetails?: RetrieveOrderPassenger['contactDetails']): SelectedContactSource {
	const sourcePriority: Array<{ sourceType: ContactSourceType; values?: ContactChannel[] }> = [
		{ sourceType: 'mobile', values: normalizeContactChannels(contactDetails?.mobile) },
		{ sourceType: 'landline', values: normalizeContactChannels(contactDetails?.landline) },
		{ sourceType: 'fax', values: normalizeContactChannels(contactDetails?.fax) }
	];

	for (const source of sourcePriority) {
		const withCompleteData = source.values?.find((item) => {
			const num = String(item?.number || '').trim();
			const pur = String(item?.purpose || '').trim();
			return Boolean(num) && Boolean(pur);
		});

		if (withCompleteData) {
			return {
				sourceType: source.sourceType,
				value: withCompleteData
			};
		}

		const withNumberOnly = source.values?.find((item) => {
			const num = String(item?.number || '').trim();
			return Boolean(num);
		});

		if (withNumberOnly) {
			return {
				sourceType: source.sourceType,
				value: withNumberOnly
			};
		}
	}

	return {
		sourceType: 'mobile',
		value: {
			number: '',
			countryCode: '',
			purpose: 'standard'
		}
	};
}

function getPreferredEmail(emails?: ContactEmail[], fallbackPurpose?: string): ContactEmail {
	if (!Array.isArray(emails)) {
		return { emailAddress: '', purpose: normalizePurpose(fallbackPurpose) };
	}

	const normalizedFallbackPurpose = normalizePurpose(fallbackPurpose);

	const exactPurposeEmail = emails.find((item) => {
		const itemPurpose = normalizePurpose(item?.purpose);
		return itemPurpose === normalizedFallbackPurpose && String(item?.emailAddress || '').trim();
	});

	if (exactPurposeEmail) {
		return exactPurposeEmail;
	}

	const standardEmail = emails.find((item) => {
		const itemPurpose = normalizePurpose(item?.purpose);
		return itemPurpose === 'standard' && String(item?.emailAddress || '').trim();
	});

	if (standardEmail) {
		return standardEmail;
	}

	const firstValidEmail = emails.find((item) => String(item?.emailAddress || '').trim());
	return firstValidEmail || { emailAddress: '', purpose: normalizedFallbackPurpose };
}

function buildPersonalDetails(
	passenger: RetrieveOrderPassenger,
	frequentFlyerCard?: FrequentFlyerCard,
): PersonalDetail {
	const identity = passenger.identityDetails;
	const normalizedTitle = normalizeTitle(identity?.title);

	return {
		title: normalizedTitle,
		firstName: identity?.firstName || '',
		lastName: identity?.lastName || '',
		gender: '',
		dob: mapDateOfBirth(identity?.dateOfBirth),
		memberId: String(frequentFlyerCard?.cardNumber || '').trim(),
		loyaltyProgram: String(frequentFlyerCard?.companyCode || '').trim(),
		associationId: identity?.accompanyingTravelerId || ''
	};
}

function buildContact(passenger: RetrieveOrderPassenger): ContactInfo {
	const selectedContactSource = getPreferredContactSource(passenger.contactDetails);
	const contactNumber = String(selectedContactSource.value.number || '').trim();
	const contactPurpose = normalizePurpose(selectedContactSource.value.purpose);
	const selectedEmail = getPreferredEmail(
		normalizeContactEmails(passenger.contactDetails?.email),
		contactPurpose,
	);
	const emailAddress = String(selectedEmail.emailAddress || '').trim();
	const countryCode = normalizeCountryCode(
		selectedContactSource.value.countryPhoneExtension || selectedContactSource.value.countryCode,
	);

	return {
		contactCategory: 'personal',
		purpose: contactPurpose,
		contactType: selectedContactSource.sourceType,
		mobileNumber: {
			tid: `${passenger.id || 'passenger'}_m_0`,
			mobileNumber: contactNumber
		},
		countryCode: countryCode,
		email: {
			tid: `${passenger.id || 'passenger'}_e_0`,
			email: emailAddress
		}
	};
}

export function mapPassengerCrossellDetails(data: Response | null | undefined): CombinedPassengerDetails {
	const passengers = data?.response?.passengers;
	const frequentFlyerCards = (data?.response as { frequentFlyerCards?: FrequentFlyerCard[] } | undefined)?.frequentFlyerCards || [];
	const frequentFlyerCardMap = new Map(
		frequentFlyerCards
			.filter((card) => String(card?.travelerId || '').trim())
			.map((card) => [String(card?.travelerId).trim(), card] as const),
	);


	if (!Array.isArray(passengers) || passengers.length === 0) {
		return [];
	}

	return passengers.map((passenger, index) => ({
		id: passenger.id || `PT${index + 1}`,
		typeIndex: index,
		passengerType: passenger.passengerTypeCode || 'ADT',
		personalDetails: buildPersonalDetails(
			passenger,
			frequentFlyerCardMap.get(String(passenger.id || '').trim()),
		),
		contact: [buildContact(passenger)],
		isSecureFlight: false,
		isPrimaryContact: index === 0,
		isDirty: false,
		_apiData: {
			passengerTypeCode: passenger.passengerTypeCode || 'ADT',
			oldPassengerId: passenger.id || undefined
		}
	}));

}
