import { FeatureMapping } from "@/shared/services/appconfig/api.models";

interface IFeatureMiddleWare {
    isEnabled: () => boolean;
    setFeatureMappingData: (featureMapping: FeatureMapping) => void;
}

class FeatureMiddleWare implements IFeatureMiddleWare {

    isEnabled(): boolean {

        return true;
    }
    
    setFeatureMappingData(featureMapping: FeatureMapping) {

    }
}