'use client';

import React from 'react';
import { Icon } from '@nevioservicecenter/design-system';
import {
  previewCancelButton,
  previewApplyButton,
  amadeusHeader,
  amadeusText,
  primaryColorTab,
  primaryTabLeft,
  primaryTabRight,
  plusText,
  mainContentArea,
  leftSidebar,
  sidebarTabMain,
  rightMainContent,
  contentBorder,
  zoomableContent,
  logoDivider,
  logoImage,
  tabRightGroup,
  tabDivider,
  tabIconWrapper,
} from './preview.css';

interface PreviewContentProps {
  previewTheme: any;
  cornerRadius: string;
  headingFont: string;
  displayLogo: string | null;
  isZoomed: boolean;
  isDragging: boolean;
  panOffset: { x: number; y: number };
  onMouseDown: (e: React.MouseEvent) => void;
  onMouseMove: (e: React.MouseEvent) => void;
  onMouseUp: () => void;
  onMouseLeave: () => void;
}

const PreviewContent: React.FC<PreviewContentProps> = ({
  previewTheme,
  cornerRadius,
  headingFont,
  displayLogo,
  isZoomed,
  isDragging,
  panOffset,
  onMouseDown,
  onMouseMove,
  onMouseUp,
  onMouseLeave,
}) => {
  return (
    <div
      className={zoomableContent}
      style={{
        transform: isZoomed
          ? `scale(1.5) translate(${panOffset.x}px, ${panOffset.y}px)`
          : 'scale(1)',
        transition: isDragging ? 'none' : 'transform 0.3s ease-in-out',
        transformOrigin: 'center',
        cursor: isZoomed ? (isDragging ? 'grabbing' : 'grab') : 'pointer',
      }}
      onMouseDown={onMouseDown}
      onMouseMove={onMouseMove}
      onMouseUp={onMouseUp}
      onMouseLeave={onMouseLeave}
    >
      <button
        className={previewCancelButton}
        style={{
          color: previewTheme?.colors?.['primary colour 1'] || '#0C66E1',
          border: `1px solid ${previewTheme?.colors?.['primary colour 1'] || '#0C66E1'}`,
          borderRadius: `${cornerRadius}px`,
        }}
      />
      <button
        className={previewApplyButton}
        style={{
          backgroundColor: previewTheme?.colors?.['primary colour 1'] || '#3B82F6',
          borderRadius: `${cornerRadius}px`,
        }}
      />

      {/* Header */}
      <div
        className={amadeusHeader}
        style={{
          backgroundColor: previewTheme?.colors?.secondary || '#1e293b',
          borderTopLeftRadius: '4px',
          borderTopRightRadius: '4px',
        }}
      >
        <span className={amadeusText} style={{ fontFamily: headingFont }}>Amadeus Nevio</span>
        {displayLogo && (
          <>
            <div className={logoDivider} />
            <img src={displayLogo} alt="Brand Logo" className={logoImage} />
          </>
        )}
      </div>

      {/* Tab bar */}
      <div className={primaryColorTab}>
        <div className={primaryTabLeft} style={{ backgroundColor: previewTheme?.colors?.['primary colour 1'] || '#3b82f6' }} />
        <div className={primaryTabRight} style={{ backgroundColor: previewTheme?.colors?.tertiary || 'white' }}>
          <span className={plusText}>+</span>
          <div className={tabRightGroup}>
            <div className={tabDivider} />
            <div className={tabIconWrapper}>
              <Icon variant="history" size="small" color="#000" />
            </div>
            <div className={tabIconWrapper}>
              <Icon variant="shopping" size="small" color="#000" />
            </div>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className={mainContentArea}>
        <div className={leftSidebar} style={{ backgroundColor: previewTheme?.colors?.['primary colour 3'] || '#f1f5f9' }}>
          <div
            className={sidebarTabMain}
            style={{ backgroundColor: previewTheme?.colors?.['primary colour 2'] || '#e2e8f0', borderRadius: `${cornerRadius}px` }}
          />
        </div>
        <div className={rightMainContent} style={{ backgroundColor: previewTheme?.colors?.tertiary || '#ffffff' }}>
          <div
            className={contentBorder}
            style={{ borderRadius: `${cornerRadius}px`, backgroundColor: previewTheme?.colors?.tertiary || '#fafafa' }}
          />
        </div>
      </div>
    </div>
  );
};

export default PreviewContent;
