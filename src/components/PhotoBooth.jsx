import { useState, useEffect, useRef, useCallback } from 'react'
import useCamera from '../hooks/useCamera'

// Capture states
const CAPTURE_STATES = {
  READY: 'ready',
  COUNTDOWN: 'countdown',
  FLASH: 'flash',
  CAPTURED: 'captured',
  COMPLETE: 'complete',
}

// Ring light tone presets
const RING_LIGHT_TONES = {
  warm: { id: 'warm', name: 'Warm', cssClass: 'ring-light-warm', icon: '🌅' },
  neutral: { id: 'neutral', name: 'Neutral', cssClass: 'ring-light-neutral', icon: '⚪' },
  cool: { id: 'cool', name: 'Cool', cssClass: 'ring-light-cool', icon: '❄️' },
}

function PhotoBooth({ layout, orientation, onComplete, onBack }) {
  const videoRef = useRef(null)
  const canvasRef = useRef(null)

const targetAspectRatio =
  layout?.cameraAspectByOrientation?.[orientation?.id] ||
  (orientation?.id === "horizontal" ? 16 / 9 : 9 / 16)


const isCameraHorizontal = orientation?.id === "horizontal"

  const getPopupSize = () => {
    if (isCameraHorizontal) {
      return { width: '720px', maxHeight: '85vh' }
    }
    return { width: '428px', maxHeight: '90vh' }
  }

  const { stream, error, isLoading, startCamera, stopCamera } =
    useCamera({ aspectRatio: targetAspectRatio })

const cameraFrameAspect =
  orientation?.id === "horizontal" ? '16 / 9' : '9 / 16'

  const [captureState, setCaptureState] = useState(CAPTURE_STATES.READY)
  const [countdown, setCountdown] = useState(3)
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0)
  const [capturedPhotos, setCapturedPhotos] = useState([])
  const [videoDimensions, setVideoDimensions] = useState({ width: 0, height: 0 })

  const [ringLightOn, setRingLightOn] = useState(false)
  const [ringLightTone, setRingLightTone] = useState(RING_LIGHT_TONES.neutral)

  const toneOptions = Object.values(RING_LIGHT_TONES)
  const totalPhotos = layout?.shots || 4
  const countdownDuration = 3

  // Init camera
  useEffect(() => {
    startCamera()
    return () => stopCamera()
  }, [startCamera, stopCamera])

  // Attach stream
  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream
      videoRef.current.onloadedmetadata = () => {
        setVideoDimensions({
          width: videoRef.current.videoWidth,
          height: videoRef.current.videoHeight,
        })
      }
    }
  }, [stream])

  // Crop calculation
  const calculateCropRegion = useCallback(() => {
    if (!videoDimensions.width || !videoDimensions.height) return null

    const videoAspect = videoDimensions.width / videoDimensions.height
    let srcX = 0,
      srcY = 0,
      srcWidth = videoDimensions.width,
      srcHeight = videoDimensions.height

    if (videoAspect > targetAspectRatio) {
      srcWidth = videoDimensions.height * targetAspectRatio
      srcX = (videoDimensions.width - srcWidth) / 2
    } else {
      srcHeight = videoDimensions.width / targetAspectRatio
      srcY = (videoDimensions.height - srcHeight) / 2
    }

    return { srcX, srcY, srcWidth, srcHeight }
  }, [videoDimensions, targetAspectRatio])

  // Capture photo
  const capturePhoto = useCallback(() => {
    if (!videoRef.current || !canvasRef.current) return null

    const crop = calculateCropRegion()
    if (!crop) return null

    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')

    const scale = Math.min(Math.max(window.devicePixelRatio || 1, 1.3), 2)
    const width = (orientation?.width || 1080) * scale
    const height = width / targetAspectRatio

    canvas.width = width
    canvas.height = height

    ctx.save()
    ctx.translate(canvas.width, 0)
    ctx.scale(-1, 1)
    ctx.drawImage(
      videoRef.current,
      crop.srcX,
      crop.srcY,
      crop.srcWidth,
      crop.srcHeight,
      0,
      0,
      canvas.width,
      canvas.height
    )
    ctx.restore()

    return canvas.toDataURL('image/png')
  }, [calculateCropRegion, orientation, targetAspectRatio])

  // Start capture
  const startCapture = useCallback(() => {
    setCaptureState(CAPTURE_STATES.COUNTDOWN)
    setCapturedPhotos([])
    setCurrentPhotoIndex(0)
    setCountdown(countdownDuration)
  }, [countdownDuration])

  // Countdown logic
  useEffect(() => {
    if (captureState !== CAPTURE_STATES.COUNTDOWN) return

    if (countdown > 0) {
      const t = setTimeout(() => setCountdown(c => c - 1), 1000)
      return () => clearTimeout(t)
    }

    const t = setTimeout(() => {
      const photo = capturePhoto()
      if (!photo) return

      setCapturedPhotos(p => [...p, photo])

      if (currentPhotoIndex + 1 < totalPhotos) {
        setCurrentPhotoIndex(i => i + 1)
        setCountdown(countdownDuration)
      } else {
        setCaptureState(CAPTURE_STATES.COMPLETE)
      }
    }, 200)

    return () => clearTimeout(t)
  }, [
    captureState,
    countdown,
    capturePhoto,
    currentPhotoIndex,
    totalPhotos,
    countdownDuration,
  ])

  // Complete callback
  useEffect(() => {
    if (
      captureState === CAPTURE_STATES.COMPLETE &&
      capturedPhotos.length === totalPhotos
    ) {
      const t = setTimeout(() => onComplete(capturedPhotos), 500)
      return () => clearTimeout(t)
    }
  }, [captureState, capturedPhotos, totalPhotos, onComplete])

  if (error) {
    return <div className="text-white p-10 text-center">{error}</div>
  }

  if (isLoading) {
    return <div className="text-white p-10 text-center">Loading camera...</div>
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div
        className="relative rounded-3xl overflow-hidden bg-black flex flex-col"
        style={{
          ...getPopupSize(),
          height: isCameraHorizontal ? '72vh' : '88vh',
        }}
      >
        {/* HEADER GRADIENT */}
        <div className="absolute top-0 left-0 right-0 z-40">
          <div className="h-28 bg-gradient-to-b from-black/80 via-black/40 to-transparent" />
          <div className="absolute top-4 left-6 right-6 flex justify-between items-center">
            <button onClick={onBack} className="text-white font-semibold">
              ← Kembali
            </button>
            <span className="text-white font-semibold">{layout?.name}</span>
          </div>
        </div>

        {/* CAMERA */}
        <div className="relative flex-1 px-6 pt-20 pb-32">
          <div
            className="relative w-full h-full rounded-2xl overflow-hidden bg-black"
            style={{ aspectRatio: cameraFrameAspect }}
          >
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="absolute inset-0 w-full h-full object-cover camera-mirror"
            />

            {ringLightOn && (
              <div className={`absolute inset-0 z-10 ${ringLightTone.cssClass}`} />
            )}

            {captureState === CAPTURE_STATES.COUNTDOWN && countdown > 0 && (
              <div className="absolute inset-0 flex items-center justify-center z-30">
                <span className="text-white text-[120px] font-extrabold">
                  {countdown}
                </span>
              </div>
            )}
          </div>

          {/* CAPTURED PHOTOS PREVIEW */}
          {capturedPhotos.length > 0 && (
            <div className="absolute bottom-36 left-0 right-0 z-30 px-6">
              <div
                className="flex gap-2 justify-center transition-transform duration-300"
                style={{
                  transform: `translateX(-${Math.max(
                    0,
                    (capturedPhotos.length - 1) * 32
                  )}px)`,
                }}
              >
                {capturedPhotos.map((photo, index) => (
                  <div
                    key={index}
                    className="w-14 h-20 rounded-xl overflow-hidden border border-white/40 bg-black flex-shrink-0"
                  >
                    <img
                      src={photo}
                      alt={`Photo ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* BOTTOM GRADIENT + CONTROLS */}
<div className="absolute bottom-0 left-0 right-0 z-40">
  <div className="h-36 bg-gradient-to-t from-black/90 via-black/50 to-transparent" />

  <div className="absolute bottom-6 left-6 right-6">
<div className="relative flex items-center justify-between">

      {/* LEFT – FLASH */}
      <div className="flex-1 flex justify-start">
        <button
          onClick={() => setRingLightOn(o => !o)}
          className="
            w-12 h-12
            rounded-full
            flex items-center justify-center
            bg-[#7C3AED]/20
            text-[#7C3AED]
          "
        >
          ⚡
        </button>
      </div>

      {/* CENTER – SHUTTER (FIXED CENTER) */}
      <div className="absolute left-1/2 -translate-x-1/2">
        <button
          onClick={startCapture}
          className="
            w-20 h-20
            rounded-full
            flex items-center justify-center
            border-2 border-white/80
            active:scale-95
            transition
          "
        >
          <div className="w-14 h-14 rounded-full bg-white" />
        </button>
      </div>

      {/* RIGHT – UPLOAD */}
<div className="flex justify-end items-center">
  <button
     className="
    inline-flex
    items-center
    justify-center
    px-[16px]
    py-[9px]
    rounded-full
    bg-[#7C3AED]
    text-white
    font-['Helvetica_Neue']
    text-[14px]
    font-medium
    leading-normal
    h-auto
    self-center
  "
  >
    Unggah foto
  </button>
</div>

    </div>
  </div>
</div>


        <canvas ref={canvasRef} className="hidden" />
      </div>
    </div>
  )
}

export default PhotoBooth
