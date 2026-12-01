'use client';
import React, { useState } from 'react';
import { Button } from '@nevioservicecenter/design-system';
import { useDynamicTheme } from '@/common/contexts/DynamicThemeProvider';
import PreviewContent from './PreviewContent';
import {
  rightContainer,
  previewText,
  applicationPreview,
  tapToZoomText,
  buttonsContainer,
  loadingPreview,
} from './preview.css';

interface PreviewProps {
  previewTheme: any;
  cornerRadius: string;
  headingFont: string;
  bodyFont: string;
  uploadedLogo: string | null;
  onCancel: () => void;
  onApply: () => void;
  isCustomizing: boolean;
  areAllColorsSelected: () => boolean;
  selectedTheme: string;
  themes: any[];
  createLoading: boolean;
  setActiveLoading: boolean;
}

const Preview: React.FC<PreviewProps> = ({
  previewTheme,
  cornerRadius,
  headingFont,
  bodyFont,
  uploadedLogo,
  onCancel,
  onApply,
}) => {
  const [isZoomed, setIsZoomed] = useState(false);
  const [clickTimeout, setClickTimeout] = useState<NodeJS.Timeout | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });
  const [lastPanOffset, setLastPanOffset] = useState({ x: 0, y: 0 });

  const { logoUrl } = useDynamicTheme();
  const displayLogo = uploadedLogo || logoUrl;

  const handlePreviewClick = () => {
    if (isDragging) return;
    if (isZoomed) {
      if (clickTimeout) {
        clearTimeout(clickTimeout);
        setClickTimeout(null);
        setIsZoomed(false);
        setPanOffset({ x: 0, y: 0 });
        setLastPanOffset({ x: 0, y: 0 });
      } else {
        const timeout = setTimeout(() => setClickTimeout(null), 250);
        setClickTimeout(timeout);
      }
    } else {
      setIsZoomed(true);
    }
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (isZoomed) { setIsDragging(true); setDragStart({ x: e.clientX, y: e.clientY }); e.preventDefault(); }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || !isZoomed) return;
    const containerWidth = 374, containerHeight = 237, zoomScale = 1.5;
    const scaledWidth = containerWidth * zoomScale, scaledHeight = containerHeight * zoomScale;
    const maxPanX = (scaledWidth - containerWidth) / 2 * 0.8;
    const maxPanY = (scaledHeight - containerHeight) / 2 * 0.8;
    const newX = Math.max(-maxPanX, Math.min(maxPanX, lastPanOffset.x + e.clientX - dragStart.x));
    const newY = Math.max(-maxPanY, Math.min(maxPanY, lastPanOffset.y + e.clientY - dragStart.y));
    setPanOffset({ x: newX, y: newY });
  };

  const handleMouseUp = () => { if (isDragging) { setIsDragging(false); setLastPanOffset(panOffset); } };
  const handleMouseLeave = () => { if (isDragging) { setIsDragging(false); setLastPanOffset(panOffset); } };

  return (
    <div className={rightContainer}>
      <div className={previewText}>Preview</div>

      {!previewTheme ? (
        <div className={`${applicationPreview} ${loadingPreview}`}>Loading theme...</div>
      ) : (
        <div
          className={applicationPreview}
          style={{
            backgroundColor: previewTheme?.colors?.tertiary || 'white',
            borderRadius: '8px',
            overflow: 'hidden',
          }}
          onClick={handlePreviewClick}
        >
          <PreviewContent
            previewTheme={previewTheme}
            cornerRadius={cornerRadius}
            headingFont={headingFont}
            displayLogo={displayLogo}
            isZoomed={isZoomed}
            isDragging={isDragging}
            panOffset={panOffset}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseLeave}
          />
        </div>
      )}

      {previewTheme && (
        <div className={tapToZoomText} style={{ fontFamily: bodyFont }}>
          {isZoomed ? 'Double tap to zoom out' : 'Tap to enlarge'}
        </div>
      )}

      <div className={buttonsContainer}>
        <Button variant="secondary" size="large" onClick={onCancel}>Cancel</Button>
        <Button variant="primary" size="large" onClick={onApply}>Apply</Button>
      </div>
    </div>
  );
};

export default Preview;
