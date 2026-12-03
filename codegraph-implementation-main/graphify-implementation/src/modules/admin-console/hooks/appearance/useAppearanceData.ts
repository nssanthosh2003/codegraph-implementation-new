'use client';

import React, { useState, useRef, useEffect } from 'react';
import { generateShades } from '../../utils/generateShades';
import {
  useAllAppearances,
  useCreateAppearance,
  useSetActiveAppearance,
  useUpdateAppearance,
  useDeleteAppearance,
} from '@/shared/services/appconfig/Appearance/useAppearance';
import {
  mapApiThemesToState,
  DEFAULT_HEADING_FONT,
  DEFAULT_BODY_FONT,
  DEFAULT_CORNER_RADIUS,
  DEFAULT_HEADING_SIZE,
  DEFAULT_BODY_SIZE,
} from '../../utils/appearance/appearanceUtils';
import {
  loadThemeConfiguration as loadThemeConfigFn,
  handleColorSquareClick as handleColorSquareClickFn,
  handleLogoUpload as handleLogoUploadFn,
  areAllColorsSelected as areAllColorsSelectedFn,
  handleResetCustomization as handleResetCustomizationFn,
  handleConfirmDelete as handleConfirmDeleteFn,
} from './appearanceHandlers';
import { handleActualApply as handleActualApplyFn } from './appearanceApplyHandler';

export function useAppearanceData(airlinecode: string) {
  const { data, error, loading } = useAllAppearances(airlinecode);
  const [createAppearance, { loading: createLoading }] = useCreateAppearance();
  const [setActiveAppearance, { loading: setActiveLoading }] = useSetActiveAppearance();
  const [updateAppearance] = useUpdateAppearance();
  const [deleteAppearance] = useDeleteAppearance();

  const [selectedTheme, setSelectedTheme] = useState('');
  const isCustomizing = true;
  const [primaryColor, setPrimaryColor] = useState('');
  const [secondaryColor, setSecondaryColor] = useState('');
  const [tertiaryColor, setTertiaryColor] = useState('');
  const [initialPrimaryColor] = useState('');
  const [initialSecondaryColor] = useState('');
  const [initialTertiaryColor] = useState('');
  const [cornerRadius, setCornerRadius] = useState(DEFAULT_CORNER_RADIUS);
  const [workspaceTab, setWorkspaceTab] = useState(true);
  const [tools, setTools] = useState(true);
  const [flightStatus, setFlightStatus] = useState(true);
  const [aiMode, setAiMode] = useState(true);
  const [showPrimaryPicker, setShowPrimaryPicker] = useState(false);
  const [showSecondaryPicker, setShowSecondaryPicker] = useState(false);
  const [showTertiaryPicker, setShowTertiaryPicker] = useState(false);
  const [showHeadingColorPicker, setShowHeadingColorPicker] = useState(false);
  const [showBodyColorPicker, setShowBodyColorPicker] = useState(false);
  const [showFonts, setShowFonts] = useState(false);
  const [headingFont, setHeadingFont] = useState(DEFAULT_HEADING_FONT);
  const [headingSize, setHeadingSize] = useState(DEFAULT_HEADING_SIZE);
  const [bodyFont, setBodyFont] = useState(DEFAULT_BODY_FONT);
  const [bodySize, setBodySize] = useState(DEFAULT_BODY_SIZE);
  const [headingColor, setHeadingColor] = useState('');
  const [bodyColor, setBodyColor] = useState('');
  const [uploadedLogo, setUploadedLogo] = useState<string | null>(null);
  const [uploadedLogoFile, setUploadedLogoFile] = useState<File | null>(null);
  const [themes, setThemes] = useState<any[]>([]);
  const [showDeletePopup, setShowDeletePopup] = useState(false);
  const [themeToDelete, setThemeToDelete] = useState<any>(null);
  const [showApplyConfirmPopup, setShowApplyConfirmPopup] = useState(false);
  const [showLogoValidationToaster, setShowLogoValidationToaster] = useState(false);
  const [logoValidationMessage, setLogoValidationMessage] = useState('');

  const headingColorPickerRef = useRef<HTMLDivElement>(null);
  const bodyColorPickerRef = useRef<HTMLDivElement>(null);
  const primaryColorPickerRef = useRef<HTMLDivElement>(null);
  const secondaryColorPickerRef = useRef<HTMLDivElement>(null);
  const tertiaryColorPickerRef = useRef<HTMLDivElement>(null);

  // Shared setters object passed to handler functions
  const themeConfigSetters = {
    setCornerRadius, setHeadingFont, setHeadingSize,
    setBodyFont, setBodySize, setHeadingColor, setBodyColor,
  };

  // Effect to populate themes from API data
  useEffect(() => {
    if (data?.getAllAppearances?.data && Array.isArray(data.getAllAppearances.data)) {
      const apiThemes = mapApiThemesToState(data.getAllAppearances.data);
      setThemes(apiThemes);
      if (!selectedTheme) {
        const activeTheme = data.getAllAppearances.data.find((a: any) => a.isActive);
        if (activeTheme) {
          setSelectedTheme(activeTheme.id?.toString());
          loadThemeConfigFn(
            { configuration: activeTheme.configuration || {} },
            themeConfigSetters,
          );
        } else if (apiThemes.length > 0) {
          setSelectedTheme(apiThemes[0].id);
          loadThemeConfigFn(apiThemes[0], themeConfigSetters);
        }
      }
    }
  }, [data]);

  // Effect to load theme configuration when selectedTheme changes
  useEffect(() => {
    if (selectedTheme && themes.length > 0) {
      const selectedThemeObj = themes.find((t) => t.id === selectedTheme);
      if (selectedThemeObj && selectedThemeObj.configuration) {
        loadThemeConfigFn(selectedThemeObj, themeConfigSetters);
        setPrimaryColor(selectedThemeObj.colors['primary colour 1'] || '');
        setSecondaryColor(selectedThemeObj.colors.secondary || '');
        setTertiaryColor(selectedThemeObj.colors.tertiary || '');
      }
    }
  }, [selectedTheme, themes]);

  // Handle click outside to close color pickers
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (headingColorPickerRef.current && !headingColorPickerRef.current.contains(target))
        setShowHeadingColorPicker(false);
      if (bodyColorPickerRef.current && !bodyColorPickerRef.current.contains(target))
        setShowBodyColorPicker(false);
      if (primaryColorPickerRef.current && !primaryColorPickerRef.current.contains(target))
        setShowPrimaryPicker(false);
      if (secondaryColorPickerRef.current && !secondaryColorPickerRef.current.contains(target))
        setShowSecondaryPicker(false);
      if (tertiaryColorPickerRef.current && !tertiaryColorPickerRef.current.contains(target))
        setShowTertiaryPicker(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Derived values
  const currentTheme = themes.find((theme) => theme.id === selectedTheme);
  const customTheme = {
    colors: {
      'primary colour 1': primaryColor || '#ffffff',
      secondary: secondaryColor || '#ffffff',
      tertiary: tertiaryColor || '#ffffff',
      'primary colour 2': primaryColor ? generateShades(primaryColor, [0.4])[0] : generateShades('#ffffff', [0.4])[0],
      'primary colour 3': primaryColor ? generateShades(primaryColor, [0.1])[0] : generateShades('#ffffff', [0.1])[0],
    },
  };
  const previewTheme =
    isCustomizing && (primaryColor || secondaryColor || tertiaryColor) ? customTheme : currentTheme;

  // ─── Handler wrappers ───────────────────────────────────────────────────────

  const loadThemeConfiguration = (theme: any) => loadThemeConfigFn(theme, themeConfigSetters);

  const handleColorSquareClick = (colorType: string) =>
    handleColorSquareClickFn(colorType, {
      showPrimaryPicker, showSecondaryPicker, showTertiaryPicker,
      showHeadingColorPicker, showBodyColorPicker,
      setShowPrimaryPicker, setShowSecondaryPicker, setShowTertiaryPicker,
      setShowHeadingColorPicker, setShowBodyColorPicker,
    });

  const handleLogoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const LOGO_FILENAME_RE = /^[A-Za-z0-9][A-Za-z0-9_-]{0,100}\.(png|jpe?g|svg)$/i;
      if (!LOGO_FILENAME_RE.test(file.name)) {
        setLogoValidationMessage('Invalid file type. Please upload SVG, PNG, JPG, or JPEG only.');
        setShowLogoValidationToaster(true);
        event.target.value = '';
        setUploadedLogoFile(null);
        setUploadedLogo(null);
        return;
      }
    }

    setShowLogoValidationToaster(false);
    setLogoValidationMessage('');
    handleLogoUploadFn(event, setUploadedLogoFile, setUploadedLogo);
  };

  const handleLogoValidationToasterClose = () => {
    setShowLogoValidationToaster(false);
    setLogoValidationMessage('');
  };

  const areAllColorsSelected = () =>
    areAllColorsSelectedFn(
      primaryColor, secondaryColor, tertiaryColor,
      initialPrimaryColor, initialSecondaryColor, initialTertiaryColor,
    );

  const handleResetCustomization = () =>
    handleResetCustomizationFn({
      themes, setters: themeConfigSetters,
      setPrimaryColor, setSecondaryColor, setTertiaryColor,
      setUploadedLogo, setUploadedLogoFile, setSelectedTheme,
    });

  const handleConfirmDelete = () =>
    handleConfirmDeleteFn({
      themeToDelete, deleteAppearance, themes, selectedTheme,
      setThemes, setSelectedTheme, setShowDeletePopup, setThemeToDelete,
    });

  const handleActualApply = () =>
    handleActualApplyFn({
      uploadedLogoFile, airlinecode, selectedTheme, themes,
      primaryColor, secondaryColor, tertiaryColor,
      cornerRadius, headingFont, headingSize, bodyFont, bodySize,
      headingColor, bodyColor,
      initialPrimaryColor, initialSecondaryColor, initialTertiaryColor,
      updateAppearance, setActiveAppearance, createAppearance,
      setUploadedLogoFile, setThemes, setSelectedTheme,
      setPrimaryColor, setSecondaryColor, setTertiaryColor,
      setShowApplyConfirmPopup,
    });

  return {
    loading, error, createLoading, setActiveLoading,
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
    uploadedLogo, uploadedLogoFile,
    isCustomizing,
    showDeletePopup, setShowDeletePopup,
    themeToDelete, setThemeToDelete,
    showApplyConfirmPopup, setShowApplyConfirmPopup,
    showLogoValidationToaster,
    logoValidationMessage,
    handleLogoValidationToasterClose,
    workspaceTab, setWorkspaceTab,
    tools, setTools,
    flightStatus, setFlightStatus,
    aiMode, setAiMode,
    headingColorPickerRef, bodyColorPickerRef,
    primaryColorPickerRef, secondaryColorPickerRef, tertiaryColorPickerRef,
    handleColorSquareClick,
    handleLogoUpload,
    areAllColorsSelected,
    handleResetCustomization,
    handleConfirmDelete,
    handleActualApply,
    loadThemeConfiguration,
  };
}
