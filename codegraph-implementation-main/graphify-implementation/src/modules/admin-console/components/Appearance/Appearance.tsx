"use client";

import React from 'react';
import { FaPalette } from 'react-icons/fa';
import { MdKeyboardArrowDown } from 'react-icons/md';
import { DropdownIcon, Icon, Button, Toaster } from '@nevioservicecenter/design-system';
import { Sketch } from '@uiw/react-color';
import Preview from './Preview';
import FontsSection from './FontsSection';
import * as styles from './Appearance.css';
import { useAppearanceData } from '../../hooks/appearance/useAppearanceData';

interface AppearanceProps {
  airlinecode: string;
}

const Appearance: React.FC<AppearanceProps> = ({ airlinecode }) => {
  const {
    themes, setThemes,
    selectedTheme, setSelectedTheme,
    previewTheme,
    showPrimaryPicker, showSecondaryPicker, showTertiaryPicker,
    showHeadingColorPicker, showBodyColorPicker,
    primaryColor, setPrimaryColor,
    secondaryColor, setSecondaryColor,
    tertiaryColor, setTertiaryColor,
    headingColor, setHeadingColor,
    bodyColor, setBodyColor,
    cornerRadius, setCornerRadius,
    showFonts, setShowFonts,
    headingFont, setHeadingFont,
    headingSize, setHeadingSize,
    bodyFont, setBodyFont,
    bodySize, setBodySize,
    uploadedLogo,
    isCustomizing,
    showDeletePopup, setShowDeletePopup,
    themeToDelete, setThemeToDelete,
    showApplyConfirmPopup, setShowApplyConfirmPopup,
    showLogoValidationToaster,
    logoValidationMessage,
    handleLogoValidationToasterClose,
    primaryColorPickerRef, secondaryColorPickerRef, tertiaryColorPickerRef,
    headingColorPickerRef, bodyColorPickerRef,
    createLoading, setActiveLoading,
    handleColorSquareClick,
    handleLogoUpload,
    areAllColorsSelected,
    handleResetCustomization,
    handleConfirmDelete,
    handleActualApply,
    loadThemeConfiguration,
  } = useAppearanceData(airlinecode);

  const hasAnyPickerOpen = showHeadingColorPicker || showBodyColorPicker || showPrimaryPicker || showSecondaryPicker || showTertiaryPicker;

  return (
    <div className={styles.container}>
      <Toaster
        variant="error"
        content={logoValidationMessage || ''}
        position="top-right"
        timer={5000}
        showToaster={showLogoValidationToaster}
        onClose={handleLogoValidationToasterClose}
      />
      <div className={styles.leftContainer}>
        <h1 className={styles.mainHeading}>Appearance</h1>

        <div className={styles.sectionsWrapper}>
          {/* Logo */}
          <div className={styles.sectionFirst}>
            <div className={styles.logoContentWrapper}>
              <div className={styles.logoHeaderWrapper}>
                <h3 className={styles.sectionHeading}>Logo</h3>
                <p className={styles.logoDescription}>Upload your organization logo</p>
              </div>
              <div className={styles.textAndButtonWrapper}>
                <div className={styles.uploadContainer}>
                  <label className={styles.uploadLabel}>
                    <input type="file" accept=".svg,.png,.jpg,.jpeg" className={styles.hidden} onChange={handleLogoUpload} />
                    Upload
                  </label>
                </div>
              </div>
            </div>
          </div>

          {/* Theme */}
          <div className={styles.sectionThemeExpanded}>
            <h3 className={styles.sectionHeading}>Theme</h3>
            <div className={styles.themeContainer}>
              <div className={styles.themeScrollContainer}>
                <div className={styles.themeGrid}>
                  {themes.map((theme) => (
                    <div key={theme.id} style={{ position: 'relative' }}>
                      <div
                        className={styles.themeCloseButton}
                        onClick={(e) => {
                          e.stopPropagation();
                          setThemeToDelete(theme);
                          setShowDeletePopup(true);
                        }}
                      >
                        <svg width="10" height="10" viewBox="0 0 10 10" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M8 2L2 8M2 2l6 6" stroke="#1A1A1A" strokeWidth="1" strokeLinecap="round" />
                        </svg>
                      </div>
                      <div
                        className={`${styles.themeOption} ${selectedTheme === theme.id ? styles.themeOptionSelected : ''}`}
                        onClick={() => {
                          setSelectedTheme(theme.id);
                          loadThemeConfiguration(themes.find(t => t.id === theme.id));
                          setPrimaryColor('');
                          setSecondaryColor('');
                          setTertiaryColor('');
                        }}
                      >
                        <div className={styles.colorPreview}>
                          <div className={styles.colorSectionTop} style={{ backgroundColor: theme.colors['primary colour 1'] }}>
                            <div className={styles.colorText}>Aa</div>
                          </div>
                          <div className={styles.colorSectionSecond}>
                            <div className={styles.colorSectionSecondLeft} style={{ backgroundColor: theme.colors['primary colour 2'] }} />
                            <div className={styles.colorSectionSecondRight} style={{ backgroundColor: theme.colors['primary colour 3'] }} />
                          </div>
                          <div className={styles.colorSectionThird} style={{ backgroundColor: theme.colors.tertiary, position: 'relative' }}>
                            {selectedTheme === theme.id && (
                              <div className={styles.selectedThemeIndicator} style={{
                                position: 'absolute', top: '70%', left: '30%', transform: 'translate(-50%, -50%)',
                                backgroundColor: theme.colors['primary colour 1'] || '#3b82f6'
                              }}>
                                <Icon variant="checksmall" size="medium" color="#ffffff" />
                              </div>
                            )}
                          </div>
                          <div className={styles.colorSectionBottom} style={{ backgroundColor: theme.colors.secondary }} />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div
                className={styles.customizeButton}
                style={{ marginLeft: 8 }}
                onClick={() => {
                  setPrimaryColor(''); setSecondaryColor(''); setTertiaryColor('');
                  setHeadingColor(''); setBodyColor('');
                  setHeadingFont('Roboto'); setBodyFont('Roboto');
                  setHeadingSize('14'); setBodySize('12');
                  setCornerRadius('4');
                  setSelectedTheme('');
                }}
              >
                <FaPalette size={16} color="#6B7280" />
                <span className={styles.customizeText}>Customize</span>
              </div>
            </div>

            {/* Color inputs */}
            <div className={styles.customColorContainer}>
              {[
                { label: 'Primary Colour', color: primaryColor, setColor: setPrimaryColor, type: 'primary', ref: primaryColorPickerRef, show: showPrimaryPicker },
                { label: 'Secondary Colour', color: secondaryColor, setColor: setSecondaryColor, type: 'secondary', ref: secondaryColorPickerRef, show: showSecondaryPicker },
                { label: 'Tertiary Colour', color: tertiaryColor, setColor: setTertiaryColor, type: 'tertiary', ref: tertiaryColorPickerRef, show: showTertiaryPicker },
              ].map(({ label, color, setColor, type, ref, show }) => (
                <div key={type} className={styles.colorInputGroup}>
                  <span className={styles.colorInputLabel}>{label}</span>
                  <div ref={ref} className={styles.colorInputWrapper} style={{ position: 'relative' }}>
                    <div className={styles.colorSquare} style={{ backgroundColor: color || '#CCCCCC' }} onClick={() => handleColorSquareClick(type)} />
                    <input type="text" value={color} onChange={(e) => setColor(e.target.value)} className={styles.colorInput} placeholder="#CCCCCC" />
                    {show && (
                      <div style={{ position: 'absolute', top: '100%', left: '0', zIndex: 1000, marginTop: '8px' }}>
                        <Sketch color={color || '#CCCCCC'} onChange={(c) => setColor(c.hex)} />
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Corner radius */}
          <div className={styles.sectionSmall}>
            <div className={styles.formGroup}>
              <span className={styles.label}>Corner radius</span>
              <div className={styles.cornerRadiusWrapper}>
                <select className={`${styles.select} ${styles.cornerRadiusSelect}`} value={cornerRadius} onChange={(e) => setCornerRadius(e.target.value)}>
                  <option value="0">0</option>
                  <option value="4">4</option>
                  <option value="8">8</option>
                  <option value="12">12</option>
                  <option value="16">16</option>
                </select>
                <div className={styles.dropdownIconPosition}>
                  <DropdownIcon size="small" color="black" isOpen={false} />
                </div>
              </div>
            </div>
          </div>

          {/* Fonts */}
          <div
            className={showFonts ? styles.sectionFontsExpanded : styles.sectionSmall}
            style={showFonts && hasAnyPickerOpen ? { paddingBottom: 340 } : undefined}
          >
            <div className={`${styles.formGroup} ${styles.fontsFormGroup}`} onClick={() => setShowFonts(!showFonts)}>
              <span className={styles.label}>Fonts</span>
              <MdKeyboardArrowDown size={20} color="#1A1A1A" className={showFonts ? styles.arrowRotationOpen : styles.arrowRotation} />
            </div>
            {showFonts && (
              <FontsSection
                headingFont={headingFont} setHeadingFont={setHeadingFont}
                headingSize={headingSize} setHeadingSize={setHeadingSize}
                headingColor={headingColor} setHeadingColor={setHeadingColor}
                showHeadingColorPicker={showHeadingColorPicker} headingColorPickerRef={headingColorPickerRef}
                bodyFont={bodyFont} setBodyFont={setBodyFont}
                bodySize={bodySize} setBodySize={setBodySize}
                bodyColor={bodyColor} setBodyColor={setBodyColor}
                showBodyColorPicker={showBodyColorPicker} bodyColorPickerRef={bodyColorPickerRef}
                onColorSquareClick={handleColorSquareClick}
              />
            )}
          </div>
        </div>

        {/* Delete Confirmation Popup */}
        {showDeletePopup && (
          <div className={styles.confirmOverlay}>
            <div className={styles.confirmModal}>
              <h3 className={styles.confirmTitle}>Are you sure?</h3>
              <p className={styles.confirmText}>This action will permanently delete the theme "{themeToDelete?.name}".</p>
              <div className={styles.confirmActions}>
                <Button variant="primary" onClick={handleConfirmDelete}>OK</Button>
                <Button variant="secondary" onClick={() => { setShowDeletePopup(false); setThemeToDelete(null); }}>Cancel</Button>
              </div>
            </div>
          </div>
        )}

        {/* Apply Confirmation Popup */}
        {showApplyConfirmPopup && (
          <div className={styles.confirmOverlay}>
            <div className={styles.confirmModalWide}>
              <h3 className={styles.confirmTitle}>Are you sure you want to update the appearance?</h3>
              <p className={styles.confirmText}>Changes will reflect in all systems.</p>
              <div className={styles.confirmActions}>
                <Button variant="primary" onClick={handleActualApply}>Apply and Refresh</Button>
                <Button variant="secondary" onClick={() => setShowApplyConfirmPopup(false)}>Cancel</Button>
              </div>
            </div>
          </div>
        )}
      </div>

      <Preview
        previewTheme={previewTheme}
        cornerRadius={cornerRadius}
        headingFont={headingFont}
        bodyFont={bodyFont}
        uploadedLogo={uploadedLogo}
        onCancel={handleResetCustomization}
        onApply={() => setShowApplyConfirmPopup(true)}
        isCustomizing={isCustomizing}
        areAllColorsSelected={areAllColorsSelected}
        selectedTheme={selectedTheme}
        themes={themes}
        createLoading={createLoading}
        setActiveLoading={setActiveLoading}
      />
    </div>
  );
};

export default Appearance;
