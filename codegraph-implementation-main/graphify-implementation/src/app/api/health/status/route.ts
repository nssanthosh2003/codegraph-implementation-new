import { NextRequest, NextResponse } from 'next/server'
import { GET as getHealth } from '../route'

export const dynamic = 'force-dynamic'

interface HealthResult {
  application: string
  status: string
  responseTimeMs?: number
}

const isHealthy = (status: string) =>
  status === 'Healthy' || status.startsWith('Reachable (Access Restricted')

export async function GET(request: NextRequest) {
  const healthResponse = await getHealth(request)
  const data = await healthResponse.json()

  if (!Array.isArray(data?.results)) {
    return NextResponse.json(data, { status: 200 })
  }

  const timestamp = data.checkedAt ?? new Date().toISOString()
  const services = (data.results as HealthResult[])
    .filter((result) => result.status !== 'Not Configured')
    .map((result) => {
      const healthy = isHealthy(result.status)
      const failureReason = result.status.match(/^Unhealthy \((.*)\)$/)?.[1]
        ?? (healthy ? '' : result.status)

      return {
        name: result.application,
        status: healthy ? 'Healthy' : 'Unhealthy',
        statusValue: healthy ? 1 : 0,
        responseTimeMs: result.responseTimeMs ?? 0,
        failureReason,
      }
    })

  const totalServices = services.length
  const healthyServices = services.filter((service) => service.status === 'Healthy').length
  const unhealthyServices = totalServices - healthyServices
  const healthPercentage = totalServices
    ? Number(((healthyServices / totalServices) * 100).toFixed(1))
    : 0

  let overallHealth = 'Degraded'
  if (unhealthyServices === 0) overallHealth = 'Healthy'
  else if (healthyServices === 0) overallHealth = 'Unhealthy'

  return NextResponse.json({
    timestamp,
    overallHealth,
    summary: { totalServices, healthyServices, unhealthyServices, healthPercentage },
    services,
  })
}