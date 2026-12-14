import React, { useState } from 'react'
import { Camera, Eye, Volume2, VideoOff, Scan, Smartphone, ArrowLeftRight, Play, Info } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function VideoWorkspace({
  videoRef,
  canvasRef,
  isCameraActive,
  isModelLoaded,
  fps,
  cameraError,
  availableCameras = [],
  selectedCameraId,
  onSelectCamera,
  showLandmarks,
  onToggleLandmarks,
  audioEnabled,
  onToggleAudio,
  isHandDetected = false,
  quality = 'incomplete',
  wristDeviation = 0,
  detectedHand = null,
  affectedHand = 'Kanan',
  isWrongHand = false,
  onToggleInvertDetection = () => {},
  invertHandDetection = false,
  onStartCamera,
  onStopCamera,
  onOpenPhoneConnectModal = () => {},
  isPhoneConnected = false,
  sessionStatus = 'ready',
  onStartSession = null,
}) {
  const [showGuide, setShowGuide] = useState(true)
  const isPreviewMode = sessionStatus === 'ready'

  // Dynamic adaptive state for detection guide box
  let guideBorder = 'border-cyan-400 drop-shadow-[0_0_12px_rgba(34,211,238,0.7)]'
  let guideBadge = 'bg-cyan-950/90 text-cyan-300 border-cyan-400/60'
  let guideText = isPreviewMode
    ? 'Mode Preview — Posisikan Tangan, Lalu Klik "Mulai Hitung"'
    : 'Arahkan Telapak Tangan ke Area Ini'

  if (isHandDetected) {
    if (isWrongHand) {
      guideBorder = 'border-rose-500 drop-shadow-[0_0_20px_rgba(244,63,94,0.95)] animate-pulse'
      guideBadge = 'bg-rose-950/95 text-rose-200 border-rose-500 font-bold'
      guideText = `⚠️ Terdeteksi Tangan ${detectedHand}! Program: Tangan ${affectedHand}`
    } else if (isPreviewMode) {
      guideBorder = 'border-sky-400 drop-shadow-[0_0_14px_rgba(56,189,248,0.75)]'
      guideBadge = 'bg-sky-950/95 text-sky-200 border-sky-400/70 font-semibold'
      guideText = `Tangan ${detectedHand || 'Pasien'} Terdeteksi — Klik "Mulai Hitung" untuk Memulai`
    } else if (quality === 'compensatory') {
      guideBorder = 'border-amber-400 drop-shadow-[0_0_15px_rgba(251,191,36,0.85)]'
      guideBadge = 'bg-amber-950/90 text-amber-300 border-amber-400/60 animate-pulse'
      guideText = `Pergelangan Miring (${wristDeviation}°) - Luruskan Tangan`
    } else if (quality === 'correct') {
      guideBorder = 'border-emerald-400 drop-shadow-[0_0_18px_rgba(52,211,153,0.85)]'
      guideBadge = 'bg-emerald-950/90 text-emerald-300 border-emerald-400/60'
      guideText = `Tangan ${detectedHand || 'Kanan'} Optimal & Stabil`
    } else {
      guideBorder = 'border-teal-400 drop-shadow-[0_0_12px_rgba(45,212,191,0.7)]'
      guideBadge = 'bg-teal-950/90 text-teal-300 border-teal-400/60'
      guideText = `Tangan ${detectedHand || 'Pasien'} Terdeteksi (21 Titik)`
    }
  }

  return (
    <div
      data-tour="video-workspace"
      className="bg-card border border-border rounded-xl p-3 sm:p-4 shadow-sm flex flex-col space-y-3 min-w-0"
    >
      {/* Video Viewport Container */}
      <div
        className={`relative w-full rounded-lg overflow-hidden flex items-center justify-center border border-border/80 bg-slate-950 transition-all ${
          isCameraActive
            ? 'aspect-[16/10]'
            : 'min-h-[340px] sm:min-h-[380px] aspect-[4/3] sm:aspect-[16/10]'
        }`}
      >
        {/* HTML5 Video Element (Permanently mirrored for intuitive patient hand feedback) */}
        <video
          ref={videoRef}
          playsInline
          muted
          autoPlay
          style={{ transform: 'scaleX(-1)' }}
          className={`absolute inset-0 w-full h-full object-cover transition-transform duration-200 ${
            isCameraActive ? 'opacity-100' : 'opacity-0'
          }`}
        />

        {/* MediaPipe 21-Landmark Canvas Overlay (mirrored in sync with video) */}
        <canvas
          ref={canvasRef}
          width={1280}
          height={720}
          style={{ transform: 'scaleX(-1)' }}
          className="absolute inset-0 w-full h-full object-cover pointer-events-none z-10 transition-transform duration-200"
        />

        {/* Status Badges Overlay */}
        {isCameraActive && (
          <>
            <div className="absolute top-3 left-3 z-20 flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-md bg-black/60 backdrop-blur-md px-2.5 py-1 text-xs font-semibold text-white">
                <span className="size-2 rounded-full bg-rose-500 animate-pulse" />
                {isPhoneConnected ? 'LIVE (KAMERA HP)' : 'LIVE STREAMING'}
              </span>
            </div>

            <div className="absolute top-3 right-3 z-20">
              <span className="inline-flex items-center gap-1.5 rounded-md bg-black/60 backdrop-blur-md px-2.5 py-1 text-xs font-mono font-medium text-emerald-400">
                FPS: {fps} | MediaPipe WASM Active
              </span>
            </div>

            {/* Adaptive Optimal Detection Guide Box with high contrast drop shadow */}
            {showGuide && (
              <div
                style={{
                  filter:
                    'drop-shadow(0px 2px 5px rgba(0,0,0,0.9)) drop-shadow(0px 0px 1px rgba(0,0,0,0.9))',
                }}
                className={`absolute inset-7 sm:inset-11 md:inset-12 border-2 border-dashed rounded-2xl pointer-events-none flex flex-col justify-between p-3.5 z-10 transition-colors duration-300 ${guideBorder}`}
              >
                <div className="flex justify-between items-start gap-2">
                  <span
                    className={`text-[10px] sm:text-xs font-mono font-semibold px-2.5 py-1 rounded-md border backdrop-blur-md shadow-xs flex items-center gap-1.5 transition-colors ${guideBadge}`}
                  >
                    <span className="size-1.5 rounded-full bg-current animate-ping" />
                    {guideText}
                  </span>
                  <span className="bg-black/75 text-white/90 text-[10px] font-mono px-2 py-0.5 rounded border border-white/20">
                    Top-Down 90°
                  </span>
                </div>

                <div className="flex justify-between items-end text-[10px] font-mono pointer-events-auto">
                  <button
                    type="button"
                    onClick={onToggleInvertDetection}
                    className="bg-black/75 hover:bg-black/95 text-white/90 px-2 py-0.5 rounded border border-white/20 transition-all flex items-center gap-1.5 cursor-pointer shadow-xs active:scale-95"
                    title="Klik untuk membalik deteksi jika tangan terbaca terbalik"
                  >
                    <span>{detectedHand ? `Tangan Terdeteksi: ${detectedHand}` : 'Telapak Menghadap Kamera'}</span>
                    <ArrowLeftRight className="size-2.5 text-cyan-400" />
                  </button>
                  <span
                    className={`px-2 py-0.5 rounded border backdrop-blur-md font-semibold transition-colors ${
                      isHandDetected
                        ? isWrongHand
                          ? 'bg-rose-950/90 text-rose-300 border-rose-500 animate-pulse'
                          : 'bg-emerald-950/80 text-emerald-300 border-emerald-500/40'
                        : 'bg-black/75 text-white/60 border-white/20'
                    }`}
                  >
                    {isHandDetected
                      ? isWrongHand
                        ? `⚠️ Harap Gunakan Tangan ${affectedHand}`
                        : `✓ Tangan ${detectedHand} (Sesuai)`
                      : 'Menunggu Tangan...'}
                  </span>
                </div>
              </div>
            )}

            {/* Arahan Klik Mulai Hitung saat Kamera Aktif namun Sesi Belum Dimulai */}
            {isPreviewMode && (
              <div className="absolute bottom-3 left-3 right-3 z-20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 rounded-xl bg-slate-900/45 backdrop-blur-md border border-white/25 px-3.5 py-2.5 shadow-lg">
                <div className="flex items-start sm:items-center gap-2.5 text-white min-w-0">
                  <div className="size-7 rounded-full bg-white/15 backdrop-blur-sm border border-white/25 text-sky-200 flex items-center justify-center shrink-0 mt-0.5 sm:mt-0">
                    <Info className="size-4" />
                  </div>
                  <div className="text-[11px] sm:text-xs leading-snug drop-shadow-xs">
                    <span className="font-bold text-sky-200">Penghitungan Belum Aktif: </span>
                    <span className="text-white/95">
                      Atur posisi tangan di dalam kotak panduan, lalu klik{' '}
                      <strong className="text-emerald-300">Mulai Hitung</strong> untuk memulai sesi.
                    </span>
                  </div>
                </div>
                {onStartSession && (
                  <Button
                    type="button"
                    size="sm"
                    onClick={onStartSession}
                    className="bg-emerald-600/90 hover:bg-emerald-600 backdrop-blur-sm text-white text-xs font-bold h-8 px-3.5 shrink-0 w-full sm:w-auto cursor-pointer shadow-sm border border-emerald-400/40"
                  >
                    <Play className="size-3.5 mr-1.5 fill-white" />
                    <span>Mulai Hitung</span>
                  </Button>
                )}
              </div>
            )}
          </>
        )}

        {/* Fallback Display When Camera Is Off or Errored */}
        {!isCameraActive && (
          <div className="relative z-20 flex flex-col items-center justify-center p-4 sm:p-6 text-center max-w-md w-full">
            <div className="size-11 sm:size-14 rounded-full bg-slate-800/90 flex items-center justify-center text-slate-400 mb-2.5 sm:mb-3 shadow-xs">
              <VideoOff className="size-5 sm:size-7" />
            </div>
            <h3 className="text-base sm:text-lg font-bold text-white mb-1">
              Kamera Belum Aktif
            </h3>
            <p className="text-[11px] sm:text-xs text-slate-400 mb-3 sm:mb-4 max-w-xs sm:max-w-sm leading-relaxed">
              {cameraError ||
                'Aktifkan webcam laptop atau hubungkan kamera smartphone (HP) untuk posisi pengambilan dari atas meja.'}
            </p>
            <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-2.5 w-full max-w-sm">
              <Button
                onClick={onStartCamera}
                className="w-full bg-primary-600 hover:bg-primary-700 text-white text-xs px-3 sm:px-4 py-2 font-semibold shadow-xs h-9 cursor-pointer"
              >
                <Camera className="h-4 w-4 mr-2 shrink-0" />
                <span>Nyalakan Kamera Terapi</span>
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={onOpenPhoneConnectModal}
                className="w-full bg-slate-900/90 hover:bg-slate-800 text-emerald-400 hover:text-emerald-300 border-emerald-500/40 text-xs px-3 sm:px-4 py-2 font-semibold shadow-xs h-9 cursor-pointer"
              >
                <Smartphone className="h-4 w-4 mr-2 shrink-0" />
                <span>Hubungkan Kamera HP</span>
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Video Control Bar */}
      <div className="flex flex-col gap-2.5 pt-1 text-xs">
        {/* Baris 1: Pemilihan Sumber Kamera & Tombol Hentikan Kamera */}
        <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 min-w-0">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <label htmlFor="camera-select" className="text-muted-foreground font-medium shrink-0">
              Sumber Kamera:
            </label>
            <select
              id="camera-select"
              value={selectedCameraId}
              onChange={(e) => onSelectCamera(e.target.value)}
              disabled={isPhoneConnected}
              className="h-8 min-w-0 w-full sm:max-w-[280px] truncate rounded-md border border-input bg-background px-2.5 py-1 text-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:opacity-60"
            >
              {isPhoneConnected ? (
                <option value="phone">📱 Kamera HP (Wireless Top-Down)</option>
              ) : availableCameras.length > 0 ? (
                availableCameras.map((cam) => (
                  <option key={cam.deviceId} value={cam.deviceId}>
                    {cam.label}
                  </option>
                ))
              ) : (
                <option value="">Tidak Ada Kamera</option>
              )}
            </select>
          </div>

          {isCameraActive && (
            <Button
              variant="outline"
              size="sm"
              onClick={onStopCamera}
              className="h-8 text-xs text-rose-600 border-rose-200 hover:bg-rose-50 hover:text-rose-700 shrink-0 cursor-pointer"
            >
              Hentikan Kamera
            </Button>
          )}
        </div>

        {/* Baris 2: Visual, Audio, Landmark, & Balik Deteksi */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-2 border-t border-border/60">
          <label className="flex items-center gap-1.5 cursor-pointer text-muted-foreground hover:text-foreground shrink-0 select-none">
            <input
              type="checkbox"
              checked={showGuide}
              onChange={(e) => setShowGuide(e.target.checked)}
              className="rounded border-input text-primary-600 focus:ring-primary-500"
            />
            <Scan className="h-3.5 w-3.5" />
            <span>Kotak Panduan</span>
          </label>

          <label className="flex items-center gap-1.5 cursor-pointer text-muted-foreground hover:text-foreground shrink-0 select-none">
            <input
              type="checkbox"
              checked={showLandmarks}
              onChange={(e) => onToggleLandmarks(e.target.checked)}
              className="rounded border-input text-primary-600 focus:ring-primary-500"
            />
            <Eye className="h-3.5 w-3.5" />
            <span>Landmarks</span>
          </label>

          <label className="flex items-center gap-1.5 cursor-pointer text-muted-foreground hover:text-foreground shrink-0 select-none">
            <input
              type="checkbox"
              checked={audioEnabled}
              onChange={(e) => onToggleAudio(e.target.checked)}
              className="rounded border-input text-primary-600 focus:ring-primary-500"
            />
            <Volume2 className="h-3.5 w-3.5" />
            <span>Audio Chime</span>
          </label>

          <button
            type="button"
            onClick={onToggleInvertDetection}
            className={`sm:ml-auto flex items-center gap-1.5 text-xs py-1 px-2.5 rounded-md border transition-colors cursor-pointer active:scale-95 shrink-0 ${
              invertHandDetection
                ? 'bg-amber-50 border-amber-300 text-amber-900 font-semibold shadow-xs'
                : 'bg-background hover:bg-secondary-100 border-input text-muted-foreground hover:text-foreground'
            }`}
            title="Balik arah deteksi tangan Kanan / Kiri jika posisi kamera terbalik"
          >
            <ArrowLeftRight className="size-3.5 text-primary-600" />
            <span>{invertHandDetection ? 'Deteksi: Dibalik' : 'Balik Deteksi'}</span>
          </button>
        </div>
      </div>
    </div>
  )
}
