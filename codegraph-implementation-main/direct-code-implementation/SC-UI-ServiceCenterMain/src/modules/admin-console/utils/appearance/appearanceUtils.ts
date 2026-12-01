import { generateShades } from '../generateShades';

export const DEFAULT_HEADING_FONT = 'Roboto';
export const DEFAULT_BODY_FONT = 'Roboto';
export const DEFAULT_CORNER_RADIUS = '4';
export const DEFAULT_HEADING_SIZE = '14';
export const DEFAULT_BODY_SIZE = '12';

export interface AppearanceColors {
  primaryColor: string;
  secondaryColor: string;
  tertiaryColor: string;
  headingColor: string;
  bodyColor: string;
}

export interface AppearanceFonts {
  headingFont: string;
  headingSize: string;
  bodyFont: string;
  bodySize: string;
  cornerRadius: string;
}

export function mapApiThemesToState(apiData: any[]) {
  return apiData.map((appearance, index) => {
    const config = appearance.configuration || {};
    const primarycolor1 = config.primarycolor1 || config.primaryColor1 || '#3b82f6';
    return {
      id: appearance.id?.toString() || `theme-${index}`,
      name: appearance.themeName || `Theme ${index + 1}`,
      configuration: config,
      colors: {
        'primary colour 1': primarycolor1,
        secondary: config.secondarycolor || config.secondaryColor || '#000532',
        tertiary: config.teritarycolor || config.tertiaryColor || config.teritaryColor || '#ffffff',
        'primary colour 2':
          config.primarycolor2 || config.primaryColor2 || generateShades(primarycolor1, [0.4])[0],
        'primary colour 3':
          config.primarycolor3 || config.primaryColor3 || generateShades(primarycolor1, [0.1])[0],
        middleRight: config.middleRight || '#60a5fa',
      },
      isFromApi: true,
      isActive: appearance.isActive || false,
    };
  });
}

export function buildAppearanceConfiguration(
  primaryColor: string,
  secondaryColor: string,
  tertiaryColor: string,
  cornerRadius: string,
  headingFont: string,
  headingSize: string,
  bodyFont: string,
  bodySize: string,
  headingColor: string,
  bodyColor: string,
) {
  return {
    primarycolor1: primaryColor,
    primarycolor2: primaryColor ? generateShades(primaryColor, [0.4])[0] : undefined,
    primarycolor3: primaryColor ? generateShades(primaryColor, [0.1])[0] : undefined,
    secondarycolor: secondaryColor,
    teritarycolor: tertiaryColor,
    cornerRadius,
    headingFont,
    headingSize,
    bodyFont,
    bodySize,
    headingColor,
    bodyColor,
  };
}

export function generateThemeName(existingNames: Set<string>): string {
  const baseName = 'Custom Theme';
  let newThemeName = baseName;
  let nextNumber = 1;
  while (existingNames.has(newThemeName)) {
    nextNumber++;
    newThemeName = `${baseName} ${nextNumber}`;
  }
  return newThemeName;
}
