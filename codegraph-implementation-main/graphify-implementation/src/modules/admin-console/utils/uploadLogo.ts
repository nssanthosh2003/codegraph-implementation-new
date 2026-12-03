/**
 * Upload logo to Strapi and return the file ID
 * @param logoFile - The logo file to upload
 * @param airlineCode - The airline code to associate with the logo
 * @returns Promise<number | null> - The uploaded file ID or null if failed
 */
export async function uploadLogoToStrapi(logoFile: File, airlineCode: string): Promise<number | null> {
  try {
    // Create FormData for API call
    const formData = new FormData();
    formData.append('logoFile', logoFile);
    formData.append('airlineCode', airlineCode);
    
    // Call our server-side API route
    const response = await fetch('/api/upload-logo', {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      return null;
    }

    const result = await response.json();
    return result.fileId;

  } catch (error) {
    return null;
  }
}

/**
 * Update tenant logo in Strapi by replacing existing logo file
 * @param airlineCode - The airline code (slug) to update
 * @param logoFile - The new logo file to upload
 * @returns Promise<boolean> - Success status
 */
export async function updateTenantLogo(airlineCode: string, logoFile: File): Promise<boolean> {
  try {
    // Create FormData for API call
    const formData = new FormData();
    formData.append('logoFile', logoFile);
    formData.append('airlineCode', airlineCode);
    
    // Call our server-side API route
    const response = await fetch('/api/upload-logo', {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      return false;
    }

    const result = await response.json();
    return result;

  } catch (error) {
    return false;
  }
}

/**
 * Complete logo upload process: directly update tenant logo
 * @param logoFile - The logo file to upload
 * @param airlineCode - The airline code to associate with the logo
 * @returns Promise<boolean> - Success status
 */
export async function uploadAndSetTenantLogo(logoFile: File, airlineCode: string): Promise<boolean> {
  try {
    // Directly update the tenant logo (handles both replace and new upload)
    const updateSuccess = await updateTenantLogo(airlineCode, logoFile);
    
    if (!updateSuccess) {
      throw new Error('Failed to update tenant with new logo');
    }

    return true;
  } catch (error) {
    return false;
  }
}