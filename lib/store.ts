import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type Experience = 'classic' | 'vintage' | 'neon' | 'travel' | 'funny'
export type StripLayout = '1x4' | '2x2' | '1x3' | '3x3'
export type FrameTheme = string

export interface FilterSettings {
  brightness: number // 0–200 (100 = normal)
  contrast: number
  saturation: number
  preset: string // 'original' | 'vintage' | 'warm' | 'cool' | 'bw' | etc.
}

export interface PlacedSticker {
  id: string
  emoji: string
  x: number // percentage 0-1
  y: number // percentage 0-1
  size: number
  rotation?: number // angle in degrees
}

export interface CapturedPhoto {
  id: string
  dataUrl: string // base64 png
  filterSettings: FilterSettings
  timestamp: number
}

export interface PhotoboothState {
  // Wizard
  currentStep: number

  // Selections
  experience: Experience | null
  layout: StripLayout | null
  theme: FrameTheme | null

  // Capture
  photos: CapturedPhoto[]
  filterSettings: FilterSettings
  photoFilters: Record<string, string>
  mirrorMode: boolean
  countdownSeconds: number
  stickers: PlacedSticker[]
  caption: string
  retakePhotoId: string | null

  // Actions
  setStep: (step: number) => void
  setExperience: (e: Experience) => void
  setLayout: (l: StripLayout) => void
  setTheme: (t: FrameTheme) => void
  addPhoto: (photo: CapturedPhoto) => void
  replacePhoto: (id: string, p: CapturedPhoto) => void
  removePhoto: (id: string) => void
  reorderPhotos: (photos: CapturedPhoto[]) => void
  setFilterSettings: (f: Partial<FilterSettings>) => void
  setPhotoFilters: (f: Record<string, string>) => void
  setMirrorMode: (v: boolean) => void
  setCountdown: (s: number) => void
  setStickers: (stickers: PlacedSticker[]) => void
  setCaption: (caption: string) => void
  setRetakePhotoId: (id: string | null) => void
  reset: () => void
}

const DEFAULT_FILTER: FilterSettings = {
  brightness: 100,
  contrast: 100,
  saturation: 100,
  preset: 'original',
}

export const layoutPhotoCount: Record<StripLayout, number> = {
  '1x4': 4,
  '2x2': 4,
  '1x3': 3,
  '3x3': 9,
}

export const usePhotoboothStore = create<PhotoboothState>()(
  persist(
    (set) => ({
      currentStep: 0,
      experience: null,
      layout: null,
      theme: null,
      photos: [],
      filterSettings: DEFAULT_FILTER,
      photoFilters: {},
      mirrorMode: true,
      countdownSeconds: 3,
      stickers: [],
      caption: '',
      retakePhotoId: null,

      setStep: (step) => set({ currentStep: step }),
      setExperience: (experience) => set({ experience }),
      setLayout: (layout) => set({ layout }),
      setTheme: (theme) => set({ theme }),
      addPhoto: (photo) => set((s) => ({ photos: [...s.photos, photo] })),
      replacePhoto: (id, p) => set((s) => ({ photos: s.photos.map(photo => photo.id === id ? p : photo) })),
      removePhoto: (id) => set((s) => ({ photos: s.photos.filter((p) => p.id !== id) })),
      reorderPhotos: (photos) => set({ photos }),
      setFilterSettings: (f) =>
        set((s) => ({ filterSettings: { ...s.filterSettings, ...f } })),
      setPhotoFilters: (photoFilters) => set({ photoFilters }),
      setMirrorMode: (mirrorMode) => set({ mirrorMode }),
      setCountdown: (countdownSeconds) => set({ countdownSeconds }),
      setStickers: (stickers) => set({ stickers }),
      setCaption: (caption) => set({ caption }),
      setRetakePhotoId: (retakePhotoId) => set({ retakePhotoId }),
      reset: () =>
        set({
          currentStep: 0,
          experience: null,
          layout: null,
          theme: null,
          photos: [],
          filterSettings: DEFAULT_FILTER,
          photoFilters: {},
          mirrorMode: true,
          countdownSeconds: 3,
          stickers: [],
          caption: '',
          retakePhotoId: null,
        }),
    }),
    {
      name: 'echosnap-session',
      version: 2, // bump when schema changes — forces clean rehydration
      migrate: (old) => {
        // Carry forward safe scalar fields, discard any stale photo data
        const s = (old ?? {}) as Partial<PhotoboothState>
        return {
          currentStep: s.currentStep ?? 0,
          experience:  s.experience  ?? null,
          layout:      s.layout      ?? null,
          theme:       s.theme       ?? null,
          filterSettings: s.filterSettings ?? DEFAULT_FILTER,
          photoFilters: s.photoFilters ?? {},
          mirrorMode:  s.mirrorMode  ?? true,
          countdownSeconds: s.countdownSeconds ?? 3,
          stickers: s.stickers ?? [],
          caption: s.caption ?? '',
          retakePhotoId: s.retakePhotoId ?? null,
          // photos never persisted
        }
      },
      // ⚠️ Never persist `photos` — base64 PNGs are 200–800KB each and
      // will immediately blow the 5MB localStorage quota.
      partialize: (state) => ({
        currentStep: state.currentStep,
        experience:  state.experience,
        layout:      state.layout,
        theme:       state.theme,
        filterSettings: state.filterSettings,
        photoFilters: state.photoFilters,
        mirrorMode:  state.mirrorMode,
        countdownSeconds: state.countdownSeconds,
        stickers: state.stickers,
        caption: state.caption,
        retakePhotoId: state.retakePhotoId,
      }),
    }
  )
)

// CSS filter string from filter settings
export function buildCssFilter(f: FilterSettings): string {
  const presets: Record<string, string> = {
    original: '',
    bright: 'brightness(130%) contrast(110%) saturate(110%)',
    warm: 'brightness(105%) saturate(130%) sepia(20%)',
    cool: 'brightness(105%) saturate(80%) hue-rotate(20deg)',
    vintage: 'brightness(90%) contrast(90%) saturate(70%) sepia(30%)',
    sepia: 'sepia(100%)',
    bw: 'grayscale(100%)',
    film: 'brightness(95%) contrast(110%) saturate(80%) sepia(15%)',
    kodak: 'brightness(110%) contrast(105%) saturate(120%) sepia(10%)',
    polaroid: 'brightness(105%) contrast(90%) saturate(85%) sepia(25%)',
    cinematic: 'brightness(90%) contrast(130%) saturate(70%)',
    hdr: 'brightness(105%) contrast(140%) saturate(130%)',
    pastel: 'brightness(115%) contrast(85%) saturate(70%)',
    dream: 'brightness(110%) contrast(80%) saturate(90%) blur(0.5px)',
    noir: 'grayscale(100%) brightness(85%) contrast(140%)',
    glow: 'brightness(115%) contrast(90%) saturate(110%)',
  }

  const presetFilter = presets[f.preset] ?? ''
  const manual = `brightness(${f.brightness}%) contrast(${f.contrast}%) saturate(${f.saturation}%)`

  if (f.preset !== 'original') return presetFilter
  return manual
}
