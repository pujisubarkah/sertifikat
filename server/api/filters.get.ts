import type { FiltersResponse } from '~/types/certificate'
import { extractSafeGoogleError, getCertificatesSnapshot } from '../utils/certificates'

export default defineEventHandler(async (event): Promise<FiltersResponse> => {
  try {
    const snapshot = await getCertificatesSnapshot()
    let availableCount = 0
    let missingCount = 0

    for (const item of snapshot.records) {
      if (item.available) availableCount++
      else missingCount++
    }

    const ttl = snapshot.cacheTtlSeconds
    setResponseHeader(
      event,
      'Cache-Control',
      `public, max-age=30, s-maxage=${ttl}, stale-while-revalidate=${ttl * 2}`
    )

    return {
      kegiatanList: snapshot.kegiatanList,
      tahunList: snapshot.tahunList,
      totalCertificates: snapshot.records.length,
      availableCount,
      missingCount,
      sourceMode: snapshot.sourceMode,
      lastSyncedAt: snapshot.lastSyncedAt,
      cacheTtlSeconds: snapshot.cacheTtlSeconds
    }
  } catch (error: any) {
    throw createError({
      statusCode: 502,
      statusMessage: 'Gagal memuat daftar kegiatan dan tahun dari sumber data.',
      data: { message: extractSafeGoogleError(error) }
    })
  }
})
