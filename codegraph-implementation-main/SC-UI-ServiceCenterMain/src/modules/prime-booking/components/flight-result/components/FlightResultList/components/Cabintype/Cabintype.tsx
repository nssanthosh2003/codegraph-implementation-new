"use client"

import React from 'react'
import Image from 'next/image'
import { Info } from 'lucide-react'
import { Tooltip, CloseButton } from '@nevioservicecenter/design-system'
import { themeVars } from '@nevioservicecenter/design-system/theme'
import { useGlobalStore } from "@/common/store/globalStore"
import { formatCurrency } from "@/common/lib/currency-formatting"
import * as styles from "../../../FlightResult/FlightResult.css"
import { generateTestIds,formatPriceRange } from '../../../../utils/functions'

import { CabintypeProps } from './Cabintype.model'
import { getCurrencySymbol,shouldShowSeatCount,extractPassengerTypePricing } from './Cabintype.utils'
export const Cabintype = ({
  currencyCode,
  priceData,
  seatCount,
  showCurrencyIcon,
  showSeatIcon,
  tooltipTitle,
  onClick,
  isLowestFare,
  cabinClass,
  flightProducts,
  priceRange,
  flightIndex = 0,
  setFareTooltipVisible,
  dataLists,
  isSelected = false,
  'data-testid': dataTestId
}: CabintypeProps) => {

  const { locale } = useGlobalStore();

  return (
    <div
      className={styles.cabinCard}
      data-testid={dataTestId}
      onClick={onClick}
      style={{ 
        cursor: onClick ? 'pointer' : 'default',
        backgroundColor: isSelected ? themeVars.color.primary3 : 'transparent',
        // border: isSelected ? `2px solid ${themeVars.color.primary1}` : 'none',
        // borderRadius: isSelected ? '4px' : '0',
        // outline: isSelected ? `2px solid ${themeVars.color.primary1}` : 'none',
        // outlineOffset: isSelected ? '2px' : '0',
        position: 'relative',
        zIndex: isSelected ? 10 : 1,
        overflow: 'visible'
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', width: '100%', height: '100%' }}>
        {/* First Row - Icons on the right side */}
        {(showCurrencyIcon || showSeatIcon) && (
          <div style={{
            display: 'flex',
            justifyContent: 'flex-end',
            alignItems: 'center',
            width: '100%',
            height: '17px',
            marginBottom: '4px',
            gap: '4px'
          }}>
            {showSeatIcon && shouldShowSeatCount(seatCount) && (
              <Tooltip
                content="Seats Left"
                trigger="hover"
              >
                <div className={styles.cabinSeatIcon}>
                  <span className={styles.cabinIconText}>{seatCount}</span>
                  <Image
                    src="/Seat Icon.svg"
                    alt="Seat"
                    width={13}
                    height={13}
                    className={styles.cabinIconSize}
                  />
                </div>
              </Tooltip>
            )}
            {showCurrencyIcon && (
              <Tooltip
                content="Lowest Fare"
              >
                <div className={styles.cabinDownIcon({ isLowest: isLowestFare || false })}>
                  <span className={styles.cabinIconText}>{getCurrencySymbol(currencyCode)}</span>
                  <span className={`material-symbols-outlined ${styles.materialIconSmall}`}>
                    south
                  </span>
                </div>
              </Tooltip>
            )}
          </div>
        )}

        {/* Second Row - Price text */}
        <div style={{
          display: 'flex',
          justifyContent: typeof priceData[0] === 'number' ? 'flex-start' : 'center',
          alignItems: 'center',
          width: '100%',
          flex: 1
        }}>
          <div
            className={styles.priceContainer}
            onMouseEnter={typeof priceData[0] === 'number' ? (e) => {
              const priceText = e.currentTarget.querySelector(`.${styles.priceTextWithIcon}`) as HTMLElement;
              const adultText = e.currentTarget.querySelector(`.${styles.adultText}`) as HTMLElement;
              if (priceText) {
                priceText.classList.add(styles.priceTextHovered);
              }
              if (adultText) {
                adultText.classList.add(styles.adultTextVisible);
              }
            } : undefined}
            onMouseLeave={typeof priceData[0] === 'number' ? (e) => {
              const priceText = e.currentTarget.querySelector(`.${styles.priceTextWithIcon}`) as HTMLElement;
              const adultText = e.currentTarget.querySelector(`.${styles.adultText}`) as HTMLElement;
              if (priceText) {
                priceText.classList.remove(styles.priceTextHovered);
              }
              if (adultText) {
                adultText.classList.remove(styles.adultTextVisible);
              }
            } : undefined}
          >
            <div className={styles.priceTextWithIcon}>
              <span>
                {/* Show price range only if there are multiple different prices, otherwise show single price */}
                {priceData.length === 0 || priceData[0] === undefined || (typeof priceData[0] === 'number' && isNaN(priceData[0] as number)) ? (
                  '-'
                ) : priceRange && priceRange.adult.min !== null && priceRange.adult.max !== null && priceRange.adult.min !== priceRange.adult.max ? (
                  formatPriceRange(priceRange.adult.min, priceRange.adult.max, currencyCode, locale)
                ) : (
                  formatCurrency(priceData[0], currencyCode, 0, locale)
                )}
              </span>
                {/* Only show tooltip and info icon when there's actual price data (not just a dash) */}
              {typeof priceData[0] === 'number' && tooltipTitle && (
                <div onClick={(e) => e.stopPropagation()} style={{ position: 'relative', zIndex: 10000 }}>
                  <Tooltip
                    size="small"
                    trigger="click"
                    header={
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                        <span style={{ fontWeight: 'bold', fontSize: '14px', color: '#1A1A1A' }}>Price</span>
                        <CloseButton
                          onClick={() => setFareTooltipVisible && setFareTooltipVisible(null)}
                          size="medium"
                        />
                      </div>
                    }
                    content={(() => {
                      const currentFlight = flightProducts && flightProducts[flightIndex];
                      if (!currentFlight) return <div>No pricing data available</div>;

                      const passengerTypeGroups = extractPassengerTypePricing(
                        currentFlight.flightSKUs,
                        cabinClass || cabinName || 'economy',
                        dataLists?.anonymousTraveler
                      );

                      return (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', padding: '4px 0' }}>
                          {Array.from(passengerTypeGroups.entries()).map(([passengerType, prices]) => {
                            const min = Math.min(...prices);
                            const max = Math.max(...prices);
                            return (
                              <div key={passengerType} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', minHeight: '16px' }}>
                                <span style={{ fontSize: '10px', color: '#090D39', fontWeight: 'bold', marginRight: '16px' }}>1 {passengerType}</span>
                                <span style={{ fontWeight: 'bold', fontSize: '12px', color: '#1A1A1A' }}>
                                  {min !== max ?
                                    formatPriceRange(min, max, currencyCode, locale) :
                                    formatCurrency(min, currencyCode, 0, locale)
                                  }
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      );
                    })()}
                    position="top"
                  >
                    <Info
                      className={styles.tooltipIcon}
                      style={{ cursor: 'pointer' }}
                      size={12}
                      data-testid={
                        cabinClass === 'eco' ? generateTestIds.economyCabinIcon(flightIndex || 0) :
                          cabinClass === 'business' ? generateTestIds.businessCabinIcon(flightIndex || 0) :
                            cabinClass === 'first' ? generateTestIds.firstCabinIcon(flightIndex || 0) :
                              generateTestIds.economyCabinIcon(flightIndex || 0)
                      }
                    />
                  </Tooltip>
                </div>
              )}
            </div>
            {/* Only show adult text when there's actual price data */}
            {typeof priceData[0] === 'number' && (
              <div
                className={styles.adultText}
              >
                Price for 1 Adult
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}