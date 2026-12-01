"use client"

interface IconProps {
  className?: string
  size?: number
  style?: React.CSSProperties
}

export const MailIcon = ({ className, size = 14 }: IconProps) => (
  <img src="/icons/mail.svg" alt="Mail" className={className} width={size} height={size} />
)

export const PackageIcon = ({ className, size = 10 }: IconProps) => (
  <img src="/icons/package.svg" alt="Package"  className={className} width={size} height={size} />
)

export const KeyboardTabIcon = ({ className, size = 18 }: IconProps) => (
  <img src="/icons/keyboard-tab.svg" alt="Tab" className={className} width={size} height={size} />
)

export const CopyIcon = ({ className, size = 12 }: IconProps) => (
  <img src="/icons/copy.svg" alt="Copy" className={className} width={size} height={size} />
)

export const FlightStatusIcon = ({ className, size = 15 }: IconProps) => (
  <img src="/icons/flight-status.svg" alt="Flight Status" className={className} width={size} height={size} />
)

export const HistoryIcon = ({ className, size = 12 }: IconProps) => (
  <img src="/icons/history.svg" alt="History" className={className} width={size} height={size} />
)

export const HotelIcon = ({ className, size = 14 }: IconProps) => (
  <img src="/icons/hotel.svg" alt="Hotel" style={{ filter: 'brightness(0) saturate(100%) invert(10%) sepia(0%) saturate(0%) hue-rotate(0deg) brightness(100%) contrast(100%)', opacity: 0.6 }} className={className} width={size} height={size} />
)

export const CreateOrderIcon = ({ className, size = 13 }: IconProps) => (
  <img src="/icons/create-order.svg" alt="Create Order" className={className} width={size} height={size} />
)

export const GroupOrderIcon = ({ className, size = 14 }: IconProps) => (
  <img src="/icons/group-order.svg" alt="Group Order" className={className} width={size} height={size} />
)

export const PersonIcon = ({ className, size = 12 }: IconProps) => (
  <img src="/icons/person.svg" alt="Person" className={className} width={size} height={size} />
)

export const PackageAltIcon = ({ className, size = 10 }: IconProps) => (
  <img src="/icons/package-alt.svg" alt="Package" style={{ filter: 'brightness(0) saturate(100%) invert(10%) sepia(0%) saturate(0%) hue-rotate(0deg) brightness(100%) contrast(100%)', opacity: 0.6 }} className={className} width={size} height={size} />
)

export const PhoneCallIcon = ({ className, size = 12 }: IconProps) => (
  <img src="/icons/phone-call.svg" alt="Phone" className={className} width={size} height={size} />
)

export const ShoppingCartIcon = ({ className, size = 12 }: IconProps) => (
  <img src="/icons/shopping-cart.svg" alt="Shopping Cart" className={className} width={size} height={size} />
)

export const ChevronDownIcon = ({ className, size = 11 }: IconProps) => (
  <img src="/icons/chevron-down.svg" alt="Chevron Down" className={className} width={size} height={size} />
)

export const ChevronUpIcon = ({ className, size = 11 }: IconProps) => (
  <img src="/icons/chevron-up.svg" alt="Chevron Up" className={className} width={size} height={size} />
)

export const CloseSmallIcon = ({ className, size = 8 }: IconProps) => (
  <img src="/icons/close-small.svg" alt="Close" className={className} width={size} height={size} />
)

export const CloseWhiteIcon = ({ className, size = 12 }: IconProps) => (
  <img src="/icons/close-white.svg" alt="Close" className={className} width={size} height={size} />
)

export const RefreshIcon = ({ className, size = 14 }: IconProps) => (
  <img src="/icons/refresh.svg" alt="Refresh" className={className} width={size} height={size} />
)

export const TravelIcon = ({ className, size = 11, style }: IconProps) => (
  <img src="/icons/travel.svg" alt="Travel" className={className} width={size} height={size} style={style} />
)

export const TravelAltIcon = ({ className, size = 11 }: IconProps) => (
  <img src="/icons/travel-alt.svg" alt="Travel" className={className} width={size} height={size} />
)

export const ThumbUpIcon = ({ className, size = 26 }: IconProps) => (
  <img src="/icons/thumb-up.svg" alt="Thumb Up" className={className} width={size} height={size} />
)

export const SparklesIcon = ({ className, size = 14 }: IconProps) => (
  <img src="/icons/sparkles.svg" alt="Sparkles" className={className} width={size} height={size} />
)

export const TrainAltIcon = ({ className, size = 10 }: IconProps) => (
  <img src="/icons/train-alt.svg" alt="Train" className={className} width={size} height={size} />
)

export const StarFilledIcon = ({ className, size = 13 }: IconProps) => (
  <img src="/icons/star-filled.svg" alt="Star" className={className} width={size} height={size} />
)

export const StarIcon = ({ className, size = 13 }: IconProps) => (
  <img src="/icons/star.svg" alt="Star" className={className} width={size} height={size} />
)

export const DiamondIcon = ({ className, size = 12 }: IconProps) => (
  <img src="/icons/diamond.svg" alt="Diamond" className={className} width={size} height={size} />
)

export const ToolsIcon = ({ className, size = 12 }: IconProps) => (
  <img src="/icons/tools.svg" alt="Tools" className={className} width={size} height={size} />
)

export const TrainIcon = ({ className, size = 10 }: IconProps) => (
  <img src="/icons/train.svg" alt="Train" style={{ filter: 'brightness(0) saturate(100%) invert(10%) sepia(0%) saturate(0%) hue-rotate(0deg) brightness(100%) contrast(100%)', opacity: 0.6 }} className={className} width={size} height={size} />
)

export const SplitSceneIcon = ({ className, size = 12 }: IconProps) => (
  <img src="/icons/split-scene.svg" alt="Split Scene" className={className} width={size} height={size} />
)

export const WidgetsIcon = ({ className, size = 12 }: IconProps) => (
  <img src="/icons/widgets.svg" alt="Widgets" className={className} width={size} height={size} />
)

export const SmartPadIcon = ({ className, size = 12, style }: IconProps) => (
  <img src="/icons/SmartPad.svg" alt="Smart Pad" className={className} width={size} height={size} style={style} />
)

export const FinnairLogoIcon = ({ className, size = 24 }: IconProps) => (
  <img src="/icons/finnair-logo.png" alt="Finnair Logo" className={className} width={size} height={size} />
)

