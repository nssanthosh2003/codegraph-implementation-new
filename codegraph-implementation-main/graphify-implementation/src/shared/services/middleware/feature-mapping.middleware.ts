import React from 'react'
import { FeatureMapping, Feature, Component as FeatureComponent, Field } from '../services/appconfig/api.models'

/**
 * Interface defining the feature middleware contract
 */
export interface IFeatureMiddleware {
    /**
     * Feature-level middleware - checks if feature is enabled
     * @param component - React component to wrap
     * @param featureId - Feature UI ID from feature mapping
     * @returns Function that returns the wrapped component
     */
    withFeatureMiddleware(
        component: React.ComponentType<any>,
        featureId: string
    ): () => React.ComponentType<any>

    /**
     * Component-level middleware - checks if component within feature is enabled
     * @param component - React component to wrap
     * @param featureId - Feature UI ID from feature mapping
     * @param componentId - Component UI ID from feature mapping
     * @returns Function that returns the wrapped component
     */
    withComponentMiddleware(
        component: React.ComponentType<any>,
        featureId: string,
        componentId: string
    ): () => React.ComponentType<any>

    /**
     * Field-level middleware - applies field rules and configurations
     * @param element - JSX element to enhance
     * @param featureId - Feature UI ID from feature mapping
     * @param componentId - Component UI ID from feature mapping
     * @param fieldId - Field UI ID from feature mapping
     * @returns Enhanced JSX element or null if disabled
     */
    withFieldMiddleware(
        element: React.ReactElement,
        featureId: string,
        componentId: string,
        fieldId: string
    ): React.ReactElement | null
}/**
 * Utility functions for feature mapping checks
 */
export class FeatureMappingUtils {
    /**
     * Check if feature is enabled
     */
    static isFeatureEnabled(
        featureId: string,
        featureMapping: FeatureMapping | null
    ): boolean {
        if (!featureMapping?.features) return false

        const feature = featureMapping.features[featureId]
        if (!feature) return false

        return feature.action.status === 'enabled'
    }

    /**
     * Check if component within feature is enabled
     */
    static isComponentEnabled(
        featureId: string,
        componentId: string,
        featureMapping: FeatureMapping | null
    ): boolean {
        if (!this.isFeatureEnabled(featureId, featureMapping)) return false

        const feature = featureMapping!.features[featureId]
        if (!feature.components) return true // If no component restrictions, allow

        const component = feature.components[componentId]
        if (!component) return false

        return component.action.status === 'enabled'
    }

    /**
     * Get field configuration if field is enabled
     */
    static getFieldConfig(
        featureId: string,
        componentId: string,
        fieldId: string,
        featureMapping: FeatureMapping | null
    ): any | null {
        if (!this.isComponentEnabled(featureId, componentId, featureMapping)) return null

        const feature = featureMapping!.features[featureId]
        const component = feature.components?.[componentId]
        if (!component?.fields) return null

        const field = component.fields[fieldId]
        if (!field || field.action.status !== 'enabled') return null

        return field.fieldConfig || {}
    }
}

/**
 * Main feature middleware implementation
 */
export class FeatureMiddleware implements IFeatureMiddleware {
    private featureMapping: FeatureMapping | null = null
    private isEnabled: boolean = false

    constructor() {
        // Check environment flag
        this.isEnabled = process.env.FEATURE_MAPPING_FLAG === 'true'

        if (this.isEnabled) {
            console.log('🔧 Feature middleware enabled')
        }
    }

    /**
     * Set the feature mapping data
     */
    setFeatureMapping(featureMapping: FeatureMapping | null): void {
        this.featureMapping = featureMapping
    }

    /**
     * Feature-level middleware implementation
     */
    withFeatureMiddleware(
        component: React.ComponentType<any>,
        featureId: string
    ): () => React.ComponentType<any> {
        return () => {
            // If middleware is disabled, return original component
            if (!this.isEnabled) {
                return component
            }

            // Create wrapped component
            const WrappedComponent = React.forwardRef<any, any>((props, ref) => {
                // Check if feature is enabled
                const isEnabled = FeatureMappingUtils.isFeatureEnabled(
                    featureId,
                    this.featureMapping
                )

                // If feature is disabled, don't render
                if (!isEnabled) {
                    console.log(`🚫 Feature '${featureId}' is disabled`)
                    return null
                }

                // Render original component
                return React.createElement(component, { ...props, ref })
            })

            WrappedComponent.displayName = `withFeatureMiddleware(${component.displayName || component.name})`

            return WrappedComponent
        }
    }

    /**
     * Component-level middleware implementation
     */
    withComponentMiddleware(
        component: React.ComponentType<any>,
        featureId: string,
        componentId: string
    ): () => React.ComponentType<any> {
        return () => {
            // If middleware is disabled, return original component
            if (!this.isEnabled) {
                return component
            }

            // Create wrapped component
            const WrappedComponent = React.forwardRef<any, any>((props, ref) => {
                // Check if component is enabled
                const isEnabled = FeatureMappingUtils.isComponentEnabled(
                    featureId,
                    componentId,
                    this.featureMapping
                )

                // If component is disabled, don't render
                if (!isEnabled) {
                    console.log(`🚫 Component '${componentId}' in feature '${featureId}' is disabled`)
                    return null
                }

                // Render original component
                return React.createElement(component, { ...props, ref })
            })

            WrappedComponent.displayName = `withComponentMiddleware(${component.displayName || component.name})`

            return WrappedComponent
        }
    }

    /**
     * Field-level middleware - applies field rules and configurations
     * @param component - React component to wrap
     * @param featureId - Feature UI ID from feature mapping
     * @param componentId - Component UI ID from feature mapping
     * @param fieldId - Field UI ID from feature mapping
     * @returns Function that returns the wrapped component with field configurations
     */
    withFieldMiddleware(
        element: React.ReactElement,
        featureId: string,
        componentId: string,
        fieldId: string
    ): React.ReactElement | null {
        // If middleware is disabled, return original element
        if (!this.isEnabled) {
            return element
        }

        // Get field configuration
        const fieldConfig = FeatureMappingUtils.getFieldConfig(
            featureId,
            componentId,
            fieldId,
            this.featureMapping
        )

        // If field is disabled, don't render
        if (fieldConfig === null) {
            console.log(`🚫 Field '${fieldId}' in component '${componentId}' of feature '${featureId}' is disabled`)
            return element;
        }

        // Clone element with enhanced props
        const enhancedProps = {
            ...element.props,  // Original props from JSX
            ...fieldConfig     // Backend configuration
        }

        // Return cloned element with enhanced props
        return React.cloneElement(element, enhancedProps)
    }
}

/**
 * Singleton instance of the feature middleware
 */
export const featureMiddleware = new FeatureMiddleware()

/**
 * Convenience functions for easier usage
 */
export const withFeature = (component: React.ComponentType<any>, featureId: string) =>
    featureMiddleware.withFeatureMiddleware(component, featureId)

export const withComponent = (
    component: React.ComponentType<any>,
    featureId: string,
    componentId: string
) =>
    featureMiddleware.withComponentMiddleware(component, featureId, componentId)

export const withField = (
    element: React.ReactElement,
    featureId: string,
    componentId: string,
    fieldId: string
) =>
    featureMiddleware.withFieldMiddleware(element, featureId, componentId, fieldId)