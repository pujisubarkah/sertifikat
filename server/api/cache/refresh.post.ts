import { getCertificatesSnapshot } from '../../utils/certificates'

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const expectedToken = String(
    process.env.CACHE_REFRESH_TOKEN || config.cacheRefreshToken || ''
  ).trim()

  if (expectedToken) {
    const providedToken = getHeader(event, 'x-refresh-token') || ''
    if (providedToken !== expectedToken) {
      throw createError({
        statusCode: 401,
        statusMessage: 'Token refresh tidak valid.'
      })
    }
  }

  const snapshot = await getCertificatesSnapshot(true)

  return {
    ok: true,
    totalCertificates: snapshot.records.length,
    sourceMode: snapshot.sourceMode,
    lastSyncedAt: snapshot.lastSyncedAt
  }
})
