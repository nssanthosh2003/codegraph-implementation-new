import { NextRequest, NextResponse } from 'next/server'

export async function GET(
  request: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
    const STRAPI_URL = process.env.STRAPI_URL; // Server-side only

    if (!STRAPI_URL) {
      throw new Error('STRAPI_URL is not defined');
    }

    const res = await fetch(
      `${STRAPI_URL}/api/tenants?filters[Slug][$eq]=${params.slug}&populate=Logo`,
      { cache: 'no-store' }
    );

    const json = await res.json();
    const tenant = json.data?.[0];

    if (!tenant) {
      return NextResponse.json({ logoUrl: null });
    }

    const logoPath = tenant.Logo.url;
    const logoUrl = `${STRAPI_URL}${logoPath}`;

    return NextResponse.json({ logoUrl }, {headers: {
      "Cache-Control": "public, max-age=3600, s-maxage=86400, stale-while-revalidate=60, stale-if-error=86400",
      "Vary": "Accept"
    }});

  } catch (error) {
    console.error('Error fetching brand logo:', error);
    const errorMessage = error instanceof Error && error.message === 'Unexpected end of JSON input' 
      ? 'Invalid request' 
      : 'Failed to fetch logo'
    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    );
  }
}