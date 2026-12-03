import { NextRequest, NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';

const API_BASE_URL = process.env.API_BASE_URL;
const FARE_NOTE_API_URL = process.env.FARE_NOTE_API_URL;
const FARE_NOTE_URL = `${API_BASE_URL}${FARE_NOTE_API_URL}`;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const session = await getToken({ req: request });

    if (!session?.microsoftJWT) {
      return NextResponse.json(
        { errors: [{ message: 'Authentication required' }] },
        { status: 401 }
      );
    }

    const { query, variables } = body;
    const trace = request.headers.get('x-trace-id');

    const response = await fetch(FARE_NOTE_URL, {
      method: 'POST',
      headers: {
        Authorization: session.microsoftJWT,
        'Content-Type': 'application/json',
        'X-Trace-Id': trace || '',
      },
      body: JSON.stringify({ query, variables }),
    });

    const headersNeeded = ['ama-request-date', 'ama-request-id', 'x-trace-id'];
    const headerObj: Record<string, string> = {};
    response.headers.forEach((value, key) => {
      if (headersNeeded.includes(key)) headerObj[key] = value;
    });

    if (!response.ok) {
      const errorPayload = await response.json();
      return NextResponse.json(
        { error: errorPayload.errors },
        { status: response.status, headers: headerObj }
      );
    }

    const data = await response.json();
    return NextResponse.json(data, { headers: headerObj });
  } catch (error: any) {
    console.error('Error in farenote API route:', error);
    const errorMessage =
      error?.message === 'Unexpected end of JSON input' ? 'Invalid request' : error?.message || 'Unknown error';
    return NextResponse.json({ error: { message: errorMessage } }, { status: 500 });
  }
}
