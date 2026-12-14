import React from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { BookOpen, Download, ExternalLink, Compass, CheckCircle2 } from 'lucide-react'

const QUICK_STEPS = [
  {
    num: 1,
    title: 'Pilih Nama Pasien & Target Tangan',
    desc: 'Pilih nama pasien pada bagian atas, lalu klik label Tangan Kanan / Kiri sesuai sisi tangan yang diterapi.',
  },
  {
    num: 2,
    title: 'Nyalakan Kamera Terapi',
    desc: 'Klik "Nyalakan Kamera Terapi" untuk memakai webcam laptop, atau "Hubungkan Kamera HP" lalu scan QR Code.',
  },
  {
    num: 3,
    title: 'Posisikan Tangan, Lalu Klik "Mulai Hitung"',
    desc: 'Saat kamera baru aktif, sistem masuk Mode Preview (belum menghitung). Arahkan tangan ke kotak panduan, lalu klik tombol hijau "Mulai Hitung".',
  },
  {
    num: 4,
    title: 'Lakukan Gerakan & Simpan Hasil',
    desc: 'Buka jari selebar mungkin, tahan sebentar (~0,7 detik) hingga tercatat, lalu rapatkan kembali. Klik "Simpan" saat selesai.',
  },
]

export default function PanduanPage() {
  const navigate = useNavigate()

  const handleStartInteractiveTour = () => {
    navigate('/therapy')
    setTimeout(() => {
      window.dispatchEvent(new Event('open-coach-marks'))
    }, 300)
  }

  return (
    <div className="p-3 sm:p-5 max-w-[1400px] mx-auto space-y-4 min-w-0">
      {/* Header Banner */}
      <div className="bg-card border border-border rounded-xl p-4 sm:p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="size-10 rounded-lg bg-primary-100 text-primary-700 flex items-center justify-center shrink-0">
            <BookOpen className="size-5" />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-bold text-foreground">
              Buku Panduan Penggunaan Aplikasi
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
              Panduan singkat langkah demi langkah penggunaan monitoring terapi tangan berbasis computer vision.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleStartInteractiveTour}
            className="h-9 text-xs font-semibold cursor-pointer"
          >
            <Compass className="size-4 mr-1.5 text-primary-600" />
            Putar Tur Interaktif
          </Button>

          <a
            href="/BUKU_PANDUAN_PENGGUNAAN.pdf"
            download="Buku_Panduan_Hand_Rehab.pdf"
            className="inline-flex items-center justify-center h-9 px-3.5 rounded-md bg-primary-600 hover:bg-primary-700 text-white text-xs font-semibold shadow-xs transition-colors"
          >
            <Download className="size-4 mr-1.5" />
            Download PDF
          </a>
        </div>
      </div>

      {/* Ringkasan Langkah Cepat */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {QUICK_STEPS.map((step) => (
          <div
            key={step.num}
            className="bg-card border border-border rounded-xl p-4 shadow-xs flex flex-col gap-2"
          >
            <div className="flex items-center gap-2">
              <span className="size-6 rounded-full bg-primary-600 text-white text-xs font-bold flex items-center justify-center shrink-0">
                {step.num}
              </span>
              <h2 className="text-sm font-bold text-foreground leading-snug">{step.title}</h2>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">{step.desc}</p>
          </div>
        ))}
      </div>

      {/* Pratinjau Buku Panduan PDF */}
      <div className="bg-card border border-border rounded-xl p-3 sm:p-4 shadow-sm space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-bold text-foreground">
            <CheckCircle2 className="size-4 text-emerald-600" />
            <span>Dokumen Buku Panduan Bergambar (PDF)</span>
          </div>
          <a
            href="/BUKU_PANDUAN_PENGGUNAAN.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs font-semibold text-primary-700 hover:underline"
          >
            <span>Buka di Tab Baru</span>
            <ExternalLink className="size-3.5" />
          </a>
        </div>

        <div className="w-full rounded-lg overflow-hidden border border-border bg-slate-100">
          <iframe
            src="/BUKU_PANDUAN_PENGGUNAAN.pdf#view=FitH"
            title="Buku Panduan Penggunaan Aplikasi"
            className="w-full h-[650px] sm:h-[820px] border-0"
          />
        </div>
      </div>
    </div>
  )
}
