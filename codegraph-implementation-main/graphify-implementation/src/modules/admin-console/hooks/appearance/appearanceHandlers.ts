import React from 'react';
import {
  DEFAULT_HEADING_FONT,
  DEFAULT_BODY_FONT,
  DEFAULT_CORNER_RADIUS,
  DEFAULT_HEADING_SIZE,
  DEFAULT_BODY_SIZE,
} from '../../utils/appearance/appearanceUtils';

const LOGO_FILENAME_RE = /^[A-Za-z0-9][A-Za-z0-9_-]{0,100}\.(png|jpe?g|svg)$/i;

// ─── Shared setter interface ──────────────────────────────────────────────────

export interface ThemeConfigSetters {
  setCornerRadius: (v: string) => void;
  setHeadingFont: (v: string) => void;
  setHeadingSize: (v: string) => void;
  setBodyFont: (v: string) => void;
  setBodySize: (v: string) => void;
  setHeadingColor: (v: string) => void;
  setBodyColor: (v: string) => void;
}

// ─── loadThemeConfiguration ───────────────────────────────────────────────────

export function loadThemeConfiguration(theme: any, setters: ThemeConfigSetters): void {
  if (theme && theme.configuration) {
    const config = theme.configuration;
    setters.setCornerRadius(config.cornerRadius?.toString() || DEFAULT_CORNER_RADIUS);
    setters.setHeadingFont(config.headingFont || DEFAULT_HEADING_FONT);
    setters.setHeadingSize(config.headingSize?.toString() || DEFAULT_HEADING_SIZE);
    setters.setBodyFont(config.bodyFont || DEFAULT_BODY_FONT);
    setters.setBodySize(config.bodySize?.toString() || DEFAULT_BODY_SIZE);
    setters.setHeadingColor(config.headingColor || '');
    setters.setBodyColor(config.bodyColor || '');
  }
}

// ─── handleColorSquareClick ───────────────────────────────────────────────────

export interface ColorPickerContext {
  showPrimaryPicker: boolean;
  showSecondaryPicker: boolean;
  showTertiaryPicker: boolean;
  showHeadingColorPicker: boolean;
  showBodyColorPicker: boolean;
  setShowPrimaryPicker: (v: boolean) => void;
  setShowSecondaryPicker: (v: boolean) => void;
  setShowTertiaryPicker: (v: boolean) => void;
  setShowHeadingColorPicker: (v: boolean) => void;
  setShowBodyColorPicker: (v: boolean) => void;
}

export function handleColorSquareClick(colorType: string, ctx: ColorPickerContext): void {
  if (colorType === 'primary') {
    ctx.setShowPrimaryPicker(!ctx.showPrimaryPicker);
    ctx.setShowSecondaryPicker(false);
    ctx.setShowTertiaryPicker(false);
    ctx.setShowHeadingColorPicker(false);
    ctx.setShowBodyColorPicker(false);
  } else if (colorType === 'secondary') {
    ctx.setShowSecondaryPicker(!ctx.showSecondaryPicker);
    ctx.setShowPrimaryPicker(false);
    ctx.setShowTertiaryPicker(false);
    ctx.setShowHeadingColorPicker(false);
    ctx.setShowBodyColorPicker(false);
  } else if (colorType === 'tertiary') {
    ctx.setShowTertiaryPicker(!ctx.showTertiaryPicker);
    ctx.setShowPrimaryPicker(false);
    ctx.setShowSecondaryPicker(false);
    ctx.setShowHeadingColorPicker(false);
    ctx.setShowBodyColorPicker(false);
  } else if (colorType === 'heading') {
    ctx.setShowHeadingColorPicker(!ctx.showHeadingColorPicker);
    ctx.setShowPrimaryPicker(false);
    ctx.setShowSecondaryPicker(false);
    ctx.setShowTertiaryPicker(false);
    ctx.setShowBodyColorPicker(false);
  } else if (colorType === 'body') {
    ctx.setShowBodyColorPicker(!ctx.showBodyColorPicker);
    ctx.setShowPrimaryPicker(false);
    ctx.setShowSecondaryPicker(false);
    ctx.setShowTertiaryPicker(false);
    ctx.setShowHeadingColorPicker(false);
  }
}

// ─── handleLogoUpload ─────────────────────────────────────────────────────────

export function handleLogoUpload(
  event: React.ChangeEvent<HTMLInputElement>,
  setUploadedLogoFile: (f: File | null) => void,
  setUploadedLogo: (url: string | null) => void,
  setValidationError?: (message: string) => void,
): void {
  const file = event.target.files?.[0];
  if (file) {
    if (!LOGO_FILENAME_RE.test(file.name)) {
      if (setValidationError) {
        setValidationError('Invalid file type. Please upload SVG, PNG, JPG, or JPEG only.');
      }
      event.target.value = '';
      setUploadedLogoFile(null);
      setUploadedLogo(null);
      return;
    }
    setUploadedLogoFile(file);
    const reader = new FileReader();
    reader.onload = (e) => {
      const result = (e.target as FileReader).result;
      if (typeof result === 'string') setUploadedLogo(result);
    };
    reader.readAsDataURL(file);
  }
}

// ─── areAllColorsSelected ─────────────────────────────────────────────────────

export function areAllColorsSelected(
  primaryColor: string,
  secondaryColor: string,
  tertiaryColor: string,
  initialPrimaryColor: string,
  initialSecondaryColor: string,
  initialTertiaryColor: string,
): boolean {
  return (
    primaryColor !== initialPrimaryColor ||
    secondaryColor !== initialSecondaryColor ||
    tertiaryColor !== initialTertiaryColor
  );
}

// ─── handleResetCustomization ─────────────────────────────────────────────────

export interface ResetCustomizationContext {
  themes: any[];
  setters: ThemeConfigSetters;
  setPrimaryColor: (v: string) => void;
  setSecondaryColor: (v: string) => void;
  setTertiaryColor: (v: string) => void;
  setUploadedLogo: (v: string | null) => void;
  setUploadedLogoFile: (v: File | null) => void;
  setSelectedTheme: (v: string) => void;
}

export function handleResetCustomization(ctx: ResetCustomizationContext): void {
  ctx.setPrimaryColor('');
  ctx.setSecondaryColor('');
  ctx.setTertiaryColor('');
  ctx.setters.setHeadingColor('');
  ctx.setters.setBodyColor('');
  ctx.setters.setHeadingFont(DEFAULT_HEADING_FONT);
  ctx.setters.setBodyFont(DEFAULT_BODY_FONT);
  ctx.setters.setHeadingSize(DEFAULT_HEADING_SIZE);
  ctx.setters.setBodySize(DEFAULT_BODY_SIZE);
  ctx.setters.setCornerRadius(DEFAULT_CORNER_RADIUS);
  ctx.setUploadedLogo(null);
  ctx.setUploadedLogoFile(null);
  const activeTheme = ctx.themes.find((theme) => theme.isActive);
  ctx.setSelectedTheme(activeTheme?.id || (ctx.themes.length > 0 ? ctx.themes[0].id : ''));
}

// ─── handleConfirmDelete ──────────────────────────────────────────────────────

export interface ConfirmDeleteContext {
  themeToDelete: any;
  deleteAppearance: (opts: any) => Promise<any>;
  themes: any[];
  selectedTheme: string;
  setThemes: (themes: any[]) => void;
  setSelectedTheme: (v: string) => void;
  setShowDeletePopup: (v: boolean) => void;
  setThemeToDelete: (v: any) => void;
}

export async function handleConfirmDelete(ctx: ConfirmDeleteContext): Promise<void> {
  try {
    await ctx.deleteAppearance({
      variables: { deleteAppearanceId: parseInt(ctx.themeToDelete.id) },
    });
    ctx.setThemes(ctx.themes.filter((t) => t.id !== ctx.themeToDelete.id));
    if (ctx.selectedTheme === ctx.themeToDelete.id) ctx.setSelectedTheme('');
    ctx.setShowDeletePopup(false);
    ctx.setThemeToDelete(null);
  } catch (error) {
    console.error('Error deleting appearance:', error);
    ctx.setShowDeletePopup(false);
    ctx.setThemeToDelete(null);
  }
}

// ApplyContext and handleActualApply have been extracted to ./appearanceApplyHandler.ts
