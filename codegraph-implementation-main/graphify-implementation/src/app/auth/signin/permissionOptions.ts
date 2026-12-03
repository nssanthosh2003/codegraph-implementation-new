export interface PermissionOption {
  value: string
  label: string
  children: PermissionOption[]
}

const DEFAULT_PERMISSION_OPTIONS: PermissionOption[] = [
  {
    value: 'NSCUI_PRIME_BOOKING@NSCUI',
    label: 'Prime Booking',
    children: [
      {
        value: 'NSCUI_OFFER_INFLUENCING@NSCUI_PRME',
        label: 'Influencing Offer content and related conditions',
        children: [],
      },
      {
        value: 'NSCUI_OFFER_MIMICING@NSCUI_PRME',
        label: 'Mimicking offer and completing end-to-end flow',
        children: [],
      },
      {
        value: 'NSCUI_FORCE_BOOKING@NSCUI_PRME',
        label: 'Forcebooking equivalent capabilities',
        children: [],
      },
    ],
  },
  {
    value: 'NSCUI_SERVICING@NSCUI',
    label: 'Manage Order',
    children: [
      {
        value: 'NSCUI_PERFORM_REFUND@NSCUI_SRVC',
        label: 'Perform Order Cancel and Refund',
        children: [],
      },
    ],
  },
  {
    value: 'NSCUI_EXTERNAL_LINK@NSCUI',
    label: 'External Links',
    children: [
      {
        value: 'NSCUI_NEVIO_COCKPIT@NSCUI_EXTR',
        label: 'Nevio Cockpit',
        children: [],
      },
    ],
  },
  {
    value: 'NSCUI_NEVIO_TCS_ADMIN_UI',
    label: 'Admin Console',
    children: [],
  },
]

interface PermissionOptionConfig {
  value?: string
  name?: string
  label?: string
  subPermissions?: Array<string | { value?: string; name?: string; label?: string }>
  children?: Array<string | { value?: string; name?: string; label?: string }>
}

function toOption(value: string | { value?: string; name?: string; label?: string }): PermissionOption {
  const permission = typeof value === 'string' ? value : value.value || value.name || ''
  return {
    value: permission,
    label: typeof value === 'string' ? value : value.label || permission,
    children: [],
  }
}

function parseConfig(rawConfig: string | undefined): PermissionOptionConfig[] {
  if (!rawConfig) return []

  try {
    const parsed = JSON.parse(rawConfig)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

/** Reads configurable simple-auth permissions without coupling the login form to CLP. */
export function getPermissionOptions(
  rawPermissions: string | undefined,
): PermissionOption[] {
  const configured = parseConfig(rawPermissions)
  if (configured.length > 0) {
    return configured
      .map((entry) => {
        const option = toOption(entry.value || entry.name || '')
        const children = entry.subPermissions || entry.children || []
        return { ...option, children: children.map(toOption).filter((child) => child.value) }
      })
      .filter((option) => option.value)
  }

  return DEFAULT_PERMISSION_OPTIONS
}
