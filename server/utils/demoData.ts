import type { CertificateRecord } from '~/types/certificate'

export function getDemoCertificates(): CertificateRecord[] {
  const driveSampleUrl =
    'https://drive.google.com/drive/folders/1qh7ROIvKxSc9aBGvDnTFzy3MdXCeh_7G'

  return [
    {
      id: 'demo-1',
      name: 'Ahmad Fauzi Pratama',
      kegiatan: 'Webinar Nasional Transformasi Digital 2025',
      tahun: '2025',
      fileName: 'Ahmad Fauzi Pratama.pdf',
      viewUrl: driveSampleUrl,
      folderGroup: 'A-E',
      available: true,
      source: 'demo'
    },
    {
      id: 'demo-2',
      name: 'Andi Wijaya Kusuma',
      kegiatan: 'Webinar Nasional Transformasi Digital 2025',
      tahun: '2025',
      fileName: 'Andi Wijaya Kusuma.pdf',
      viewUrl: driveSampleUrl,
      folderGroup: 'A-E',
      available: true,
      source: 'demo'
    },
    {
      id: 'demo-3',
      name: 'Budi Santoso, S.Kom',
      kegiatan: 'Webinar Nasional Transformasi Digital 2025',
      tahun: '2025',
      fileName: 'Budi Santoso, S.Kom.pdf',
      viewUrl: driveSampleUrl,
      folderGroup: 'A-E',
      available: true,
      source: 'demo'
    },
    {
      id: 'demo-4',
      name: 'Budi Santoso, S.Kom',
      kegiatan: 'Workshop Manajemen Pelatihan Aparatur',
      tahun: '2024',
      fileName: 'Budi Santoso_Workshop2024.pdf',
      viewUrl: driveSampleUrl,
      folderGroup: 'A-E',
      available: true,
      source: 'demo'
    },
    {
      id: 'demo-5',
      name: 'Citra Lestari Putri',
      kegiatan: 'Webinar Nasional Transformasi Digital 2025',
      tahun: '2025',
      fileName: 'Citra Lestari Putri.pdf',
      viewUrl: driveSampleUrl,
      folderGroup: 'A-E',
      available: true,
      source: 'demo'
    },
    {
      id: 'demo-6',
      name: 'Dewi Anggraini',
      kegiatan: 'Sosialisasi Kurikulum Pembelajaran Terpadu',
      tahun: '2025',
      fileName: 'Dewi Anggraini.pdf',
      viewUrl: driveSampleUrl,
      folderGroup: 'A-E',
      available: true,
      source: 'demo'
    },
    {
      id: 'demo-7',
      name: 'Fajar Ramadhan',
      kegiatan: 'Webinar Nasional Transformasi Digital 2025',
      tahun: '2025',
      fileName: 'Fajar Ramadhan.pdf',
      viewUrl: driveSampleUrl,
      folderGroup: 'F-J',
      available: true,
      source: 'demo'
    },
    {
      id: 'demo-8',
      name: 'Hendra Gunawan',
      kegiatan: 'Workshop Manajemen Pelatihan Aparatur',
      tahun: '2024',
      fileName: 'Hendra Gunawan.pdf',
      viewUrl: driveSampleUrl,
      folderGroup: 'F-J',
      available: true,
      source: 'demo'
    },
    {
      id: 'demo-9',
      name: 'Kartika Sari Dewi',
      kegiatan: 'Sosialisasi Kurikulum Pembelajaran Terpadu',
      tahun: '2025',
      fileName: 'Kartika Sari Dewi.pdf',
      viewUrl: driveSampleUrl,
      folderGroup: 'K-O',
      available: true,
      source: 'demo'
    },
    {
      id: 'demo-10',
      name: 'Muhammad Rizky Hidayat',
      kegiatan: 'Webinar Nasional Transformasi Digital 2025',
      tahun: '2025',
      fileName: 'Muhammad Rizky Hidayat.pdf',
      viewUrl: driveSampleUrl,
      folderGroup: 'K-O',
      available: true,
      source: 'demo'
    },
    {
      id: 'demo-11',
      name: 'Nadia Permata Sari',
      kegiatan: 'Workshop Manajemen Pelatihan Aparatur',
      tahun: '2024',
      fileName: 'Nadia Permata Sari.pdf',
      viewUrl: driveSampleUrl,
      folderGroup: 'K-O',
      available: true,
      source: 'demo'
    },
    {
      id: 'demo-12',
      name: 'Puji Astuti',
      kegiatan: 'Webinar Nasional Transformasi Digital 2025',
      tahun: '2025',
      fileName: 'Puji Astuti.pdf',
      viewUrl: driveSampleUrl,
      folderGroup: 'P-T',
      available: true,
      source: 'demo'
    },
    {
      id: 'demo-13',
      name: 'Rahmat Hidayatullah',
      kegiatan: 'Sosialisasi Kurikulum Pembelajaran Terpadu',
      tahun: '2025',
      available: false,
      statusNote: 'Nama tercatat sebagai peserta, namun file sertifikat sedang dalam tahap penerbitan.',
      source: 'demo'
    },
    {
      id: 'demo-14',
      name: 'Siti Nurhaliza',
      kegiatan: 'Webinar Nasional Transformasi Digital 2025',
      tahun: '2025',
      fileName: 'Siti Nurhaliza.pdf',
      viewUrl: driveSampleUrl,
      folderGroup: 'P-T',
      available: true,
      source: 'demo'
    },
    {
      id: 'demo-15',
      name: 'Budi Darmawan',
      kegiatan: 'Sosialisasi Kurikulum Pembelajaran Terpadu',
      tahun: '2025',
      available: false,
      statusNote: 'File sertifikat belum tersedia di folder arsip. Silakan hubungi panitia kegiatan.',
      source: 'demo'
    },
    {
      id: 'demo-16',
      name: 'Yusuf Maulana',
      kegiatan: 'Webinar Nasional Transformasi Digital 2025',
      tahun: '2025',
      fileName: 'Yusuf Maulana.pdf',
      viewUrl: driveSampleUrl,
      folderGroup: 'U-Z',
      available: true,
      source: 'demo'
    }
  ]
}
