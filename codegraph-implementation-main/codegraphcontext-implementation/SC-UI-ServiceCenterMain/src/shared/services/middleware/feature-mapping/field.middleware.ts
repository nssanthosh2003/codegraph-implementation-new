import { ActionItem, FeatureMapping } from "@/shared/services/appconfig/api.models";
import { FieldPermission, evaluateFieldPermission } from "@/shared/services/appconfig/Permissions";
import { isFeatureMappingEnabled } from "./utils/feature-mapping.utils";
import { componentMiddleWare } from "./component.middleware";

interface IFieldMiddleWare {
    isRequired: (featureUI_ID: string, componentUI_ID: string, fieldUI_ID: string, defaultValue: boolean) => boolean;
    isEnabled: (featureUI_ID: string, componentUI_ID: string, fieldUI_ID: string, defaultValue: boolean) => boolean;
    isVisible: (featureUI_ID: string, componentUI_ID: string, fieldUI_ID: string, defaultValue: boolean) => boolean;
    setFeatureMappingData: (featureMapping: FeatureMapping) => void;
    getFeatureMappingData: () => FeatureMapping | null;
    setPermissionsData: (fieldPermissions: Record<string, FieldPermission> | null, requiredFields: string[], userRoles: string[], loaded: boolean) => void;
    setPermissionRoles: (userRoles: string[]) => void;
}

class FiedlMiddleWare implements IFieldMiddleWare {

    private featureMapping: FeatureMapping | null = null;
    private fieldPermissions: Record<string, FieldPermission> | null = null;
    private requiredFields: string[] = [];
    private userRoles: string[] = [];
    private permissionsLoaded = false;

    extractAction(featureUI_ID: string, componentUI_ID: string, fieldUI_ID: string) {
        const components = this.featureMapping?.features[featureUI_ID]?.components;
        if (!components) return undefined;

        const componentCandidates = [
            componentUI_ID,
            componentUI_ID.replace(/^create_order\./, 'manage_order.'),
        ];
        const componentUIID = componentCandidates.find((candidate) => components[candidate])
            ?? Object.keys(components).find((candidate) =>
                candidate.split('.').pop() === componentUI_ID.split('.').pop(),
            );
        if (!componentUIID) return undefined;

        const fields = components[componentUIID]?.fields;
        if (!fields) return undefined;

        const fieldCandidates = [
            fieldUI_ID,
            fieldUI_ID.replace(/^create_order\./, 'manage_order.'),
        ];
        const matchingField = fieldCandidates.find((candidate) => fields[candidate])
            ?? Object.keys(fields).find((candidate) =>
                candidate.split('.').pop() === fieldUI_ID.split('.').pop(),
            );

        return matchingField ? fields[matchingField]?.action : undefined;
    }

    isRequired(featureUI_ID: string, componentUI_ID: string, fieldUI_ID: string, defaultValue: boolean): boolean {

        if (this.permissionsLoaded && this.fieldPermissions) {
            return evaluateFieldPermission(
                fieldUI_ID,
                this.userRoles,
                this.fieldPermissions,
                this.requiredFields,
            ).action === 'required';
        }

        if (!isFeatureMappingEnabled())
            return defaultValue;

        const action = this.extractAction(featureUI_ID, componentUI_ID, fieldUI_ID);

        if (!action) {
            return defaultValue;
        }

        const status = action.action;

        if (status) {
            if (status === ActionItem.Required)
                return true;
            return false;
        }

        return defaultValue;
    }

    isEnabled(featureUI_ID: string, componentUI_ID: string, fieldUI_ID: string, defaultValue: boolean): boolean {

        // console.log(`enable field request: feature: ${featureUI_ID}, component: ${componentUI_ID}, field: ${fieldUI_ID}, default: ${defaultValue}`);

        if (!isFeatureMappingEnabled())
            return defaultValue;

        const action = this.extractAction(featureUI_ID, componentUI_ID, fieldUI_ID);
        const parentAction = componentMiddleWare.extractAction(featureUI_ID, componentUI_ID);

        if (!action) {
            return defaultValue;
        }

        const status = action.action;
        const parentStatus = parentAction?.action;

        return this.isEnabledActionStatus(parentStatus, defaultValue) && this.isEnabledActionStatus(status, defaultValue);
    }

    private isEnabledActionStatus(status: string | undefined, defaultValue: boolean): boolean {
        if (status) {
            if (status === ActionItem.Required || status === ActionItem.Enable || status === ActionItem.Show)
                return true;
            if (status === ActionItem.Disable || status === ActionItem.Hide)
                return false;
        }

        return defaultValue;
    }

    isVisible(featureUI_ID: string, componentUI_ID: string, fieldUI_ID: string, defaultValue: boolean): boolean {

        if (!isFeatureMappingEnabled())
            return defaultValue;

        const action = this.extractAction(featureUI_ID, componentUI_ID, fieldUI_ID);
        const parentAction = componentMiddleWare.extractAction(featureUI_ID, componentUI_ID);

        if (!action) {
            return defaultValue;
        }

        const status = action.action;
        const parentStatus = parentAction?.action;

        return this.isVisibleActionStatus(parentStatus, defaultValue) && this.isVisibleActionStatus(status, defaultValue);
    }

    private isVisibleActionStatus(status: string | undefined, defaultValue: boolean): boolean {
        if (status) {
            if (status === ActionItem.Required || status === ActionItem.Enable || status === ActionItem.Show || status === ActionItem.Disable)
                return true;

            if (status === ActionItem.Hide)
                return false;
        }

        return defaultValue;
    }

    setFeatureMappingData(featureMapping: FeatureMapping) {
        console.log('🔧 Setting feature mapping data in fieldMiddleWare:', featureMapping)
        this.featureMapping = featureMapping;
        console.log('✅ Feature mapping data set. Current state:', this.featureMapping)
    }

    getFeatureMappingData(): FeatureMapping | null {
        return this.featureMapping;
    }

    setPermissionsData(
        fieldPermissions: Record<string, FieldPermission> | null,
        requiredFields: string[],
        userRoles: string[],
        loaded: boolean,
    ): void {
        this.fieldPermissions = fieldPermissions;
        this.requiredFields = requiredFields;
        this.userRoles = userRoles;
        this.permissionsLoaded = loaded;
    }

    setPermissionRoles(userRoles: string[]): void {
        this.userRoles = userRoles;
    }
}

export const fieldMiddleWare: IFieldMiddleWare = new FiedlMiddleWare(); 