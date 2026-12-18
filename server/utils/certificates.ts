import type { CertificateRecord, DataSourceMode } from '~/types/certificate'
import { getDemoCertificates } from './demoData'

interface DriveFolderConfig {
  folderId: string
  kegiatan?: string
  tahun?: string
}

interface GoogleDriveFileItem {
  id: string
  name: string
  mimeType: string
  webViewLink?: string
  webContentLink?: string
  shortcutDetails?: {
    targetId?: string
    targetMimeType?: string
  }
}

interface GoogleDriveListResponse {
  nextPageToken?: string
  files?: GoogleDriveFileItem[]
}

interface GoogleSheetsValuesResponse {
  range?: string
  values?: string[][]
}

export interface CertificateSnapshot {
  records: CertificateRecord[]
  kegiatanList: string[]
  tahunList: string[]
  sourceMode: DataSourceMode
  lastSyncedAt: string
  cacheTtlSeconds: number
}

const FOLDER_MIME_TYPE = 'application/vnd.google-apps.folder'
const SHORTCUT_MIME_TYPE = 'application/vnd.google-apps.shortcut'
const MAX_DRIVE_DEPTH = 4

let cachedSnapshot: CertificateSnapshot | null = null
let cacheExpiresAt = 0
let inFlightLoad: Promise<CertificateSnapshot> | null = null

export function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim()
}

function extractYearFromText(text: string): string {
  const match = text.match(/\b(20\d{2})\b/)
  return match ? match[1] : ''
}

function isAlphabetBucketFolder(name: string): boolean {
  const trimmed = name.trim()
  return /^[A-Z]\s*[-–]\s*[A-Z]$/i.test(trimmed) || /^[A-Z]$/i.test(trimmed)
}

function isYearOnlyFolder(name: string): boolean {
  return /^20\d{2}$/.test(name.trim())
}

function cleanParticipantNameFromFileName(fileName: string): string {
  // Hilangkan ekstensi file umum
  let cleaned = fileName.replace(/\.(pdf|png|jpe?g|webp)$/i, '')
  // Ganti underscore dengan spasi
  cleaned = cleaned.replace(/_+/g, ' ')
  // Hilangkan prefix umum seperti "E-Sertifikat - ", "Sertifikat ", atau nomor urut awal "001 - "
  cleaned = cleaned
    .replace(/^(e[\s-]?)?sertifikat(\s+peserta)?[\s:\-–]*/i, '')
    .replace(/^\d{1,5}[\s.\-–]+/, '')
    .replace(/\s+/g, ' ')
    .trim()

  return cleaned || fileName
}

function parseCertificateFileName(
  fileName: string,
  fallbackKegiatan: string,
  fallbackTahun: string
): { name: string; kegiatan: string; tahun: string } {
  const withoutExt = fileName
    .replace(/\.(pdf|png|jpe?g|webp)$/i, '')
    .replace(/_+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

  const isGenericKegiatan = /^(e[\s-]?)?sertifikat$/i.test(fallbackKegiatan.trim())

  // Pola umum: "Sertifikat JCLAIR 2026 - JC-0951 - NAMA PESERTA"
  const structuredMatch = withoutExt.match(
    /^(?:e[\s-]?)?sertifikat(?:\s+peserta)?\s+(.+?)\s+[-–]\s+[A-Z]{1,8}[-_ ]?\d{1,6}\s+[-–]\s+(.+)$/i
  )

  let name = cleanParticipantNameFromFileName(fileName)
  let kegiatan = fallbackKegiatan

  if (structuredMatch) {
    const fileKegiatan = structuredMatch[1].trim()
    const participantName = structuredMatch[2].trim()
    if (participantName) {
      name = participantName
    }
    if (fileKegiatan && (!kegiatan || isGenericKegiatan)) {
      kegiatan = fileKegiatan
    }
  }

  const tahun =
    (fallbackTahun && fallbackTahun !== 'Lainnya' ? fallbackTahun : '') ||
    extractYearFromText(kegiatan) ||
    extractYearFromText(fileName) ||
    'Lainnya'

  return { name, kegiatan, tahun }
}

function extractDriveFolderId(value: string): string {
  const trimmed = value.trim()
  if (!trimmed) return ''
  const folderMatch = trimmed.match(/\/folders\/([a-zA-Z0-9_-]+)/)
  if (folderMatch?.[1]) return folderMatch[1]
  const idMatch = trimmed.match(/[?&]id=([a-zA-Z0-9_-]+)/)
  if (idMatch?.[1]) return idMatch[1]
  return trimmed
}

function extractDriveFileIdFromUrl(url: string): string | null {
  const patterns = [
    /\/file\/d\/([a-zA-Z0-9_-]+)/,
    /[?&]id=([a-zA-Z0-9_-]+)/,
    /\/d\/([a-zA-Z0-9_-]+)/
  ]
  for (const pattern of patterns) {
    const match = url.match(pattern)
    if (match?.[1]) return match[1]
  }
  return null
}

function parseDriveFoldersConfig(config: ReturnType<typeof useRuntimeConfig>): DriveFolderConfig[] {
  const rawJson = String(process.env.GOOGLE_DRIVE_FOLDERS || config.googleDriveFolders || '').trim()
  if (rawJson) {
    try {
      const parsed = JSON.parse(rawJson)
      if (Array.isArray(parsed)) {
        return parsed
          .filter((item) => item && typeof item.folderId === 'string' && extractDriveFolderId(item.folderId))
          .map((item) => ({
            folderId: extractDriveFolderId(item.folderId),
            kegiatan: typeof item.kegiatan === 'string' ? item.kegiatan.trim() : undefined,
            tahun: item.tahun ? String(item.tahun).trim() : undefined
          }))
      }
    } catch (error) {
      console.error('[e-sertifikat] Gagal mem-parsing GOOGLE_DRIVE_FOLDERS JSON:', error)
    }
  }

  const singleId = extractDriveFolderId(
    String(process.env.GOOGLE_DRIVE_FOLDER_ID || config.googleDriveFolderId || '')
  )
  if (singleId) {
    return [
      {
        folderId: singleId,
        kegiatan:
          String(process.env.GOOGLE_DRIVE_FOLDER_NAME || config.googleDriveFolderName || '').trim() ||
          undefined,
        tahun:
          String(process.env.GOOGLE_DRIVE_FOLDER_YEAR || config.googleDriveFolderYear || '').trim() ||
          undefined
      }
    ]
  }

  return []
}

async function fetchDriveFolderMetadata(
  folderId: string,
  apiKey: string
): Promise<{ id: string; name: string }> {
  const url = new URL(`https://www.googleapis.com/drive/v3/files/${encodeURIComponent(folderId)}`)
  url.searchParams.set('fields', 'id,name')
  url.searchParams.set('supportsAllDrives', 'true')
  url.searchParams.set('key', apiKey)

  return await $fetch<{ id: string; name: string }>(url.toString())
}

async function listDriveFolderChildren(
  folderId: string,
  apiKey: string
): Promise<GoogleDriveFileItem[]> {
  const items: GoogleDriveFileItem[] = []
  let pageToken: string | undefined

  do {
    const url = new URL('https://www.googleapis.com/drive/v3/files')
    url.searchParams.set('q', `'${folderId.replace(/'/g, "\\'")}' in parents and trashed = false`)
    url.searchParams.set(
      'fields',
      'nextPageToken,files(id,name,mimeType,webViewLink,webContentLink,shortcutDetails(targetId,targetMimeType))'
    )
    url.searchParams.set('pageSize', '1000')
    url.searchParams.set('includeItemsFromAllDrives', 'true')
    url.searchParams.set('supportsAllDrives', 'true')
    url.searchParams.set('key', apiKey)
    if (pageToken) {
      url.searchParams.set('pageToken', pageToken)
    }

    const res = await $fetch<GoogleDriveListResponse>(url.toString())
    if (res.files?.length) {
      items.push(...res.files)
    }
    pageToken = res.nextPageToken
  } while (pageToken)

  return items
}

async function fetchFromGoogleDrive(
  folders: DriveFolderConfig[],
  apiKey: string
): Promise<CertificateRecord[]> {
  const records: CertificateRecord[] = []
  const visitedFolderIds = new Set<string>()

  async function traverseFolder(
    folderId: string,
    kegiatan: string,
    tahun: string,
    depth: number,
    folderGroup?: string
  ) {
    if (depth > MAX_DRIVE_DEPTH || visitedFolderIds.has(folderId)) return
    visitedFolderIds.add(folderId)

    const children = await listDriveFolderChildren(folderId, apiKey)
    const subfolders: GoogleDriveFileItem[] = []

    for (const item of children) {
      const isShortcut = item.mimeType === SHORTCUT_MIME_TYPE
      const effectiveMimeType = isShortcut
        ? item.shortcutDetails?.targetMimeType || ''
        : item.mimeType
      const effectiveId = isShortcut ? item.shortcutDetails?.targetId || '' : item.id

      if (!effectiveId) continue

      if (effectiveMimeType === FOLDER_MIME_TYPE) {
        subfolders.push({
          ...item,
          id: effectiveId,
          mimeType: FOLDER_MIME_TYPE
        })
      } else {
        const viewUrl = isShortcut
          ? `https://drive.google.com/file/d/${effectiveId}/view`
          : item.webViewLink || `https://drive.google.com/file/d/${effectiveId}/view`
        const downloadUrl = `https://drive.google.com/uc?export=download&id=${effectiveId}`
        const parsed = parseCertificateFileName(item.name, kegiatan, tahun)

        records.push({
          id: `drive-${effectiveId}`,
          name: parsed.name,
          kegiatan: parsed.kegiatan,
          tahun: parsed.tahun,
          fileName: item.name,
          viewUrl,
          downloadUrl,
          folderGroup,
          available: true,
          source: 'drive'
        })
      }
    }

    // Proses subfolder secara paralel terbatas (batch 5) agar cepat dan tidak kena rate limit
    const batchSize = 5
    for (let i = 0; i < subfolders.length; i += batchSize) {
      const batch = subfolders.slice(i, i + batchSize)
      await Promise.all(
        batch.map((sub) => {
          const isBucket = isAlphabetBucketFolder(sub.name)
          const isYearFolder = isYearOnlyFolder(sub.name)
          const nextKegiatan = isBucket || isYearFolder ? kegiatan : sub.name
          const nextTahun = isBucket ? tahun : extractYearFromText(sub.name) || tahun
          const nextGroup = isBucket ? sub.name : folderGroup
          return traverseFolder(sub.id, nextKegiatan, nextTahun, depth + 1, nextGroup)
        })
      )
    }
  }

  for (const folder of folders) {
    let kegiatan = folder.kegiatan || ''
    let tahun = folder.tahun || ''

    if (!kegiatan) {
      try {
        const meta = await fetchDriveFolderMetadata(folder.folderId, apiKey)
        kegiatan = meta.name
      } catch {
        kegiatan = 'E-Sertifikat'
      }
    }

    if (!tahun) {
      tahun = extractYearFromText(kegiatan) || 'Lainnya'
    }

    await traverseFolder(folder.folderId, kegiatan, tahun, 0)
  }

  return records
}

function findHeaderIndex(headers: string[], candidates: string[]): number {
  const normalized = headers.map((h) => normalizeText(h))
  for (const candidate of candidates) {
    const exact = normalized.findIndex((h) => h === candidate)
    if (exact !== -1) return exact
  }
  for (const candidate of candidates) {
    const partial = normalized.findIndex((h) => h.includes(candidate))
    if (partial !== -1) return partial
  }
  return -1
}

async function fetchFromGoogleSheets(
  sheetId: string,
  range: string,
  apiKey: string
): Promise<CertificateRecord[]> {
  const encodedRange = encodeURIComponent(range || 'Sheet1!A:E')
  const url = new URL(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(sheetId)}/values/${encodedRange}`
  )
  url.searchParams.set('key', apiKey)

  const res = await $fetch<GoogleSheetsValuesResponse>(url.toString())
  const rows = res.values || []
  if (rows.length < 2) return []

  const headers = rows[0]
  const nameIdx = findHeaderIndex(headers, ['nama peserta', 'nama', 'peserta', 'name'])
  const kegiatanIdx = findHeaderIndex(headers, [
    'kegiatan',
    'nama kegiatan',
    'acara',
    'event',
    'webinar',
    'pelatihan'
  ])
  const tahunIdx = findHeaderIndex(headers, ['tahun', 'year', 'periode'])
  const linkIdx = findHeaderIndex(headers, [
    'link sertifikat',
    'link',
    'url',
    'tautan',
    'sertifikat',
    'drive'
  ])
  const fileIdIdx = findHeaderIndex(headers, ['file_id', 'fileid', 'drive_id', 'id file'])
  const statusIdx = findHeaderIndex(headers, ['status', 'keterangan', 'catatan', 'note'])

  const effectiveNameIdx = nameIdx !== -1 ? nameIdx : 0
  const effectiveKegiatanIdx = kegiatanIdx !== -1 ? kegiatanIdx : 1
  const effectiveTahunIdx = tahunIdx !== -1 ? tahunIdx : 2
  const effectiveLinkIdx = linkIdx !== -1 ? linkIdx : 3

  const records: CertificateRecord[] = []

  for (let i = 1; i < rows.length; i++) {
    const row = rows[i]
    const name = (row[effectiveNameIdx] || '').trim()
    if (!name) continue

    const kegiatan = (row[effectiveKegiatanIdx] || '').trim() || 'Kegiatan Umum'
    const rawTahun = (row[effectiveTahunIdx] || '').trim()
    const tahun = rawTahun || extractYearFromText(kegiatan) || 'Lainnya'
    const rawLink = (row[effectiveLinkIdx] || '').trim()
    const rawFileId = fileIdIdx !== -1 ? (row[fileIdIdx] || '').trim() : ''
    const rawStatus = statusIdx !== -1 ? (row[statusIdx] || '').trim() : ''

    const driveId = rawFileId || (rawLink ? extractDriveFileIdFromUrl(rawLink) : null)
    const viewUrl =
      rawLink.startsWith('http://') || rawLink.startsWith('https://')
        ? rawLink
        : driveId
          ? `https://drive.google.com/file/d/${driveId}/view`
          : undefined
    const downloadUrl = driveId
      ? `https://drive.google.com/uc?export=download&id=${driveId}`
      : undefined

    const statusLower = normalizeText(rawStatus)
    const explicitlyMissing =
      statusLower.includes('belum') ||
      statusLower.includes('missing') ||
      statusLower.includes('tidak tersedia') ||
      statusLower.includes('proses')

    const available = Boolean(viewUrl) && !explicitlyMissing

    records.push({
      id: `sheet-${i}`,
      name,
      kegiatan,
      tahun,
      viewUrl: available ? viewUrl : undefined,
      downloadUrl: available ? downloadUrl : undefined,
      available,
      statusNote: available
        ? undefined
        : rawStatus || 'Sertifikat belum tersedia atau sedang dalam proses penerbitan.',
      source: 'sheets'
    })
  }

  return records
}

function buildSnapshot(
  records: CertificateRecord[],
  sourceMode: DataSourceMode,
  cacheTtlSeconds: number
): CertificateSnapshot {
  const kegiatanSet = new Set<string>()
  const tahunSet = new Set<string>()

  for (const record of records) {
    if (record.kegiatan) kegiatanSet.add(record.kegiatan)
    if (record.tahun) tahunSet.add(record.tahun)
  }

  const kegiatanList = Array.from(kegiatanSet).sort((a, b) => a.localeCompare(b, 'id'))
  const tahunList = Array.from(tahunSet).sort((a, b) => b.localeCompare(a, 'id'))

  return {
    records,
    kegiatanList,
    tahunList,
    sourceMode,
    lastSyncedAt: new Date().toISOString(),
    cacheTtlSeconds
  }
}

async function loadSnapshotFromSources(): Promise<CertificateSnapshot> {
  const config = useRuntimeConfig()
  const apiKey = String(process.env.GOOGLE_API_KEY || config.googleApiKey || '').trim()
  const cacheTtlSeconds = Math.max(
    30,
    Number(process.env.CACHE_TTL_SECONDS || config.cacheTtlSeconds) || 300
  )

  const driveFolders = parseDriveFoldersConfig(config)
  const sheetId = String(process.env.GOOGLE_SHEET_ID || config.googleSheetId || '').trim()
  const sheetRange = String(
    process.env.GOOGLE_SHEET_RANGE || config.googleSheetRange || 'Sheet1!A:E'
  ).trim()

  const hasDrive = Boolean(apiKey && driveFolders.length > 0)
  const hasSheets = Boolean(apiKey && sheetId)

  if (!hasDrive && !hasSheets) {
    return buildSnapshot(getDemoCertificates(), 'demo', cacheTtlSeconds)
  }

  const allRecords: CertificateRecord[] = []

  const tasks: Promise<CertificateRecord[]>[] = []
  if (hasDrive) {
    tasks.push(fetchFromGoogleDrive(driveFolders, apiKey))
  }
  if (hasSheets) {
    tasks.push(fetchFromGoogleSheets(sheetId, sheetRange, apiKey))
  }

  const results = await Promise.all(tasks)
  for (const list of results) {
    allRecords.push(...list)
  }

  const sourceMode: DataSourceMode = hasDrive && hasSheets ? 'hybrid' : hasDrive ? 'drive' : 'sheets'

  return buildSnapshot(allRecords, sourceMode, cacheTtlSeconds)
}

export function extractSafeGoogleError(error: any): string {
  const gErr = error?.data?.error
  if (gErr) {
    const reason =
      gErr.errors?.[0]?.reason ||
      gErr.details?.find((d: any) => d?.reason)?.reason ||
      gErr.status ||
      ''
    const message = typeof gErr.message === 'string' ? gErr.message : ''
    if (reason && message) return `${message} (${reason})`
    if (message) return message
  }
  const raw = typeof error?.message === 'string' ? error.message : 'Gagal menghubungi Google API.'
  return raw.replace(/([?&]key=)[^&\s"']+/gi, '$1[REDACTED]')
}

export async function getCertificatesSnapshot(forceRefresh = false): Promise<CertificateSnapshot> {
  const now = Date.now()

  if (!forceRefresh && cachedSnapshot && now < cacheExpiresAt) {
    return cachedSnapshot
  }

  if (!forceRefresh && inFlightLoad) {
    return await inFlightLoad
  }

  const loader = loadSnapshotFromSources()
    .then((snapshot) => {
      cachedSnapshot = snapshot
      cacheExpiresAt = Date.now() + snapshot.cacheTtlSeconds * 1000
      return snapshot
    })
    .catch((error) => {
      console.error(
        '[e-sertifikat] Gagal memuat data sertifikat:',
        extractSafeGoogleError(error),
        error?.data?.error ? JSON.stringify(error.data.error) : ''
      )
      if (cachedSnapshot) {
        return cachedSnapshot
      }
      throw error
    })
    .finally(() => {
      if (inFlightLoad === loader) {
        inFlightLoad = null
      }
    })

  inFlightLoad = loader
  return await loader
}

export function searchInSnapshot(
  snapshot: CertificateSnapshot,
  rawQuery: string,
  kegiatan = '',
  tahun = ''
) {
  const normalizedQuery = normalizeText(rawQuery)
  const tokens = normalizedQuery.split(' ').filter(Boolean)
  const filterKegiatan = kegiatan && kegiatan !== 'all' ? normalizeText(kegiatan) : ''
  const filterTahun = tahun && tahun !== 'all' ? normalizeText(tahun) : ''

  const scored: Array<{ record: CertificateRecord; score: number }> = []

  for (const record of snapshot.records) {
    if (filterKegiatan && normalizeText(record.kegiatan) !== filterKegiatan) continue
    if (filterTahun && normalizeText(record.tahun) !== filterTahun) continue

    const targetName = normalizeText(record.name)
    const targetFile = record.fileName ? normalizeText(record.fileName) : ''
    const combinedTarget = `${targetName} ${targetFile}`.trim()

    const allTokensMatch = tokens.every((token) => combinedTarget.includes(token))
    if (!allTokensMatch) continue

    let score = 0
    if (targetName === normalizedQuery) score = 100
    else if (targetName.startsWith(normalizedQuery)) score = 80
    else if (targetName.includes(normalizedQuery)) score = 60
    else score = 40

    scored.push({ record, score })
  }

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score
    if (a.record.tahun !== b.record.tahun) return b.record.tahun.localeCompare(a.record.tahun, 'id')
    return a.record.name.localeCompare(b.record.name, 'id')
  })

  const available: CertificateRecord[] = []
  const missing: CertificateRecord[] = []

  for (const { record } of scored) {
    if (record.available) available.push(record)
    else missing.push(record)
  }

  return {
    available,
    missing,
    totalMatched: scored.length
  }
}
