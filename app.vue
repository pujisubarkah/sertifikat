<script setup lang="ts">
import type { FiltersResponse, SearchCertificatesResponse } from '~/types/certificate'

const runtimeConfig = useRuntimeConfig()
const appTitle = computed(() => runtimeConfig.public.appTitle || 'Pencarian Sertifikat')
const appSubtitle = computed(
  () =>
    runtimeConfig.public.appSubtitle ||
    'Masukkan nama peserta (minimal 3 karakter) untuk mencari dan mengunduh e-sertifikat.'
)
const appOrgName = computed(
  () => runtimeConfig.public.appOrgName || 'Portal Layanan E-Sertifikat'
)

useHead({
  title: appTitle.value
})

const {
  data: filtersData,
  pending: filtersPending,
  error: filtersError,
  refresh: refreshFilters
} = await useFetch<FiltersResponse>('/api/filters')

const searchInput = ref('')
const selectedKegiatan = ref('all')
const selectedTahun = ref('all')
const searchInputEl = ref<HTMLInputElement | null>(null)

const isSearching = ref(false)
const hasSearched = ref(false)
const validationMessage = ref('')
const searchError = ref('')
const searchResult = ref<SearchCertificatesResponse | null>(null)
const showDemoNotice = ref(true)
const showScrollTop = ref(false)

const trimmedQuery = computed(() => searchInput.value.trim())
const hasActiveFilters = computed(
  () => selectedKegiatan.value !== 'all' || selectedTahun.value !== 'all'
)

const sourceBadgeLabel = computed(() => {
  const mode = searchResult.value?.sourceMode || filtersData.value?.sourceMode
  switch (mode) {
    case 'drive':
      return 'Google Drive'
    case 'sheets':
      return 'Google Sheets'
    case 'hybrid':
      return 'Google Drive & Sheets'
    case 'demo':
      return 'Mode Demo'
    default:
      return ''
  }
})

const formattedLastSync = computed(() => {
  const iso = searchResult.value?.lastSyncedAt || filtersData.value?.lastSyncedAt
  if (!iso) return ''
  try {
    return new Intl.DateTimeFormat('id-ID', {
      dateStyle: 'medium',
      timeStyle: 'short'
    }).format(new Date(iso))
  } catch {
    return iso
  }
})

async function performSearch() {
  const q = trimmedQuery.value
  validationMessage.value = ''
  searchError.value = ''

  if (q.length < 3) {
    validationMessage.value = 'Masukkan minimal 3 karakter nama peserta.'
    searchInputEl.value?.focus()
    return
  }

  isSearching.value = true
  hasSearched.value = true

  try {
    const params: Record<string, string> = { q }
    if (selectedKegiatan.value !== 'all') {
      params.kegiatan = selectedKegiatan.value
    }
    if (selectedTahun.value !== 'all') {
      params.tahun = selectedTahun.value
    }

    searchResult.value = await $fetch<SearchCertificatesResponse>('/api/certificates', {
      params
    })
  } catch (err: any) {
    searchResult.value = null
    searchError.value =
      err?.data?.statusMessage ||
      err?.statusMessage ||
      'Terjadi kesalahan saat mencari sertifikat. Silakan coba lagi.'
  } finally {
    isSearching.value = false
  }
}

function handleFilterChange() {
  if (hasSearched.value && trimmedQuery.value.length >= 3) {
    performSearch()
  }
}

function clearSearch() {
  searchInput.value = ''
  validationMessage.value = ''
  searchError.value = ''
  hasSearched.value = false
  searchResult.value = null
  nextTick(() => searchInputEl.value?.focus())
}

function resetFilters() {
  selectedKegiatan.value = 'all'
  selectedTahun.value = 'all'
  if (hasSearched.value && trimmedQuery.value.length >= 3) {
    performSearch()
  }
}

function trySampleQuery(sample: string) {
  searchInput.value = sample
  performSearch()
}

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

function handleScroll() {
  showScrollTop.value = window.scrollY > 300
}

onMounted(() => {
  searchInputEl.value?.focus()
  window.addEventListener('scroll', handleScroll, { passive: true })
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', handleScroll)
})
</script>

<template>
  <div class="min-h-screen flex flex-col bg-white text-[#24262D]">
    <!-- Navbar Putih Bersih ala lan.go.id -->
    <header class="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-gray-100 shadow-sm">
      <div class="max-w-5xl mx-auto px-4 sm:px-6 h-[72px] flex items-center justify-between gap-4">
        <div class="flex items-center gap-3.5 min-w-0">
          <img
            src="/images/logo-lan.png"
            alt="Logo LAN RI - Makarti Bhakti Nagari"
            class="h-10 sm:h-11 w-auto shrink-0 object-contain"
          >

          <span class="hidden sm:block h-7 w-px bg-gray-200 shrink-0" aria-hidden="true" />

          <div class="min-w-0 hidden sm:block">
            <p class="text-sm font-bold tracking-tight text-[#171717] truncate">
              E-SERTIFIKAT
            </p>
            <p class="text-[11px] font-medium tracking-wide text-[#3781C7] uppercase truncate">
              {{ appOrgName }}
            </p>
          </div>
        </div>

        <div class="flex items-center gap-3 shrink-0">
          <span
            v-if="filtersData && !filtersPending"
            class="inline-flex items-center gap-1.5 rounded-full bg-[#3781C7]/10 px-3 py-1 text-xs font-semibold text-[#1F4D7A]"
          >
            <span class="h-2 w-2 rounded-full bg-emerald-500" />
            <span>{{ filtersData.totalCertificates.toLocaleString('id-ID') }}</span>
            <span class="hidden sm:inline">sertifikat terindeks</span>
          </span>
        </div>
      </div>
    </header>

    <!-- Hero Banner Gradasi Biru LAN RI dengan Aksen Emas #F2BD1D -->
    <section class="relative overflow-hidden lan-hero-bg text-white">
      <div class="pointer-events-none absolute inset-0 lan-hero-grid" />
      <!-- Scrim bawah halus ala hero lan.go.id -->
      <div
        class="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#1A1A1A]/35 to-transparent"
      />

      <div class="relative max-w-4xl mx-auto px-4 sm:px-6 pt-10 sm:pt-14 pb-20 sm:pb-24 text-center">
        <!-- Garis aksen emas flanking ala section header lan.go.id -->
        <div class="inline-flex items-center justify-center gap-3 mb-3">
          <span class="h-[2px] w-10 sm:w-14 bg-[#F2BD1D] rounded-full" />
          <span class="text-xs font-semibold uppercase tracking-[0.2em] text-[#F2BD1D]">
            Layanan Publik Digital
          </span>
          <span class="h-[2px] w-10 sm:w-14 bg-[#F2BD1D] rounded-full" />
        </div>

        <h1 class="text-2xl sm:text-4xl font-bold tracking-tight text-white">
          {{ appTitle }}
        </h1>
        <p class="mt-3 text-sm sm:text-base text-white/85 max-w-2xl mx-auto leading-relaxed">
          {{ appSubtitle }}
        </p>
      </div>

      <!-- Bar aksen bawah tipis warna emas #F2BD1D -->
      <div class="h-1 w-full bg-gradient-to-r from-[#1F4D7A] via-[#F2BD1D] to-[#3781C7]" />
    </section>

    <!-- Konten Utama (Background Putih Bersih ala lan.go.id) -->
    <main class="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 -mt-12 pb-14 relative z-10">
      <!-- Kartu Formulir Pencarian & Filter Mengambang -->
      <section
        aria-label="Formulir Pencarian Sertifikat"
        class="rounded-2xl border border-gray-100 bg-white p-5 sm:p-7 shadow-xl shadow-[#1F4D7A]/10"
      >
        <form class="space-y-4" @submit.prevent="performSearch">
          <!-- Baris Input Nama + Tombol Cari -->
          <div>
            <label
              for="nameInput"
              class="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1.5"
            >
              Nama Peserta
            </label>
            <div class="flex flex-col sm:flex-row gap-2.5">
              <div class="relative flex-1">
                <span
                  class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-gray-400"
                >
                  <svg
                    class="h-5 w-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    stroke-width="2"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z"
                    />
                  </svg>
                </span>
                <input
                  id="nameInput"
                  ref="searchInputEl"
                  v-model="searchInput"
                  type="text"
                  autocomplete="off"
                  placeholder="Ketik nama peserta (minimal 3 karakter)..."
                  class="w-full rounded-xl border border-gray-200 bg-white py-3 pl-11 pr-10 text-sm sm:text-base text-[#171717] placeholder:text-gray-400 transition focus:border-[#3781C7] focus:outline-none focus:ring-2 focus:ring-[#3781C7]/20"
                  @input="validationMessage = ''"
                >
                <button
                  v-if="searchInput"
                  type="button"
                  aria-label="Hapus pencarian"
                  class="absolute inset-y-0 right-0 flex items-center pr-3.5 text-gray-400 hover:text-gray-600"
                  @click="clearSearch"
                >
                  <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M6 18 18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <button
                id="searchBtn"
                type="submit"
                :disabled="isSearching"
                class="inline-flex items-center justify-center gap-2 rounded-xl bg-[#F2BD1D] px-7 py-3 text-sm sm:text-base font-semibold text-white shadow-md transition hover:bg-[#D6A619] focus:outline-none focus:ring-2 focus:ring-[#F2BD1D] focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <svg
                  v-if="isSearching"
                  class="h-4 w-4 animate-spin"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    class="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    stroke-width="4"
                  />
                  <path
                    class="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 0 1 8-8V0C5.373 0 0 5.373 0 12h4Z"
                  />
                </svg>
                <span>{{ isSearching ? 'Mencari...' : 'Cari' }}</span>
              </button>
            </div>

            <!-- Validasi / Indikator Minimal 3 Karakter -->
            <div class="mt-1.5 flex items-center justify-between min-h-[20px]">
              <p v-if="validationMessage" class="text-xs font-medium text-rose-600">
                {{ validationMessage }}
              </p>
              <p
                v-else-if="trimmedQuery.length > 0 && trimmedQuery.length < 3"
                class="text-xs text-gray-500"
              >
                Tambahkan {{ 3 - trimmedQuery.length }} karakter lagi untuk mencari.
              </p>
              <span v-else />
            </div>
          </div>

          <!-- Baris Filter Kegiatan & Tahun -->
          <div class="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-3 border-t border-gray-100">
            <div class="sm:col-span-8">
              <label
                for="kegiatanFilter"
                class="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1.5"
              >
                Filter Kegiatan
              </label>
              <select
                id="kegiatanFilter"
                v-model="selectedKegiatan"
                :disabled="filtersPending"
                class="w-full rounded-xl border border-gray-200 bg-gray-50/50 px-3.5 py-2.5 text-sm text-[#24262D] transition focus:border-[#3781C7] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#3781C7]/20 disabled:text-gray-400"
                @change="handleFilterChange"
              >
                <option value="all">Semua Kegiatan</option>
                <option
                  v-for="kegiatan in filtersData?.kegiatanList || []"
                  :key="kegiatan"
                  :value="kegiatan"
                >
                  {{ kegiatan }}
                </option>
              </select>
            </div>

            <div class="sm:col-span-4">
              <label
                for="tahunFilter"
                class="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1.5"
              >
                Filter Tahun
              </label>
              <select
                id="tahunFilter"
                v-model="selectedTahun"
                :disabled="filtersPending"
                class="w-full rounded-xl border border-gray-200 bg-gray-50/50 px-3.5 py-2.5 text-sm text-[#24262D] transition focus:border-[#3781C7] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#3781C7]/20 disabled:text-gray-400"
                @change="handleFilterChange"
              >
                <option value="all">Semua Tahun</option>
                <option
                  v-for="tahun in filtersData?.tahunList || []"
                  :key="tahun"
                  :value="tahun"
                >
                  {{ tahun }}
                </option>
              </select>
            </div>
          </div>

          <div v-if="hasActiveFilters" class="flex items-center justify-end">
            <button
              type="button"
              class="inline-flex items-center gap-1 text-xs font-medium text-[#3781C7] hover:text-[#1F4D7A] hover:underline"
              @click="resetFilters"
            >
              Reset filter kegiatan &amp; tahun
            </button>
          </div>
        </form>
      </section>

      <!-- Banner Mode Demo (muncul hanya jika GOOGLE_API_KEY belum diisi) -->
      <div
        v-if="filtersData?.sourceMode === 'demo' && showDemoNotice"
        class="mt-5 rounded-xl border border-[#3781C7]/25 bg-[#3781C7]/5 px-4 py-3.5 text-xs sm:text-sm text-[#1F4D7A]"
      >
        <div class="flex items-start justify-between gap-3">
          <div class="space-y-1.5">
            <p class="font-semibold text-[#1F4D7A]">Mode Demo Aktif (Data Contoh)</p>
            <p class="text-gray-600 leading-relaxed">
              Isi <code class="rounded bg-white px-1.5 py-0.5 font-mono text-xs border border-gray-200">GOOGLE_API_KEY</code> di file <code class="rounded bg-white px-1.5 py-0.5 font-mono text-xs border border-gray-200">.env</code> untuk menghubungkan Google Drive / Google Sheets. Contoh pencarian:
            </p>
            <div class="flex flex-wrap items-center gap-1.5 pt-0.5">
              <button
                v-for="sample in ['Budi', 'Ahmad', 'Rahmat', 'Siti']"
                :key="sample"
                type="button"
                class="rounded-full bg-[#F2BD1D]/15 px-3 py-0.5 text-xs font-semibold text-[#9A7200] transition hover:bg-[#F2BD1D] hover:text-white"
                @click="trySampleQuery(sample)"
              >
                "{{ sample }}"
              </button>
            </div>
          </div>
          <button
            type="button"
            aria-label="Tutup pemberitahuan mode demo"
            class="rounded-lg p-1 text-gray-500 transition hover:bg-white hover:text-gray-800"
            @click="showDemoNotice = false"
          >
            <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M6 18 18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>

      <!-- Error Memuat Filter Awal -->
      <div
        v-if="filtersError"
        class="mt-5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800 flex items-start justify-between gap-3"
      >
        <div class="space-y-1">
          <p class="font-medium">Gagal memuat daftar kegiatan dan tahun dari server.</p>
          <p v-if="filtersError?.data?.data?.message" class="text-xs text-rose-700">
            Detail: {{ filtersError.data.data.message }}
          </p>
        </div>
        <button
          type="button"
          class="shrink-0 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-rose-700"
          @click="() => refreshFilters()"
        >
          Muat Ulang
        </button>
      </div>

      <!-- Area Hasil Pencarian -->
      <section aria-live="polite" class="mt-8 space-y-5">
        <!-- Skeleton Loading -->
        <div v-if="isSearching" class="space-y-3">
          <div
            v-for="n in 3"
            :key="n"
            class="rounded-xl border border-gray-100 bg-white p-5 shadow-sm animate-pulse"
          >
            <div class="flex items-center justify-between gap-4">
              <div class="space-y-2.5 flex-1">
                <div class="h-4 w-48 rounded bg-gray-200" />
                <div class="h-3 w-72 max-w-full rounded bg-gray-100" />
              </div>
              <div class="h-9 w-24 rounded-lg bg-gray-200" />
            </div>
          </div>
        </div>

        <!-- Error Pencarian -->
        <div
          v-else-if="searchError"
          class="rounded-xl border border-rose-200 bg-rose-50 p-6 text-center space-y-3"
        >
          <p class="text-sm font-medium text-rose-800">{{ searchError }}</p>
          <button
            type="button"
            class="inline-flex items-center rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700"
            @click="performSearch"
          >
            Coba Lagi
          </button>
        </div>

        <!-- Hasil Pencarian -->
        <template v-else-if="hasSearched && searchResult">
          <!-- Judul Bagian Hasil dengan garis aksen emas ala lan.go.id -->
          <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-2 border-b border-gray-100">
            <div class="flex items-center gap-2.5">
              <span class="h-[2px] w-7 bg-[#F2BD1D] rounded-full" />
              <h2 class="text-sm font-bold uppercase tracking-wider text-[#1F4D7A]">
                Hasil Pencarian
              </h2>
            </div>

            <p class="text-sm text-gray-600">
              Ditemukan
              <span class="font-semibold text-[#171717]">{{ searchResult.totalMatched }}</span>
              hasil untuk
              <span class="font-semibold text-[#3781C7]">"{{ searchResult.query }}"</span>
              <span v-if="searchResult.kegiatan !== 'all'">
                pada <span class="font-medium text-[#171717]">{{ searchResult.kegiatan }}</span>
              </span>
              <span v-if="searchResult.tahun !== 'all'"> ({{ searchResult.tahun }})</span>
            </p>
          </div>

          <!-- Tidak Ada Hasil -->
          <div
            v-if="searchResult.totalMatched === 0"
            class="rounded-2xl border border-dashed border-gray-200 bg-gray-50/60 p-8 sm:p-10 text-center space-y-2.5"
          >
            <div class="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#3781C7]/10 text-[#3781C7]">
              <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z"
                />
              </svg>
            </div>
            <h3 class="text-base font-semibold text-[#171717]">Sertifikat tidak ditemukan</h3>
            <p class="text-sm text-gray-500 max-w-md mx-auto">
              Pastikan ejaan nama sudah sesuai atau coba gunakan sebagian nama (minimal 3 karakter).
              <template v-if="hasActiveFilters">
                Anda juga dapat menghapus filter kegiatan atau tahun yang sedang aktif.
              </template>
            </p>
            <div v-if="hasActiveFilters" class="pt-2">
              <button
                type="button"
                class="inline-flex items-center rounded-lg bg-[#3781C7] px-4 py-2 text-xs font-semibold text-white hover:bg-[#2B6AA8]"
                @click="resetFilters"
              >
                Tampilkan Semua Kegiatan &amp; Tahun
              </button>
            </div>
          </div>

          <!-- Daftar Sertifikat Tersedia -->
          <div v-if="searchResult.available.length > 0" class="space-y-3">
            <h3
              v-if="searchResult.missing.length > 0"
              class="text-xs font-bold uppercase tracking-wider text-gray-500 px-1"
            >
              Sertifikat Tersedia ({{ searchResult.available.length }})
            </h3>
            <CertificateCard
              v-for="item in searchResult.available"
              :key="item.id"
              :certificate="item"
              :search-query="searchResult.query"
            />
          </div>

          <!-- Daftar Sertifikat Belum Tersedia -->
          <div v-if="searchResult.missing.length > 0" class="space-y-3 pt-2">
            <h3 class="text-xs font-bold uppercase tracking-wider text-[#9A7200] px-1">
              Belum Tersedia / Dalam Proses ({{ searchResult.missing.length }})
            </h3>
            <CertificateCard
              v-for="item in searchResult.missing"
              :key="item.id"
              :certificate="item"
              :search-query="searchResult.query"
            />
          </div>
        </template>

        <!-- State Awal Sebelum Pencarian -->
        <div
          v-else
          class="rounded-2xl border border-gray-100 bg-gray-50/70 px-6 py-8 text-center space-y-2"
        >
          <p class="text-sm text-gray-600">
            Ketik minimal <span class="font-semibold text-[#1F4D7A]">3 karakter</span> nama peserta lalu tekan tombol
            <span class="font-semibold text-[#9A7200]">Cari</span> (atau tekan
            <kbd class="rounded border border-gray-300 bg-white px-1.5 py-0.5 text-xs font-mono text-gray-700">Enter</kbd>).
          </p>
          <p v-if="filtersData?.kegiatanList?.length" class="text-xs text-gray-500">
            Tersedia <span class="font-medium text-gray-700">{{ filtersData.kegiatanList.length }}</span> kegiatan
            pada <span class="font-medium text-gray-700">{{ filtersData.tahunList.join(', ') }}</span>.
          </p>
        </div>
      </section>
    </main>

    <!-- Strip Informasi Biru Gradasi ala Ticker lan.go.id -->
    <div v-if="filtersData" class="lan-ticker-bg text-white">
      <div class="max-w-5xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div class="flex items-center gap-2.5">
          <span
            v-if="sourceBadgeLabel"
            class="inline-flex items-center rounded bg-[#F2BD1D] px-2.5 py-0.5 font-semibold text-white shadow-sm"
          >
            {{ sourceBadgeLabel }}
          </span>
          <span class="text-white/90">
            {{ filtersData.totalCertificates.toLocaleString('id-ID') }} sertifikat ·
            {{ filtersData.kegiatanList.length }} kegiatan ·
            {{ filtersData.tahunList.length }} tahun
          </span>
        </div>
        <span v-if="formattedLastSync" class="text-white/80">
          Sinkronisasi terakhir: {{ formattedLastSync }}
        </span>
      </div>
    </div>

    <!-- Footer Charcoal Gelap ala lan.go.id (#303030 + #1A1A1A) -->
    <footer class="bg-[#303030] text-gray-200">
      <div class="max-w-5xl mx-auto px-4 sm:px-6 py-7 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div class="space-y-1">
          <div class="flex items-center gap-2">
            <span class="h-[2px] w-6 bg-[#F2BD1D] rounded-full" />
            <p class="text-sm font-semibold text-white">{{ appTitle }}</p>
          </div>
          <p class="text-xs text-gray-400">
            {{ appOrgName }} — Pencarian &amp; pengunduhan sertifikat peserta kegiatan secara cepat.
          </p>
        </div>
      </div>

      <div class="bg-[#1A1A1A] text-gray-400 text-xs">
        <div class="max-w-5xl mx-auto px-4 sm:px-6 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>&copy; {{ new Date().getFullYear() }} {{ appOrgName }}.</span>
          <span>Layanan E-Sertifikat Digital</span>
        </div>
      </div>
    </footer>

    <!-- Tombol Scroll-to-Top Gradasi Biru ala lan.go.id -->
    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="opacity-0 translate-y-2"
      enter-to-class="opacity-100 translate-y-0"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="opacity-100 translate-y-0"
      leave-to-class="opacity-0 translate-y-2"
    >
      <button
        v-if="showScrollTop"
        type="button"
        aria-label="Kembali ke atas"
        class="fixed bottom-6 right-6 z-40 flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-[#3781C7] to-[#1F4D7A] text-white shadow-lg transition hover:scale-105 hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-[#3781C7] focus:ring-offset-2"
        @click="scrollToTop"
      >
        <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2">
          <path stroke-linecap="round" stroke-linejoin="round" d="m4.5 15.75 7.5-7.5 7.5 7.5" />
        </svg>
      </button>
    </Transition>
  </div>
</template>
