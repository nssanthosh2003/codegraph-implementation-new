import React, { useState, useEffect, useRef, useCallback } from 'react';
import Image from 'next/image';
import { Card, Icon } from '@nevioservicecenter/design-system';
import * as styles from './fareNotes.css';
import { themeVars } from '@nevioservicecenter/design-system/theme';
import { useFareNote } from './hooks/useFareNote';
import { LoadingSpinner } from '@/common/components/ui/loading-spinner';

const formatDescription = (text: string) =>
  text.toLowerCase().replace(/\b\w/g, (char) => char.toUpperCase());

const ChevronDown = () => (
  <svg xmlns="http://www.w3.org/2000/svg" height="20px" viewBox="0 -960 960 960" width="20px" fill="currentColor">
    <path d="M480-344 240-584l56-56 184 184 184-184 56 56-240 240Z" />
  </svg>
);

const ChevronUp = () => (
  <svg xmlns="http://www.w3.org/2000/svg" height="20px" viewBox="0 -960 960 960" width="20px" fill="currentColor" style={{ rotate: '180deg' }}>
    <path d="M480-344 240-584l56-56 184 184 184-184 56 56-240 240Z" />
  </svg>
);

interface BoundInfo {
  label: string;
  info: string;
}

interface FareNotesProps {
  isOpen: boolean;
  onClose: () => void;
  bounds?: BoundInfo[];
}

export default function FareNotes({ isOpen, onClose, bounds }: FareNotesProps) {
  const { fareNoteResult, isLoading, error, fetchFareNote, passengerTabs, getBoundTabs, getRules } = useFareNote();

  const [activePassengerId, setActivePassengerId] = useState<string>('');
  const [activeBoundKey, setActiveBoundKey] = useState<'outbound' | 'inbound'>('outbound');
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);

  const tabsScrollRef = useRef<HTMLDivElement>(null);
  const [hasTabOverflow, setHasTabOverflow] = useState(false);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateArrowVisibility = useCallback(() => {
    const el = tabsScrollRef.current;
    if (!el) return;
    const hasOverflow = el.scrollWidth > el.clientWidth + 1;
    setHasTabOverflow(hasOverflow);
    if (!hasOverflow) { setCanScrollLeft(false); setCanScrollRight(false); return; }
    setCanScrollLeft(el.scrollLeft > 0);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 1);
  }, []);

  const scrollTabs = useCallback((direction: 'left' | 'right') => {
    const el = tabsScrollRef.current;
    if (!el) return;
    const tabs = Array.from(el.children) as HTMLElement[];
    if (direction === 'right') {
      const containerRight = el.scrollLeft + el.clientWidth;
      const next = tabs.find(t => t.offsetLeft + t.offsetWidth > containerRight + 1);
      if (next) el.scrollTo({ left: next.offsetLeft, behavior: 'smooth' });
    } else {
      let target: HTMLElement | undefined;
      for (let i = tabs.length - 1; i >= 0; i--) {
        if (tabs[i].offsetLeft < el.scrollLeft - 1) { target = tabs[i]; break; }
      }
      el.scrollTo({ left: target ? Math.max(0, target.offsetLeft + target.offsetWidth - el.clientWidth) : 0, behavior: 'smooth' });
    }
  }, []);

  useEffect(() => { updateArrowVisibility(); }, [passengerTabs.length, updateArrowVisibility]);

  useEffect(() => {
    const el = tabsScrollRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => updateArrowVisibility());
    observer.observe(el);
    return () => observer.disconnect();
  }, [updateArrowVisibility]);

  // Trigger API call when modal opens
  useEffect(() => {
    if (isOpen) {
      fetchFareNote();
    }
  }, [isOpen]);

  // Set initial active passenger once data + tabs are ready
  useEffect(() => {
    if (passengerTabs.length > 0 && !activePassengerId) {
      setActivePassengerId(passengerTabs[0].id);
    }
  }, [passengerTabs, activePassengerId]);

  // Reset bound key when switching passengers
  useEffect(() => {
    setActiveBoundKey('outbound');
    setExpandedCategory(null);
  }, [activePassengerId]);

  if (!isOpen) return null;

  const boundTabs = fareNoteResult ? getBoundTabs(activePassengerId) : [];
  const activeBound = fareNoteResult ? getRules(activePassengerId, activeBoundKey) : null;

  // The flight info banner comes from the cart bounds prop (not the API)
  const cartBound = bounds?.find(
    (b) => activeBound && b.label === `${activeBound.origin}-${activeBound.destination}`
  ) ?? bounds?.[0];

  const toggleCategory = (category: string) => {
    setExpandedCategory((prev) => (prev === category ? null : category));
  };

  return (
    <div className={styles.overlay}>
      <div className={styles.modalContainer}>
        <Card
          variant="default"
          size="medium"
          header={
            <div className={styles.headerTab}>
              <span>Full Ticket Rules</span>
              <button onClick={onClose} aria-label="Close fare notes">
                <Icon variant="closeblack" />
              </button>
            </div>
          }
        >
          <div className={styles.cardContainer}>
            <div className={isLoading ? styles.scrollableContentLoading : styles.scrollableContent}>
              {isLoading ? (
                <div className={styles.loadingWrapper}><LoadingSpinner /></div>
              ) : error ? (
                <div className={styles.accordionContent}>{error}</div>
              ) : (
                <>
                  {/* Passenger tabs with scroll arrows */}
                  {passengerTabs.length > 0 && (
                    <div className={styles.passengerTabsWrapper}>
                      <div
                        ref={tabsScrollRef}
                        className={styles.passengerTabs}
                        onScroll={updateArrowVisibility}
                      >
                        {passengerTabs.map((passenger) => (
                          <button
                            key={passenger.id}
                            className={passenger.id === activePassengerId ? styles.tabButtonActive : styles.tabButton}
                            onClick={() => setActivePassengerId(passenger.id)}
                          >
                            {passenger.label}
                          </button>
                        ))}
                      </div>
                      {hasTabOverflow && (
                        <div className={styles.tabArrowGroup}>
                          <button
                            className={`${styles.tabArrowButton} ${!canScrollLeft ? styles.tabArrowButtonDisabled : ''}`}
                            onClick={() => scrollTabs('left')}
                            aria-label="Scroll tabs left"
                            disabled={!canScrollLeft}
                          >
                            <Image src="/icons/arrow_back_ios_24dp_28A745_FILL0_wght400_GRAD0_opsz24.svg" alt="" width={15} height={15} />
                          </button>
                          <button
                            className={`${styles.tabArrowButton} ${!canScrollRight ? styles.tabArrowButtonDisabled : ''}`}
                            onClick={() => scrollTabs('right')}
                            aria-label="Scroll tabs right"
                            disabled={!canScrollRight}
                          >
                            <Image src="/icons/arrow_forward_ios_24dp_28A745_FILL0_wght400_GRAD0_opsz24.svg" alt="" width={15} height={15} />
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Bound tabs — driven by API fareRules keys */}
                  {boundTabs.length > 0 && (
                    <div className={styles.boundTabs}>
                      {boundTabs.map((bt) => (
                        <button
                          key={bt.key}
                          className={bt.key === activeBoundKey ? styles.boundTabActive : styles.boundTab}
                          onClick={() => setActiveBoundKey(bt.key)}
                        >
                          {bt.label}
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Flight info banner — from cart bounds */}
                  {cartBound?.info && (
                    <div className={styles.flightInfoBanner}>
                      <Icon variant="info" size="small" color={themeVars.color.primary1} />
                      <span className={styles.flightInfoText}>{cartBound.info}</span>
                    </div>
                  )}

                  {activeBound ? activeBound.rules.map((rule) => {
                    const isExpanded = expandedCategory === rule.category;
                    return (
                      <div key={rule.category} className={styles.accordionRow}>
                        <button
                          className={styles.accordionHeader}
                          onClick={() => toggleCategory(rule.category)}
                        >
                          {isExpanded ? <ChevronUp /> : <ChevronDown />}
                          {rule.category}
                        </button>
                        {isExpanded && (
                          <div className={styles.accordionContent}>
                            {rule.description
                              ? rule.description.split('\n').map((line, index) => (
                                  <React.Fragment key={index}>
                                    {formatDescription(line)}
                                    <br />
                                  </React.Fragment>
                                ))
                              : 'No information available'}
                          </div>
                        )}
                      </div>
                    );
                  }) : (
                    <div className={styles.accordionContent}>No fare rules available.</div>
                  )}
                </>
              )}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
