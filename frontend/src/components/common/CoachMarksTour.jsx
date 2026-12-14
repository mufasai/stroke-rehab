import React, { useState, useEffect, useCallback } from 'react'
import { useLocation } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { X, ChevronRight, ChevronLeft, Check } from 'lucide-react'

const STORAGE_KEY = 'stroke_therapy_coach_marks_done'

const TOUR_STEPS = [
  {
    selector: '[data-tour="session-header-patient"]',
    title: '1. Pilih Pasien & Target Tangan',
    description:
      'Pilih nama pasien dari daftar, lalu pastikan target Tangan Kanan atau Kiri sudah sesuai dengan sisi tangan yang akan diterapi.',
  },
  {
    selector: '[data-tour="video-workspace"]',
    title: '2. Nyalakan Kamera Terapi',
    description:
      'Klik "Nyalakan Kamera Terapi" untuk memakai webcam laptop, atau pilih "Hubungkan Kamera HP" jika ingin menggunakan kamera HP dari atas meja.',
  },
  {
    selector: '[data-tour="btn-start-session"]',
    title: '3. Klik Mulai Hitung',
    description:
      'Saat kamera baru menyala, sistem masih dalam mode preview. Setelah tangan berada di dalam kotak panduan, klik tombol "Mulai Hitung" untuk mulai mencatat repetisi.',
  },
  {
    selector: '[data-tour="metrics-panel"]',
    title: '4. Pantau Metrik & Hasil Latihan',
    description:
      'Status gerakan, rentang bukaan jari (ROM), serta riwayat 10 repetisi akan tercatat otomatis di panel ini selama sesi berlangsung.',
  },
]

export function CoachMarksTour() {
  const location = useLocation()
  const [isOpen, setIsOpen] = useState(false)
  const [stepIndex, setStepIndex] = useState(0)
  const [targetRect, setTargetRect] = useState(null)

  const currentStep = TOUR_STEPS[stepIndex]

  const measureTarget = useCallback(() => {
    if (!isOpen || !currentStep) return
    const el = document.querySelector(currentStep.selector)
    if (!el) {
      setTargetRect(null)
      return
    }
    const rect = el.getBoundingClientRect()
    setTargetRect({
      top: rect.top,
      left: rect.left,
      width: rect.width,
      height: rect.height,
      bottom: rect.bottom,
      right: rect.right,
    })
  }, [isOpen, currentStep])

  // Auto-open on first visit when user enters /therapy
  useEffect(() => {
    if (location.pathname !== '/therapy' && location.pathname !== '/') return
    const params = new URLSearchParams(location.search)
    if (params.get('skipTour') === '1') return
    const done = localStorage.getItem(STORAGE_KEY)
    if (done !== 'true') {
      const timer = setTimeout(() => {
        setStepIndex(0)
        setIsOpen(true)
      }, 450)
      return () => clearTimeout(timer)
    }
  }, [location.pathname])

  // Allow reopening manually from Header button
  useEffect(() => {
    const handleOpenTour = () => {
      setStepIndex(0)
      setIsOpen(true)
    }
    window.addEventListener('open-coach-marks', handleOpenTour)
    return () => window.removeEventListener('open-coach-marks', handleOpenTour)
  }, [])

  // Scroll target into view and keep rect synced on resize/scroll
  useEffect(() => {
    if (!isOpen || !currentStep) return
    const el = document.querySelector(currentStep.selector)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' })
    }
    const raf = requestAnimationFrame(measureTarget)
    const timer = setTimeout(measureTarget, 280)

    window.addEventListener('resize', measureTarget)
    window.addEventListener('scroll', measureTarget, true)
    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(timer)
      window.removeEventListener('resize', measureTarget)
      window.removeEventListener('scroll', measureTarget, true)
    }
  }, [isOpen, stepIndex, currentStep, measureTarget])

  const closeTour = useCallback(() => {
    localStorage.setItem(STORAGE_KEY, 'true')
    setIsOpen(false)
  }, [])

  const handleNext = () => {
    if (stepIndex < TOUR_STEPS.length - 1) {
      setStepIndex((prev) => prev + 1)
    } else {
      closeTour()
    }
  }

  const handlePrev = () => {
    if (stepIndex > 0) {
      setStepIndex((prev) => prev - 1)
    }
  }

  if (!isOpen || !currentStep) return null

  const padding = 8
  const vw = typeof window !== 'undefined' ? window.innerWidth : 1280
  const vh = typeof window !== 'undefined' ? window.innerHeight : 800
  const cardWidth = Math.min(350, vw - 24)

  // Compute smart tooltip placement
  let cardTop = vh / 2 - 110
  let cardLeft = vw / 2 - cardWidth / 2

  if (targetRect) {
    const spaceBelow = vh - (targetRect.bottom + padding)
    const spaceAbove = targetRect.top - padding

    if (spaceBelow >= 210 || spaceBelow >= spaceAbove) {
      cardTop = Math.min(vh - 220, targetRect.bottom + padding + 12)
    } else {
      cardTop = Math.max(12, targetRect.top - padding - 205)
    }

    const preferredLeft = targetRect.left
    cardLeft = Math.max(12, Math.min(vw - cardWidth - 12, preferredLeft))
  }

  const isLastStep = stepIndex === TOUR_STEPS.length - 1

  return (
    <div className="fixed inset-0 z-[100] pointer-events-auto" role="dialog" aria-modal="true">
      {/* Clickable transparent backdrop when no target rect or to prevent accidental clicks */}
      {!targetRect && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-[1px]" onClick={closeTour} />
      )}

      {/* Spotlight Cutout around target element */}
      {targetRect && (
        <div
          className="fixed rounded-xl border-2 border-emerald-400 pointer-events-none transition-all duration-300 ease-out"
          style={{
            top: Math.max(4, targetRect.top - padding),
            left: Math.max(4, targetRect.left - padding),
            width: targetRect.width + padding * 2,
            height: targetRect.height + padding * 2,
            boxShadow: '0 0 0 9999px rgba(2, 6, 23, 0.72), 0 0 24px rgba(52, 211, 153, 0.45)',
          }}
        />
      )}

      {/* Coach Mark Card */}
      <div
        className="fixed z-[101] bg-card border border-border rounded-xl shadow-2xl p-4 transition-all duration-300 ease-out"
        style={{
          top: cardTop,
          left: cardLeft,
          width: cardWidth,
        }}
      >
        <div className="flex items-start justify-between gap-2 mb-2">
          <div className="inline-flex items-center text-[11px] font-bold uppercase tracking-wider text-primary-700 bg-primary-50 px-2 py-0.5 rounded-md">
            <span>
              Panduan {stepIndex + 1} / {TOUR_STEPS.length}
            </span>
          </div>
          <button
            type="button"
            onClick={closeTour}
            className="text-muted-foreground hover:text-foreground p-0.5 rounded-md transition-colors cursor-pointer"
            title="Lewati panduan"
          >
            <X className="size-4" />
          </button>
        </div>

        <h4 className="text-sm font-bold text-foreground mb-1.5">{currentStep.title}</h4>
        <p className="text-xs text-muted-foreground leading-relaxed mb-4">
          {currentStep.description}
        </p>

        {/* Step dots + action buttons */}
        <div className="flex items-center justify-between gap-2 pt-2 border-t border-border/70">
          <button
            type="button"
            onClick={closeTour}
            className="text-xs font-medium text-muted-foreground hover:text-foreground cursor-pointer"
          >
            Lewati
          </button>

          <div className="flex items-center gap-1.5">
            {stepIndex > 0 && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handlePrev}
                className="h-8 px-2.5 text-xs cursor-pointer"
              >
                <ChevronLeft className="size-3.5 mr-0.5" />
                Kembali
              </Button>
            )}
            <Button
              type="button"
              size="sm"
              onClick={handleNext}
              className="h-8 px-3 text-xs font-semibold bg-primary-600 hover:bg-primary-700 text-white cursor-pointer"
            >
              {isLastStep ? (
                <>
                  <Check className="size-3.5 mr-1" />
                  Selesai
                </>
              ) : (
                <>
                  Lanjut
                  <ChevronRight className="size-3.5 ml-0.5" />
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
