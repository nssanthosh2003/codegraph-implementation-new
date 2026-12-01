import { NextRequest } from 'next/server'
import { getToken } from 'next-auth/jwt'

export const ServerTokenService = {
  async getAuthToken(request: NextRequest): Promise<string | null> {
    const session = await getToken({ req: request })
    return session?.microsoftJWT ?? null
  }
}
