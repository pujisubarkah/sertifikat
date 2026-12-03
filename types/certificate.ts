export type DataSourceMode = 'drive' | 'sheets' | 'hybrid' | 'demo'

export interface CertificateRecord {
  id: string
  name: string
  kegiatan: string
  tahun: string
  fileName?: string
  viewUrl?: string
  downloadUrl?: string
  folderGroup?: string
  available: boolean
  statusNote?: string
  source: 'drive' | 'sheets' | 'demo'
}

export interface FiltersResponse {
  kegiatanList: string[]
  tahunList: string[]
  totalCertificates: number
  availableCount: number
  missingCount: number
  sourceMode: DataSourceMode
  lastSyncedAt: string
  cacheTtlSeconds: number
}

export interface SearchCertificatesResponse {
  query: string
  kegiatan: string
  tahun: string
  totalMatched: number
  available: CertificateRecord[]
  missing: CertificateRecord[]
  sourceMode: DataSourceMode
  lastSyncedAt: string
}
