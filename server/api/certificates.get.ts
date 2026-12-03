import type { SearchCertificatesResponse } from '~/types/certificate'
import {
  extractSafeGoogleError,
  getCertificatesSnapshot,
  searchInSnapshot
} from '../utils/certificates'

export default defineEventHandler(async (event): Promise<SearchCertificatesResponse> => {
  const queryParams = getQuery(event)
  const rawQuery = String(queryParams.q || '').trim()
  const kegiatan = String(queryParams.kegiatan || '').trim()
  const tahun = String(queryParams.tahun || '').trim()

  if (rawQuery.length < 3) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Masukkan minimal 3 karakter nama peserta untuk memulai pencarian.'
    })
  }

  try {
    const snapshot = await getCertificatesSnapshot()
    const { available, missing, totalMatched } = searchInSnapshot(
      snapshot,
      rawQuery,
      kegiatan,
      tahun
    )

    const ttl = Math.min(snapshot.cacheTtlSeconds, 180)
    setResponseHeader(
      event,
      'Cache-Control',
      `public, max-age=15, s-maxage=${ttl}, stale-while-revalidate=${ttl * 2}`
    )

    return {
      query: rawQuery,
      kegiatan: kegiatan || 'all',
      tahun: tahun || 'all',
      totalMatched,
      available,
      missing,
      sourceMode: snapshot.sourceMode,
      lastSyncedAt: snapshot.lastSyncedAt
    }
  } catch (error: any) {
    if (error?.statusCode) throw error
    throw createError({
      statusCode: 502,
      statusMessage: 'Gagal mencari data sertifikat. Silakan coba lagi beberapa saat lagi.',
      data: { message: extractSafeGoogleError(error) }
    })
  }
})
