<script setup lang="ts">
import type { CertificateRecord } from '~/types/certificate'

const props = defineProps<{
  certificate: CertificateRecord
  searchQuery?: string
}>()

interface TextSegment {
  text: string
  highlighted: boolean
}

const highlightedName = computed<TextSegment[]>(() => {
  const name = props.certificate.name
  const rawQuery = (props.searchQuery || '').trim()
  if (!rawQuery) return [{ text: name, highlighted: false }]

  const tokens = rawQuery
    .split(/\s+/)
    .filter((t) => t.length >= 2)
    .map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))

  if (!tokens.length) return [{ text: name, highlighted: false }]

  const regex = new RegExp(`(${tokens.join('|')})`, 'gi')
  const parts = name.split(regex).filter(Boolean)

  return parts.map((part) => ({
    text: part,
    highlighted: tokens.some((token) => new RegExp(`^${token}$`, 'i').test(part))
  }))
})
</script>

<template>
  <!-- Kartu Sertifikat Tersedia (gaya kartu lan.go.id) -->
  <article
    v-if="certificate.available"
    class="group relative overflow-hidden rounded-xl border border-gray-100 bg-white p-4 sm:p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#3781C7]/30 hover:shadow-lg"
  >
    <!-- Garis aksen kiri saat hover -->
    <div
      class="absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-[#3781C7] to-[#1F4D7A] opacity-0 transition-opacity duration-200 group-hover:opacity-100"
    />

    <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div class="min-w-0 flex-1 space-y-2">
        <a
          v-if="certificate.viewUrl"
          :href="certificate.viewUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="block text-base sm:text-[17px] font-semibold text-[#171717] transition-colors duration-150 group-hover:text-[#3781C7] break-words"
        >
          <template v-for="(seg, idx) in highlightedName" :key="idx">
            <mark
              v-if="seg.highlighted"
              class="rounded bg-[#F2BD1D]/25 px-1 text-[#1F4D7A] font-semibold"
            >{{ seg.text }}</mark>
            <template v-else>{{ seg.text }}</template>
          </template>
        </a>
        <div
          v-else
          class="text-base sm:text-[17px] font-semibold text-[#171717] break-words"
        >
          <template v-for="(seg, idx) in highlightedName" :key="idx">
            <mark
              v-if="seg.highlighted"
              class="rounded bg-[#F2BD1D]/25 px-1 text-[#1F4D7A] font-semibold"
            >{{ seg.text }}</mark>
            <template v-else>{{ seg.text }}</template>
          </template>
        </div>

        <div class="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-gray-600">
          <span class="inline-flex items-center gap-1.5 font-medium text-[#24262D]">
            <svg
              class="h-4 w-4 shrink-0 text-[#3781C7]"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              stroke-width="1.8"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z"
              />
            </svg>
            <span>{{ certificate.kegiatan }}</span>
          </span>

          <span
            class="inline-flex items-center rounded-full bg-[#F2BD1D]/15 px-2.5 py-0.5 text-xs font-semibold text-[#9A7200]"
          >
            {{ certificate.tahun }}
          </span>

          <span
            v-if="certificate.folderGroup"
            class="inline-flex items-center rounded-full bg-[#3781C7]/10 px-2.5 py-0.5 text-xs font-medium text-[#1F4D7A]"
          >
            Folder {{ certificate.folderGroup }}
          </span>
        </div>
      </div>

      <div class="flex shrink-0 items-center gap-2 pt-1 sm:pt-0">
        <a
          v-if="certificate.viewUrl"
          :href="certificate.viewUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#3781C7] px-4 py-2 text-xs sm:text-sm font-medium text-white shadow-sm transition hover:bg-[#2B6AA8] focus:outline-none focus:ring-2 focus:ring-[#3781C7] focus:ring-offset-1"
        >
          <svg
            class="h-4 w-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            stroke-width="2"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              d="M13.5 6H5.25A2.25 2.25 0 0 0 3 8.25v10.5A2.25 2.25 0 0 0 5.25 21h10.5A2.25 2.25 0 0 0 18 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25"
            />
          </svg>
          <span>Lihat</span>
        </a>

        <a
          v-if="certificate.downloadUrl"
          :href="certificate.downloadUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="inline-flex items-center justify-center gap-1.5 rounded-lg border border-gray-200 bg-white px-4 py-2 text-xs sm:text-sm font-medium text-[#24262D] transition hover:border-[#F2BD1D] hover:bg-[#F2BD1D] hover:text-white focus:outline-none focus:ring-2 focus:ring-[#F2BD1D] focus:ring-offset-1"
        >
          <svg
            class="h-4 w-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            stroke-width="2"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3"
            />
          </svg>
          <span>Unduh</span>
        </a>
      </div>
    </div>
  </article>

  <!-- Kartu Sertifikat Belum Tersedia -->
  <article
    v-else
    class="rounded-xl border border-[#F2BD1D]/40 bg-[#F2BD1D]/10 p-4 sm:p-5 shadow-sm"
  >
    <div class="flex items-start gap-3">
      <div class="mt-0.5 rounded-lg bg-[#F2BD1D]/25 p-2 text-[#8C6800] shrink-0">
        <svg
          class="h-5 w-5"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          stroke-width="1.8"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z"
          />
        </svg>
      </div>

      <div class="min-w-0 flex-1 space-y-1.5">
        <div class="flex flex-wrap items-center gap-2">
          <h3 class="text-base font-semibold text-[#171717] break-words">
            <template v-for="(seg, idx) in highlightedName" :key="idx">
              <mark
                v-if="seg.highlighted"
                class="rounded bg-[#F2BD1D]/40 px-1 text-[#171717] font-semibold"
              >{{ seg.text }}</mark>
              <template v-else>{{ seg.text }}</template>
            </template>
          </h3>
          <span
            class="inline-flex items-center rounded-full bg-[#F2BD1D] px-2.5 py-0.5 text-xs font-semibold text-white"
          >
            Belum Tersedia
          </span>
        </div>

        <div class="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-gray-700">
          <span class="font-medium">{{ certificate.kegiatan }}</span>
          <span class="rounded-full bg-white px-2 py-0.5 text-xs font-semibold text-[#8C6800] ring-1 ring-[#F2BD1D]/50">
            {{ certificate.tahun }}
          </span>
        </div>

        <p v-if="certificate.statusNote" class="text-xs sm:text-sm text-gray-700">
          {{ certificate.statusNote }}
        </p>
      </div>
    </div>
  </article>
</template>
