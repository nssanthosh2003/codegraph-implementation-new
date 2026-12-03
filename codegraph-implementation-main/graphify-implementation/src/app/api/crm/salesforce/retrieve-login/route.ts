import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { trackApiEvent } from '../../../audit/serverAudit';
import { AuditEventType, EVENT_INTENT } from '@/common/constants/auditEvents';

export const dynamic = 'force-dynamic'

/**
 * @swagger
 * /api/salesforce/retrieve:
 *   get:
 *     summary: Retrieves and clears Salesforce data from a temporary cookie.
 *     description: >
 *       This endpoint is called by the client-side UI on page load. It reads
 *       the flight search data stored in the 'salesforce-temp-data' cookie,
 *       returns it as a JSON response, and immediately clears the cookie
 *       to ensure the data is processed only once.
 *     responses:
 *       200:
 *         description: Successfully retrieved the Salesforce data.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 from:
 *                   type: string
 *                 to:
 *                   type: string
 *                 date:
 *                   type: string
 *                 adt:
 *                   type: integer
 *                 chd:
 *                   type: integer
 *                 inf:
 *                   type: integer
 *                 membershipId:
 *                   type: string
 *       204:
 *         description: No Content. Returned if no temporary data cookie is found.
 *       500:
 *         description: Internal Server Error.
 */
export async function GET(req: NextRequest) {
  try {
    const startTime = Date.now()
    console.log("Done")
    // return NextResponse.json({"hello": "world"})
    const cookieStore = cookies();
    const allCookies = cookieStore.getAll();
    console.log("Cookies", allCookies)
    allCookies.forEach(cookie => console.log(cookie.name, ","));

    const tempDataCookie = cookieStore.get('oidc-config-data');

    if (!tempDataCookie) {
      // No data to retrieve, which is a normal scenario on subsequent visits.
      return new NextResponse(null, { status: 404 }); // No Content
    }

    console.log("Salesforce Login API - Found OIDC data cookie");

    const data = JSON.parse(tempDataCookie.value);

    // IMPORTANT: Clear the cookie immediately after reading it to prevent reuse.
    // cookieStore.delete('oidc-config-data');

    trackApiEvent({
      intent: EVENT_INTENT.CRM_RECORDS,
      eventName: AuditEventType.API_CRM_RETRIEVE_LOGIN,
      userName: '',
      userEmail: session?.user?.email || '',
      userId: (session as any)?.user?.id || '',
      traceId: req.headers.get('x-trace-id') || '',
      success: true,
      durationMs: Date.now() - startTime,
    })

    console.log("Salesforce OIDC API - Returning data and clearing cookie:", data);

    return NextResponse.json(data);

  } catch (error) {
    console.error("❌ Salesforce Retrieve API - Error:", error);
    // Clear the cookie in case of a parsing error
    // cookies().delete('salesforce-temp-data');
    const errorMessage = error instanceof Error && error.message === 'Unexpected end of JSON input' 
      ? 'Invalid request' 
      : 'Internal Server Error'
    return new NextResponse(errorMessage, { status: 500 });
  }
}