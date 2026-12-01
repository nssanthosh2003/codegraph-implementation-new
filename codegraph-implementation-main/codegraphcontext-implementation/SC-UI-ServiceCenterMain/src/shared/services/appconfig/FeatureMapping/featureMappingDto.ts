/**
 * featureMappingDto.ts
 *
 * DTO (Data Transfer Object) layer that bridges the admin-console feature
 * mapping screen and the main booking screen.
 *
 * Transformation pipeline:
 *   API response (DefaultFeatureMappingV2Response)
 *     └─► transformApiResponseToDto()
 *           └─► FeatureMappingDto
 *                 └─► componentMiddleWare / fieldMiddleWare
 *                       └─► ComponentVisibilityWrapper  (hide / greyout in main screen)
 *
 * Path constants are derived directly from ui-key-translation.json so that
 * all lookups are O(1) and compile-time checked.
 *
 * Codegen scalar mapping (codegen.config.internal.ts):
 *   FeatureJSON   → Record<string, Feature>
 *   ComponentJSON → Record<string, Component>
 *   FieldJSON     → Record<string, Field>
 *   ChildrenJSON  → Record<string, Children>   (already in api.models.ts)
 */

import { ActionItem, DefaultFeatureMappingV2Response, FeatureMappingV2, Children } from '../api.models';
import UI_KEY_Translation from '../../../../ui-key-translation.json';

// ─────────────────────────────────────────────────────────────────────────────
// Codegen scalar TypeScript interfaces
// These match the scalar definitions in codegen.config.internal.ts so that
// when the schema eventually uses FeatureJSON / ComponentJSON / FieldJSON
// scalars, the generated code will reference these types.
// ─────────────────────────────────────────────────────────────────────────────

/** Represents a top-level feature node in the feature-mapping tree. */
export interface Feature {
  id: string;
  name: string;
  path: string;
  action: ActionItem;
  permission?: string | null;
  children?: Record<string, Children>;
  canMakeAction?: boolean;
}

/** Represents a component or sub-component node in the feature-mapping tree. */
export interface Component {
  id: string;
  name: string;
  path: string;
  action: ActionItem;
  childrenIds?: string[];
  canMakeAction?: boolean;
}

/** Represents a field node in the feature-mapping tree. */
export interface Field {
  id: string;
  name: string;
  path: string;
  action: ActionItem;
  childrenIds?: string[];
  canMakeAction?: boolean;
}

// ─────────────────────────────────────────────────────────────────────────────
// Path constants — derived from ui-key-translation.json
// ─────────────────────────────────────────────────────────────────────────────

/** Feature-level path values from ui-key-translation.json § features */
export const FEATURE_PATHS = UI_KEY_Translation.features;

/** Component-level path values from ui-key-translation.json § components */
export const COMPONENT_PATHS = UI_KEY_Translation.components;

/** Field-level path values from ui-key-translation.json § fields */
export const FIELD_PATHS = UI_KEY_Translation.fields;

// ─────────────────────────────────────────────────────────────────────────────
// Derived union types
// ─────────────────────────────────────────────────────────────────────────────

export type FeaturePath = (typeof FEATURE_PATHS)[keyof typeof FEATURE_PATHS];
export type ComponentPath =
  (typeof COMPONENT_PATHS)[keyof typeof COMPONENT_PATHS];
export type FieldPath = (typeof FIELD_PATHS)[keyof typeof FIELD_PATHS];

// ─────────────────────────────────────────────────────────────────────────────
// DTO type definitions
// ─────────────────────────────────────────────────────────────────────────────

export interface FeatureMappingDtoAction {
  /** Normalised action value – matches ActionItem enum from api.models */
  action: ActionItem;
}

export interface FeatureMappingDtoField {
  action: FeatureMappingDtoAction;
}

export interface FeatureMappingDtoComponent {
  action: FeatureMappingDtoAction;
  /**
   * Fields keyed by their full dot-notation path.
   * Accepts both FieldPath (strongly-typed) and plain string (for dynamic paths
   * from custom roles that may extend the schema).
   */
  fields: Partial<Record<FieldPath | string, FeatureMappingDtoField>>;
}

export interface FeatureMappingDtoFeature {
  action: FeatureMappingDtoAction;
  permission?: string | null;
  /**
   * Components AND sub-components keyed by their full dot-notation path.
   * Both typeName "component" and "subComponent" are stored here.
   * Also dual-indexed by short id for compatibility with ui-key-translation.json.
   */
  components: Partial<
    Record<ComponentPath | string, FeatureMappingDtoComponent>
  >;
}

/**
 * The normalised feature-mapping object consumed by all middleware and wrappers.
 * Keyed at every level by the full API dot-notation path so lookups are O(1).
 */
export interface FeatureMappingDto {
  role?: string;
  features: Partial<Record<FeaturePath | string, FeatureMappingDtoFeature>>;
}

// ─────────────────────────────────────────────────────────────────────────────
// Transformation helpers
// ─────────────────────────────────────────────────────────────────────────────

/** Convert a raw API action string into a safe ActionItem value. */
function normaliseAction(raw: string | null | undefined): ActionItem {
  if (!raw) return ActionItem.Enable;
  switch (raw.toLowerCase()) {
    case "enable":
      return ActionItem.Enable;
    case "disable":
      return ActionItem.Disable;
    case "hide":
      return ActionItem.Hide;
    case "show":
      return ActionItem.Show;
    case "required":
      return ActionItem.Required;
    case "optional":
      return ActionItem.Optional;
    default:
      return ActionItem.Enable;
  }
}

/**
 * Builds a FeatureMappingDto from a single FeatureMappingV2 object.
 *
 * Single-pass strategy over each feature's children map:
 *   • index component / subComponent entries by full path and short id
 *   • wire field entries to their parent component path
 *
 * If a field appears before its component, a placeholder component is created
 * and later enriched when the component node is processed.
 */
function buildDtoFromFeatureMappingV2(
  data: FeatureMappingV2,
): FeatureMappingDto {
  const dto: FeatureMappingDto = {
    role: data.role ?? undefined,
    features: {},
  };

  for (const featureContainer of data.feature) {
    const featurePath = featureContainer.path;

    const featureEntry: FeatureMappingDtoFeature = {
      action: { action: normaliseAction(featureContainer.action?.action) },
      permission: featureContainer.permission,
      components: {},
    };

    dto.features[featurePath] = featureEntry;

    const childrenMap: Record<string, Children> =
      (featureContainer.children as Record<string, Children>) ?? {};

        for (const child of Object.values(childrenMap)) {
            if (!child || typeof child !== 'object') continue;

            const typeName: string = child?.type?.typeName ?? '';
            if (typeName === 'component' || typeName === 'subComponent') {
                const fullPath: string = child.path ?? child.id;
                const shortId: string = child.id;
                const componentAction = normaliseAction(child?.action?.action);

                const existingComponent = featureEntry.components[fullPath];
                if (existingComponent) {
                    // Preserve any fields that may already exist from earlier field nodes.
                    existingComponent.action = { action: componentAction };
                    if (!existingComponent.fields) existingComponent.fields = {};
                } else {
                    featureEntry.components[fullPath] = {
                        action: { action: componentAction },
                        fields: {},
                    };
                }

                if (shortId && shortId !== fullPath) {
                    featureEntry.components[shortId] = featureEntry.components[fullPath];
                }

                continue;
            }

            if (typeName !== 'field') continue;

      const fieldPath: string = child.path ?? child.id;
      const segments = fieldPath.split(".");
      const parentComponentPath = segments.slice(0, -1).join(".");

      let parentComponent = featureEntry.components[parentComponentPath];

      // Guard: create a default-enabled placeholder if parent wasn't found.
      if (!parentComponent) {
        parentComponent = {
          action: { action: ActionItem.Enable },
          fields: {},
        };
        featureEntry.components[parentComponentPath] = parentComponent;
      }

            parentComponent.fields[fieldPath] = {
                action: { action: normaliseAction(child?.action?.action) },
            };
        }
    }
    
    return dto;
}

// ─────────────────────────────────────────────────────────────────────────────
// Public API
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Transform a raw `DefaultFeatureMappingV2Response` (or any object containing
 * a `featureMapping` property) into a `FeatureMappingDto`.
 *
 * Accepts both shapes:
 *   • useGetDefaultFeatureMapping  → { featureMapping: FeatureMappingV2 }
 *   • useGetRoleFeatureMapping     → { featureMapping: FeatureMappingV2[] }
 */
export function transformApiResponseToDto(
  response:
    | DefaultFeatureMappingV2Response
    | { featureMapping: FeatureMappingV2 | FeatureMappingV2[] },
): FeatureMappingDto | null {
  if (!response) return null;

  const raw = (response as { featureMapping: unknown }).featureMapping;
  if (!raw) return null;

  const v2: FeatureMappingV2 = Array.isArray(raw)
    ? raw[0]
    : (raw as FeatureMappingV2);
  if (!v2) return null;

  return buildDtoFromFeatureMappingV2(v2);
}

/**
 * Standalone service function (non-hook) for one-shot GraphQL fetch + transform.
 * Used by `globalStore.loadFeatureMapping` outside of a React component tree.
 *
 * Dynamically imports the Apollo client to avoid SSR issues.
 */
export async function getFeatureMappingService(
  role?: string,
): Promise<FeatureMappingDto | null> {
  try {
    const { client } = await import("../client");
    const { GET_DEFAULT_FEATURE_MAPPING, GET_ROLE_FEATURE_MAPPING } =
      await import("./graphql");

    if (role && role.trim()) {
      try {
        // Load role-specific feature mapping
        const { data } = await client.query({
          query: GET_ROLE_FEATURE_MAPPING,
          variables: {
            role: role.trim(),
            isAdminPanelRequest: false,
            withDefaultRulesApplied: true,
          },
          fetchPolicy: "network-only",
        });

        const featureMappings: FeatureMappingV2[] | undefined =
          data?.getRoleFeatureMappingV2?.featureMapping;

        const v2 = Array.isArray(featureMappings)
          ? featureMappings[0]
          : featureMappings;

        if (v2) return buildDtoFromFeatureMappingV2(v2);
        // Fall through to default if no role-specific mapping found
      } catch {
        // Fall through to default mapping when role query fails (e.g. SCCM0001).
      }
    }

    // Load the DEFAULT feature mapping (no role provided, or role mapping not found)
    const { data } = await client.query({
      query: GET_DEFAULT_FEATURE_MAPPING,
      fetchPolicy: "network-only",
    });

    const v2: FeatureMappingV2 | undefined =
      data?.getDefaultFeatureMappingV2?.featureMapping;

    if (!v2) return null;

    return buildDtoFromFeatureMappingV2(v2);
  } catch {
    return null;
  }
}
