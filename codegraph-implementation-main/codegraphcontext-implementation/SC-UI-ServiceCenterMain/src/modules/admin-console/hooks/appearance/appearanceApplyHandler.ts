import React from 'react';
import { uploadAndSetTenantLogo } from '../../utils/uploadLogo';
import { generateShades } from '../../utils/generateShades';
import {
  buildAppearanceConfiguration,
  generateThemeName,
  DEFAULT_HEADING_FONT,
  DEFAULT_BODY_FONT,
  DEFAULT_CORNER_RADIUS,
  DEFAULT_HEADING_SIZE,
  DEFAULT_BODY_SIZE,
} from '../../utils/appearance/appearanceUtils';
import { areAllColorsSelected } from './appearanceHandlers';

export interface ApplyContext {
  uploadedLogoFile: File | null;
  airlinecode: string;
  selectedTheme: string;
  themes: any[];
  primaryColor: string;
  secondaryColor: string;
  tertiaryColor: string;
  cornerRadius: string;
  headingFont: string;
  headingSize: string;
  bodyFont: string;
  bodySize: string;
  headingColor: string;
  bodyColor: string;
  initialPrimaryColor: string;
  initialSecondaryColor: string;
  initialTertiaryColor: string;
  updateAppearance: (opts: any) => Promise<any>;
  setActiveAppearance: (opts: any) => Promise<any>;
  createAppearance: (opts: any) => Promise<any>;
  setUploadedLogoFile: (v: File | null) => void;
  setThemes: React.Dispatch<React.SetStateAction<any[]>>;
  setSelectedTheme: (v: string) => void;
  setPrimaryColor: (v: string) => void;
  setSecondaryColor: (v: string) => void;
  setTertiaryColor: (v: string) => void;
  setShowApplyConfirmPopup: (v: boolean) => void;
}

async function applyLogoIfNeeded(ctx: ApplyContext): Promise<void> {
  if (!ctx.uploadedLogoFile) return;
  try {
    const success = await uploadAndSetTenantLogo(ctx.uploadedLogoFile, ctx.airlinecode);
    if (!success) {
      console.error('Failed to upload logo to Strapi');
    } else {
      ctx.setUploadedLogoFile(null);
    }
  } catch (error) {
    console.error('Error uploading logo:', error);
  }
}

async function applyExistingTheme(ctx: ApplyContext): Promise<void> {
  const selectedThemeObj = ctx.themes.find((t) => t.id === ctx.selectedTheme);
  const configuration = buildAppearanceConfiguration(
    ctx.primaryColor, ctx.secondaryColor, ctx.tertiaryColor,
    ctx.cornerRadius, ctx.headingFont, ctx.headingSize,
    ctx.bodyFont, ctx.bodySize, ctx.headingColor, ctx.bodyColor,
  );
  const hasChanges = selectedThemeObj && (
    ctx.primaryColor !== (selectedThemeObj.colors['primary colour 1'] || '') ||
    ctx.secondaryColor !== (selectedThemeObj.colors.secondary || '') ||
    ctx.tertiaryColor !== (selectedThemeObj.colors.tertiary || '') ||
    ctx.headingColor !== (selectedThemeObj.configuration?.headingColor || '') ||
    ctx.bodyColor !== (selectedThemeObj.configuration?.bodyColor || '') ||
    ctx.cornerRadius !== (selectedThemeObj.configuration?.cornerRadius?.toString() || DEFAULT_CORNER_RADIUS) ||
    ctx.headingFont !== (selectedThemeObj.configuration?.headingFont || DEFAULT_HEADING_FONT) ||
    ctx.headingSize !== (selectedThemeObj.configuration?.headingSize?.toString() || DEFAULT_HEADING_SIZE) ||
    ctx.bodyFont !== (selectedThemeObj.configuration?.bodyFont || DEFAULT_BODY_FONT) ||
    ctx.bodySize !== (selectedThemeObj.configuration?.bodySize?.toString() || DEFAULT_BODY_SIZE)
  );
  const markActive = () =>
    ctx.setThemes((prev) => prev.map((t) => ({ ...t, isActive: t.id === ctx.selectedTheme })));
  if (hasChanges) {
    try {
      await ctx.updateAppearance({
        variables: { updateAppearanceId: parseInt(ctx.selectedTheme), input: { configuration } },
      });
      await ctx.setActiveAppearance({ variables: { setActiveAppearanceId: parseInt(ctx.selectedTheme) } });
      markActive();
    } catch (error) {
      console.error('Error updating or setting active appearance:', error);
    }
  } else {
    try {
      await ctx.setActiveAppearance({ variables: { setActiveAppearanceId: parseInt(ctx.selectedTheme) } });
      markActive();
    } catch (error) {
      console.error('Error setting active appearance:', error);
    }
  }
}

async function createAndApplyNewTheme(ctx: ApplyContext): Promise<void> {
  try {
    const configuration = buildAppearanceConfiguration(
      ctx.primaryColor, ctx.secondaryColor, ctx.tertiaryColor,
      ctx.cornerRadius, ctx.headingFont, ctx.headingSize,
      ctx.bodyFont, ctx.bodySize, ctx.headingColor, ctx.bodyColor,
    );
    const newThemeName = generateThemeName(new Set(ctx.themes.map((t) => t.name)));
    const response = await ctx.createAppearance({
      variables: { input: { airlinecode: ctx.airlinecode, themeName: newThemeName, configuration, isActive: true } },
    });
    if (!response.data?.createAppearance?.data) return;
    const newThemeId = response.data.createAppearance.data.id?.toString();
    const newTheme = {
      id: newThemeId, name: newThemeName, configuration, isFromApi: true, isActive: true,
      colors: {
        'primary colour 1': ctx.primaryColor,
        secondary: ctx.secondaryColor,
        tertiary: ctx.tertiaryColor,
        'primary colour 2': ctx.primaryColor ? generateShades(ctx.primaryColor, [0.4])[0] : undefined,
        'primary colour 3': ctx.primaryColor ? generateShades(ctx.primaryColor, [0.1])[0] : undefined,
        middleRight: ctx.primaryColor,
      },
    };
    ctx.setThemes((prev) => [newTheme, ...prev.map((t) => ({ ...t, isActive: false }))]);
    ctx.setSelectedTheme(newThemeId);
    if (newThemeId) {
      try {
        await ctx.setActiveAppearance({ variables: { setActiveAppearanceId: parseInt(newThemeId) } });
      } catch (error) {
        console.error('Error setting new theme as active:', error);
      }
    }
    ctx.setPrimaryColor('');
    ctx.setSecondaryColor('');
    ctx.setTertiaryColor('');
  } catch (error) {
    console.error('Error creating appearance:', error);
  }
}

export async function handleActualApply(ctx: ApplyContext): Promise<void> {
  await applyLogoIfNeeded(ctx);

  if (ctx.selectedTheme) {
    await applyExistingTheme(ctx);
  } else if (
    areAllColorsSelected(
      ctx.primaryColor, ctx.secondaryColor, ctx.tertiaryColor,
      ctx.initialPrimaryColor, ctx.initialSecondaryColor, ctx.initialTertiaryColor,
    )
  ) {
    await createAndApplyNewTheme(ctx);
  }

  ctx.setShowApplyConfirmPopup(false);
  setTimeout(() => window.location.reload(), 500);
}
