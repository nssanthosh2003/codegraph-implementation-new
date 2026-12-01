export async function getBrandLogo(slug: string): Promise<string | null> {
    try {
        const response = await fetch(`/api/cms/brand-logo/${slug}`, {
            cache: 'default'
        });

        if (!response.ok) {
            throw new Error(`Failed to fetch logo: ${response.statusText}`);
        }

        const data = await response.json();
        return data.logoUrl;
    } catch (error) {
        console.error('Error in getBrandLogo:', error);
        return null;
    }
}