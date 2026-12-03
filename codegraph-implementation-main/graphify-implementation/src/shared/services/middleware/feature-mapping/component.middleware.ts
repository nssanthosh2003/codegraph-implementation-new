import { ActionItem, FeatureMapping } from "@/shared/services/appconfig/api.models";
import { isFeatureMappingEnabled } from "./utils/feature-mapping.utils";

interface IComponentMiddleWare {
    isEnabled: (featureUI_ID: string, componentUI_ID: string, defaultValue: boolean) => boolean;
    isVisible: (featureUI_ID: string, componentUI_ID: string, defaultValue: boolean) => boolean;
    setFeatureMappingData: (featureMapping: FeatureMapping) => void;
    getFeatureMappingData: () => FeatureMapping | null;
}

class ComponentMiddleWare implements IComponentMiddleWare {

    private featureMapping: FeatureMapping | null = null;

    extractAction(featureUI_ID: string, componentUI_ID: string) {
        const components = this.featureMapping?.features[featureUI_ID]?.components;
        if (!components) return undefined;

        const candidates = [
            componentUI_ID,
            componentUI_ID.replace(/^create_order\./, 'manage_order.'),
        ];
        const matchingComponent = candidates.find((candidate) => components[candidate]);
        if (matchingComponent) return components[matchingComponent]?.action;

        return Object.entries(components).find(([candidate]) =>
            candidate.split('.').pop() === componentUI_ID.split('.').pop(),
        )?.[1]?.action;
    }

    extractFeatureAction(featureUI_ID: string) {
        return this.featureMapping?.features[featureUI_ID]?.action;
    }

    isEnabled(featureUI_ID: string, componentUI_ID: string, defaultValue: boolean): boolean {

        if (!isFeatureMappingEnabled())
            return defaultValue;

        // Feature-level check: if the whole feature is hidden/disabled, nothing inside is enabled
        const featureAction = this.extractFeatureAction(featureUI_ID);
        const featureStatus = featureAction?.action;
        if (featureStatus === ActionItem.Hide || featureStatus === ActionItem.Disable)
            return false;

        // If no componentUI_ID, only the feature-level check applies
        if (!componentUI_ID) return defaultValue;

        const action = this.extractAction(featureUI_ID, componentUI_ID);

        if (!action) {
            return defaultValue;
        }

        const status = action.action;

        if (status) {
            if (status === ActionItem.Required || status === ActionItem.Enable || status === ActionItem.Show)
                return true;

            if (status === ActionItem.Disable || status === ActionItem.Hide)
                return false;
        }

        return defaultValue;
    }

    isVisible(featureUI_ID: string, componentUI_ID: string, defaultValue: boolean): boolean {

        if (!isFeatureMappingEnabled())
            return defaultValue;

        // Feature-level check: if the whole feature is hidden, nothing inside is visible
        const featureAction = this.extractFeatureAction(featureUI_ID);
        const featureStatus = featureAction?.action;
        if (featureStatus === ActionItem.Hide)
            return false;

        // If no componentUI_ID, only the feature-level check applies
        if (!componentUI_ID) return defaultValue;

        const action = this.extractAction(featureUI_ID, componentUI_ID);

        if (!action) {
            return defaultValue;
        }

        const status = action.action;

        if (status) {
            if (status === ActionItem.Required || status === ActionItem.Enable || status === ActionItem.Show || status === ActionItem.Disable)
                return true;

            if (status === ActionItem.Hide)
                return false;
        }

        return defaultValue;
    }

    setFeatureMappingData(featureMapping: FeatureMapping): void {
        this.featureMapping = featureMapping;
    }

    getFeatureMappingData(): FeatureMapping | null {
        return this.featureMapping;
    }
}

export const componentMiddleWare = new ComponentMiddleWare();