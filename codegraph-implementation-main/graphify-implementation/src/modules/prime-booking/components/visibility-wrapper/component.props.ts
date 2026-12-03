export interface ComponentVisibilityWrapperProps {
  /** The content to conditionally render */
  children: React.ReactNode
  /** Indicator of what type is being wrapped */
  type: 'field' | 'component'
  /** Feature UI ID for middleware lookup */
  featureUI_ID: string
  /** Component UI ID for middleware lookup */
  componentUI_ID: string
  /** Field UI ID for middleware lookup (required when type is 'field') */
  fieldUI_ID?: string
  /** Default visibility when middleware data is not available */
  defaultVisible?: boolean
  /** Default enable state when middleware data is not available */
  defaultEnable?: boolean
}