'use client';

import React from 'react';
import { DropdownIcon } from '@nevioservicecenter/design-system';
import { Sketch } from '@uiw/react-color';
import * as styles from './Appearance.css';

interface FontsSectionProps {
  headingFont: string;
  setHeadingFont: (v: string) => void;
  headingSize: string;
  setHeadingSize: (v: string) => void;
  headingColor: string;
  setHeadingColor: (v: string) => void;
  showHeadingColorPicker: boolean;
  headingColorPickerRef: React.RefObject<HTMLDivElement>;
  bodyFont: string;
  setBodyFont: (v: string) => void;
  bodySize: string;
  setBodySize: (v: string) => void;
  bodyColor: string;
  setBodyColor: (v: string) => void;
  showBodyColorPicker: boolean;
  bodyColorPickerRef: React.RefObject<HTMLDivElement>;
  onColorSquareClick: (type: string) => void;
}

const FontsSection: React.FC<FontsSectionProps> = ({
  headingFont, setHeadingFont,
  headingSize, setHeadingSize,
  headingColor, setHeadingColor,
  showHeadingColorPicker, headingColorPickerRef,
  bodyFont, setBodyFont,
  bodySize, setBodySize,
  bodyColor, setBodyColor,
  showBodyColorPicker, bodyColorPickerRef,
  onColorSquareClick,
}) => {
  return (
    <div className={styles.fontSectionContainer}>
      {/* Heading */}
      <div className={styles.headingSection}>
        <div className={styles.fontControlsWrapper}>
          <div>
            <h4 className={styles.fontHeadingTitle}>Heading</h4>
            <p
              className={styles.fontPreviewText}
              style={{ fontSize: `${headingSize}px`, color: headingColor || '#333', fontFamily: headingFont || 'Roboto' }}
            >
              ABCD abcd
            </p>
          </div>
          <div className={styles.fontControlsGroup}>
            <div className={styles.fontSelectWrapper}>
              <select value={headingFont} onChange={(e) => setHeadingFont(e.target.value)} className={styles.fontSelect}>
                <option value="Roboto">Roboto</option>
                <option value="Arial">Arial</option>
                <option value="Helvetica">Helvetica</option>
              </select>
              <div className={styles.fontDropdownIcon}>
                <DropdownIcon size="small" color="black" isOpen={false} />
              </div>
            </div>
            <div className={styles.sizeSelectWrapper}>
              <select value={headingSize} onChange={(e) => setHeadingSize(e.target.value)} className={styles.sizeSelect}>
                <option value="12">12</option>
                <option value="14">14</option>
                <option value="16">16</option>
                <option value="18">18</option>
              </select>
              <div className={styles.fontDropdownIcon}>
                <DropdownIcon size="small" color="black" isOpen={false} />
              </div>
            </div>
          </div>
        </div>
        <div className={styles.colorControlSection}>
          <label className={styles.colorInputLabelFont}>Heading Colour</label>
          <div className={styles.colorInputWrapperFont}>
            <input
              type="text"
              value={headingColor}
              onChange={(e) => setHeadingColor(e.target.value)}
              className={styles.colorInputFont}
              placeholder="#CCCCCC"
            />
            <div
              className={styles.colorSquareFont}
              style={{ backgroundColor: headingColor || '#CCCCCC' }}
              onClick={() => onColorSquareClick('heading')}
            />
            {showHeadingColorPicker && (
              <div ref={headingColorPickerRef} className={styles.colorPickerPosition}>
                <Sketch color={headingColor || '#CCCCCC'} onChange={(color) => setHeadingColor(color.hex)} />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Body */}
      <div>
        <div className={styles.bodySection}>
          <div>
            <h4 className={styles.fontBodyTitle}>Body</h4>
            <p style={{ fontSize: `${bodySize}px`, color: bodyColor || '#333', fontFamily: bodyFont || 'Roboto', margin: '0' }}>
              ABCD abcd
            </p>
          </div>
          <div className={styles.bodyFontControlsGroup}>
            <div className={styles.bodyFontSelectWrapper}>
              <select value={bodyFont} onChange={(e) => setBodyFont(e.target.value)} className={styles.bodyFontSelect}>
                <option value="Roboto">Roboto</option>
                <option value="Arial">Arial</option>
                <option value="Helvetica">Helvetica</option>
              </select>
              <div className={styles.bodySelectDropdownIcon}>
                <DropdownIcon size="small" color="black" isOpen={false} />
              </div>
            </div>
            <div className={styles.bodySizeSelectWrapper}>
              <select value={bodySize} onChange={(e) => setBodySize(e.target.value)} className={styles.bodySizeSelect}>
                <option value="10">10</option>
                <option value="12">12</option>
                <option value="14">14</option>
                <option value="16">16</option>
              </select>
              <div className={styles.bodySelectDropdownIcon}>
                <DropdownIcon size="small" color="black" isOpen={false} />
              </div>
            </div>
          </div>
        </div>
        <div className={styles.bodyColorSection}>
          <label className={styles.bodyColorLabel}>Body Colour</label>
          <div className={styles.bodyColorInputWrapper}>
            <input
              type="text"
              value={bodyColor}
              onChange={(e) => setBodyColor(e.target.value)}
              className={styles.bodyColorInput}
              placeholder="#CCCCCC"
            />
            <div
              className={styles.bodyColorSquare}
              style={{ backgroundColor: bodyColor || '#CCCCCC' }}
              onClick={() => onColorSquareClick('body')}
            />
            {showBodyColorPicker && (
              <div ref={bodyColorPickerRef} style={{ position: 'absolute', top: '100%', left: '0', zIndex: 1000, marginTop: '8px' }}>
                <Sketch color={bodyColor || '#CCCCCC'} onChange={(color) => setBodyColor(color.hex)} />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default FontsSection;
