import React from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ServiceTabs } from '@/modules/prime-booking/components/service-tabs/ServiceTabs'
import * as serviceTabsModule from '@/modules/prime-booking/components/service-tabs'
import { useI18n } from '@/common/contexts/i18n-context'

jest.mock('@/common/contexts/i18n-context')
jest.mock('@/common/components/cart-component/custom-icons', () => ({
  HotelIcon: () => <svg data-testid="hotel-icon" />,
  PackageAltIcon: () => <svg data-testid="package-icon" />,
  TrainIcon: () => <svg data-testid="train-icon" />,
  TravelIcon: ({ size, className }: any) => <svg data-testid="travel-icon" />,
}))

const FlightIcon = () => <svg data-testid="flight-icon" />

const tabs = [
  { id: 'Flight', labelKey: 'flight', icon: FlightIcon },
  { id: 'Hotel', labelKey: 'hotel', icon: FlightIcon },
  { id: 'Package', labelKey: 'package', icon: FlightIcon },
  { id: 'Train', labelKey: 'train', icon: FlightIcon },
]

beforeEach(() => {
  ;(useI18n as jest.Mock).mockReturnValue({
    getHomeLabel: (_key: string, fallback: string) => fallback,
  })
})

describe('ServiceTabs', () => {
  it('returns null when isSearchFormCollapsed is true', () => {
    const { container } = render(
      <ServiceTabs tabs={tabs} activeTab="Flight" setActiveTab={jest.fn()} isSearchFormCollapsed={true} />
    )
    expect(container.firstChild).toBeNull()
  })

  it('renders all tabs when isSearchFormCollapsed is false', () => {
    render(
      <ServiceTabs tabs={tabs} activeTab="Flight" setActiveTab={jest.fn()} isSearchFormCollapsed={false} />
    )
    expect(screen.getByText('Flight')).toBeInTheDocument()
    expect(screen.getByText('Hotel')).toBeInTheDocument()
    expect(screen.getByText('Package')).toBeInTheDocument()
    expect(screen.getByText('Train')).toBeInTheDocument()
  })

  it('calls setActiveTab when Flight tab is clicked', async () => {
    const setActiveTab = jest.fn()
    render(
      <ServiceTabs tabs={tabs} activeTab="Hotel" setActiveTab={setActiveTab} isSearchFormCollapsed={false} />
    )
    await userEvent.click(screen.getByText('Flight'))
    expect(setActiveTab).toHaveBeenCalledWith('Flight')
  })

  it('does not call setActiveTab when non-Flight tab is clicked', async () => {
    const setActiveTab = jest.fn()
    render(
      <ServiceTabs tabs={tabs} activeTab="Flight" setActiveTab={setActiveTab} isSearchFormCollapsed={false} />
    )
    await userEvent.click(screen.getByText('Hotel'))
    expect(setActiveTab).not.toHaveBeenCalled()
  })

  it('renders hotel icon for Hotel tab', () => {
    render(
      <ServiceTabs tabs={tabs} activeTab="Flight" setActiveTab={jest.fn()} isSearchFormCollapsed={false} />
    )
    expect(screen.getByTestId('hotel-icon')).toBeInTheDocument()
  })

  it('renders package icon for Package tab', () => {
    render(
      <ServiceTabs tabs={tabs} activeTab="Flight" setActiveTab={jest.fn()} isSearchFormCollapsed={false} />
    )
    expect(screen.getByTestId('package-icon')).toBeInTheDocument()
  })

  it('renders train icon for Train tab', () => {
    render(
      <ServiceTabs tabs={tabs} activeTab="Flight" setActiveTab={jest.fn()} isSearchFormCollapsed={false} />
    )
    expect(screen.getByTestId('train-icon')).toBeInTheDocument()
  })

  it('applies bold font to Flight tab label', () => {
    render(
      <ServiceTabs tabs={tabs} activeTab="Flight" setActiveTab={jest.fn()} isSearchFormCollapsed={false} />
    )
    const flightLabel = screen.getByText('Flight')
    expect(flightLabel).toHaveClass('font-bold')
  })

  it('disables non-Flight tabs', () => {
    render(
      <ServiceTabs tabs={tabs} activeTab="Flight" setActiveTab={jest.fn()} isSearchFormCollapsed={false} />
    )
    const hotelButton = screen.getByText('Hotel').closest('button')
    expect(hotelButton).toBeDisabled()
  })

  it('does not disable Flight tab', () => {
    render(
      <ServiceTabs tabs={tabs} activeTab="Flight" setActiveTab={jest.fn()} isSearchFormCollapsed={false} />
    )
    const flightButton = screen.getByText('Flight').closest('button')
    expect(flightButton).not.toBeDisabled()
  })

  it('exports ServiceTabs from index.ts', () => {
    expect(serviceTabsModule.ServiceTabs).toBe(ServiceTabs)
  })
})
