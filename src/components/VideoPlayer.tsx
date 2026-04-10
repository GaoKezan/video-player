import React, { useRef, useState, useEffect, useCallback } from 'react'
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize,
  Minimize,
  Upload,
  RotateCcw,
  FastForward,
  Zap,
  Link as LinkIcon,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { formatTime } from '@/lib/utils'

const SKIP_TIME = 10
const PLAYBACK_RATES = [0.5, 0.75, 1, 1.25, 1.5, 2]

interface VideoPlayerProps {
  className?: string
}

export default function VideoPlayer({ className }: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const progressRef = useRef<HTMLDivElement>(null)

  const [videoSrc, setVideoSrc] = useState<string>('')
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [buffered, setBuffered] = useState(0)
  const [volume, setVolume] = useState(1)
  const [isMuted, setIsMuted] = useState(false)
  const [playbackRate, setPlaybackRate] = useState(1)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [showControls, setShowControls] = useState(true)
  const [isLoading, setIsLoading] = useState(false)
  const [fileName, setFileName] = useState('')
  const [isDragging, setIsDragging] = useState(false)
  const [isSeeking, setIsSeeking] = useState(false)
  const [seekPreviewTime, setSeekPreviewTime] = useState<number | null>(null)
  const [hoverProgressPos, setHoverProgressPos] = useState<number | null>(null)
  const [showSpeedMenu, setShowSpeedMenu] = useState(false)

  // URL input state
  const [urlInput, setUrlInput] = useState('')
  const [urlError, setUrlError] = useState('')

  const controlsTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const speedMenuTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Auto-hide: pause=always show, play=start 5s countdown
  useEffect(() => {
    if (!isPlaying) {
      setShowControls(true)
      if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current)
      return
    }
    // When playing, start 5s hide timer
    if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current)
    controlsTimeoutRef.current = setTimeout(() => {
      setShowControls(false)
    }, 5000)
  }, [isPlaying])

  // Mouse enter: show immediately, reset timer
  const handleMouseEnter = () => {
    setShowControls(true)
    if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current)
    if (isPlaying) {
      controlsTimeoutRef.current = setTimeout(() => {
        setShowControls(false)
      }, 5000)
    }
  }

  // Mouse move: reset timer
  const handleMouseMove = () => {
    setShowControls(true)
    if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current)
    if (isPlaying) {
      controlsTimeoutRef.current = setTimeout(() => {
        setShowControls(false)
      }, 5000)
    }
  }

  // Mouse leave: start 5s hide timer
  const handleMouseLeave = () => {
    if (isPlaying) {
      if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current)
      controlsTimeoutRef.current = setTimeout(() => {
        setShowControls(false)
      }, 5000)
    }
  }

  // Handle file selection
  const handleFileSelect = (file: File) => {
    if (file && file.type.startsWith('video/')) {
      const url = URL.createObjectURL(file)
      setVideoSrc(url)
      setFileName(file.name)
      setIsPlaying(false)
      setCurrentTime(0)
      setBuffered(0)
    }
  }

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) handleFileSelect(file)
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) handleFileSelect(file)
  }

  // Handle URL input
  const handleUrlSubmit = useCallback(() => {
    const url = urlInput.trim()
    if (!url) {
      setUrlError('请输入视频 URL')
      return
    }
    if (!/^https?:\/\/.+/i.test(url)) {
      setUrlError('请输入有效的 HTTP/HTTPS 链接')
      return
    }
    setUrlError('')
    setVideoSrc(url)
    setFileName(url.split('/').pop() || url)
    setIsPlaying(false)
    setCurrentTime(0)
    setBuffered(0)
    setUrlInput('')
  }, [urlInput])

  const handleUrlKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleUrlSubmit()
    }
  }

  // Play/Pause
  const togglePlay = useCallback(() => {
    const video = videoRef.current
    if (!video) return
    if (isPlaying) {
      video.pause()
    } else {
      video.play()
    }
    setIsPlaying(!isPlaying)
  }, [isPlaying])

  // Skip
  const skip = useCallback((seconds: number) => {
    const video = videoRef.current
    if (!video) return
    video.currentTime = Math.max(0, Math.min(video.duration, video.currentTime + seconds))
  }, [])

  // Volume
  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVolume = parseFloat(e.target.value)
    setVolume(newVolume)
    if (videoRef.current) {
      videoRef.current.volume = newVolume
    }
    setIsMuted(newVolume === 0)
  }

  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted
      setIsMuted(!isMuted)
    }
  }

  // Playback rate
  const handlePlaybackRateChange = (rate: number) => {
    setPlaybackRate(rate)
    if (videoRef.current) {
      videoRef.current.playbackRate = rate
    }
    setShowSpeedMenu(false)
  }

  // Fullscreen
  const toggleFullscreen = () => {
    const container = containerRef.current
    if (!container) return
    if (!document.fullscreenElement) {
      container.requestFullscreen()
      setIsFullscreen(true)
    } else {
      document.exitFullscreen()
      setIsFullscreen(false)
    }
  }

  // Get progress position from mouse event
  const getProgressPosition = (e: React.MouseEvent<HTMLDivElement>): number => {
    const progress = progressRef.current
    if (!progress) return 0
    const rect = progress.getBoundingClientRect()
    return Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width))
  }

  // Progress bar handlers for seeking
  const handleProgressMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    e.preventDefault()
    const video = videoRef.current
    if (!video || !duration) return

    setIsSeeking(true)
    const pos = getProgressPosition(e)
    const time = pos * duration
    setSeekPreviewTime(time)
    video.currentTime = time
    setCurrentTime(time)

    const handleMouseMove = (moveEvent: MouseEvent) => {
      const progress = progressRef.current
      if (!progress) return
      const rect = progress.getBoundingClientRect()
      const newPos = Math.max(0, Math.min(1, (moveEvent.clientX - rect.left) / rect.width))
      const newTime = newPos * duration
      setSeekPreviewTime(newTime)
      video.currentTime = newTime
      setCurrentTime(newTime)
    }

    const handleMouseUp = () => {
      setIsSeeking(false)
      setSeekPreviewTime(null)
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseup', handleMouseUp)
    }

    document.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('mouseup', handleMouseUp)
  }

  // Progress hover
  const handleProgressHover = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isSeeking) return
    const pos = getProgressPosition(e)
    setHoverProgressPos(pos)
    setSeekPreviewTime(pos * duration)
  }

  const handleProgressLeave = () => {
    if (!isSeeking) {
      setHoverProgressPos(null)
      setSeekPreviewTime(null)
    }
  }

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!videoSrc) return
      switch (e.key) {
        case ' ':
        case 'k':
          e.preventDefault()
          togglePlay()
          break
        case 'ArrowLeft':
          e.preventDefault()
          skip(-SKIP_TIME)
          break
        case 'ArrowRight':
          e.preventDefault()
          skip(SKIP_TIME)
          break
        case 'ArrowUp':
          e.preventDefault()
          setVolume((prev) => {
            const newVol = Math.min(1, prev + 0.1)
            if (videoRef.current) videoRef.current.volume = newVol
            return newVol
          })
          break
        case 'ArrowDown':
          e.preventDefault()
          setVolume((prev) => {
            const newVol = Math.max(0, prev - 0.1)
            if (videoRef.current) videoRef.current.volume = newVol
            return newVol
          })
          break
        case 'f':
          e.preventDefault()
          toggleFullscreen()
          break
        case 'm':
          e.preventDefault()
          toggleMute()
          break
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [videoSrc, togglePlay, skip])

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement)
    }
    document.addEventListener('fullscreenchange', handleFullscreenChange)
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange)
  }, [])

  useEffect(() => {
    return () => {
      // Only revoke blob URLs (local files), not online URLs
      if (videoSrc && videoSrc.startsWith('blob:')) {
        URL.revokeObjectURL(videoSrc)
      }
    }
  }, [videoSrc])

  // Buffer progress
  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    const handleProgress = () => {
      if (video.buffered.length > 0) {
        const bufferedEnd = video.buffered.end(video.buffered.length - 1)
        setBuffered(bufferedEnd)
      }
    }
    video.addEventListener('progress', handleProgress)
    return () => video.removeEventListener('progress', handleProgress)
  }, [videoSrc])

  // Upload area
  if (!videoSrc) {
    return (
      <div
        className={`w-full max-w-6xl mx-auto ${className}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <div
          className={`relative border-2 border-dashed rounded-2xl p-10 text-center transition-all duration-300 ${
            isDragging
              ? 'border-primary bg-primary/10 drop-zone-active scale-105'
              : 'border-muted-foreground/30 hover:border-primary/50 hover:bg-card/50'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="video/mp4,video/webm,video/ogg"
            onChange={onFileChange}
            className="hidden"
          />
          <div className="flex flex-col items-center gap-6">
            <div className="p-6 rounded-full bg-gradient-to-br from-primary/20 to-primary/5 backdrop-blur-sm">
              <Upload className="w-12 h-12 text-primary" />
            </div>
            <div className="space-y-2">
              <h2 className="text-2xl font-bold bg-gradient-to-r from-primary to-primary-glow bg-clip-text text-transparent">
                选择视频文件
              </h2>
              <p className="text-muted-foreground">支持 MP4、WebM、OGG 格式</p>
            </div>
            <Button
              onClick={() => fileInputRef.current?.click()}
              variant="default"
              size="lg"
              className="gap-2"
            >
              <Upload className="w-4 h-4" />
              选择本地文件
            </Button>
            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              <span className="px-3 py-1 rounded-full bg-secondary">MP4</span>
              <span className="px-3 py-1 rounded-full bg-secondary">WebM</span>
              <span className="px-3 py-1 rounded-full bg-secondary">OGG</span>
            </div>
          </div>

          {/* Divider */}
          <div className="flex items-center gap-4 my-8">
            <div className="flex-1 h-px bg-border" />
            <span className="text-sm text-muted-foreground">或通过 URL 播放在线视频</span>
            <div className="flex-1 h-px bg-border" />
          </div>

          {/* URL Input */}
          <div className="max-w-2xl mx-auto w-full">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  type="url"
                  value={urlInput}
                  onChange={(e) => {
                    setUrlInput(e.target.value)
                    setUrlError('')
                  }}
                  onKeyDown={handleUrlKeyDown}
                  placeholder="粘贴视频链接 (MP4/WebM/OGG)，按 Enter 播放"
                  className="w-full pl-10 pr-4 py-3 rounded-lg border border-border bg-background text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                />
              </div>
              <Button
                onClick={handleUrlSubmit}
                variant="default"
                size="lg"
                className="gap-2 whitespace-nowrap"
              >
                <Play className="w-4 h-4" />
                播放
              </Button>
            </div>
            {urlError && (
              <p className="mt-2 text-xs text-red-400 text-left">{urlError}</p>
            )}
            <p className="mt-3 text-xs text-muted-foreground text-left">
              示例：从网站控制台获取的 thefile2 或 thefile1 值直接粘贴即可
            </p>
          </div>
        </div>
      </div>
    )
  }

  // Computed values
  const progressPercent = duration ? (currentTime / duration) * 100 : 0
  const bufferedPercent = duration ? (buffered / duration) * 100 : 0
  const previewPercent = hoverProgressPos !== null ? hoverProgressPos * 100 : progressPercent

  // Speed menu
  const speedMenu = (
    <div className="relative">
      <button
        onClick={() => setShowSpeedMenu(!showSpeedMenu)}
        onMouseEnter={() => {
          if (speedMenuTimeoutRef.current) clearTimeout(speedMenuTimeoutRef.current)
          setShowSpeedMenu(true)
        }}
        onMouseLeave={() => {
          speedMenuTimeoutRef.current = setTimeout(() => setShowSpeedMenu(false), 200)
        }}
        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
          playbackRate !== 1
            ? 'bg-primary text-white shadow-lg shadow-primary/30'
            : 'bg-white/10 text-white/80 hover:bg-white/20 hover:text-white'
        }`}
      >
        <Zap className="w-3.5 h-3.5" />
        <span>{playbackRate}x</span>
        <ChevronDownIcon className={`w-3 h-3 transition-transform ${showSpeedMenu ? 'rotate-180' : ''}`} />
      </button>

      {showSpeedMenu && (
        <div
          className="absolute bottom-full mb-3 left-1/2 -translate-x-1/2 bg-gray-900/95 backdrop-blur-custom rounded-xl border border-white/10 shadow-2xl p-2 min-w-[140px] z-50"
          onMouseEnter={() => {
            if (speedMenuTimeoutRef.current) clearTimeout(speedMenuTimeoutRef.current)
          }}
          onMouseLeave={() => {
            speedMenuTimeoutRef.current = setTimeout(() => setShowSpeedMenu(false), 200)
          }}
        >
          <div className="text-[10px] text-white/40 uppercase tracking-wider px-3 py-1.5 font-semibold">播放速度</div>
          {PLAYBACK_RATES.map((rate) => (
            <button
              key={rate}
              onClick={() => handlePlaybackRateChange(rate)}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-all ${
                playbackRate === rate
                  ? 'bg-primary text-white'
                  : 'text-white/70 hover:bg-white/10 hover:text-white'
              }`}
            >
              <span className="font-medium">{rate === 1 ? '正常' : `${rate}x`}</span>
              {playbackRate === rate && (
                <div className="w-2 h-2 rounded-full bg-white" />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  )

  return (
    <div
      ref={containerRef}
      className={`relative w-full max-w-6xl mx-auto bg-black rounded-2xl overflow-hidden shadow-2xl ${className}`}
      onMouseEnter={handleMouseEnter}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {/* Video element */}
      <video
        ref={videoRef}
        src={videoSrc}
        className="w-full aspect-video cursor-pointer"
        onClick={togglePlay}
        onTimeUpdate={(e) => !isSeeking && setCurrentTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => {
          setDuration(e.currentTarget.duration)
          setIsLoading(false)
        }}
        onWaiting={() => setIsLoading(true)}
        onCanPlay={() => setIsLoading(false)}
        onEnded={() => setIsPlaying(false)}
      />

      {/* Loading indicator */}
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="loading-spinner" />
        </div>
      )}

      {/* Speed indicator overlay */}
      {playbackRate !== 1 && isPlaying && (
        <div className="absolute top-4 left-4 px-3 py-1.5 bg-primary/80 backdrop-blur-custom rounded-full text-white text-sm font-bold shadow-lg animate-fade-in">
          {playbackRate}x 倍速
        </div>
      )}

      {/* Controls overlay */}
      <div
        className={`absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent px-4 md:px-6 pb-4 md:pb-6 pt-16 md:pt-20 transition-all duration-300 ${
          showControls ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-full pointer-events-none'
        }`}
      >
        {/* Enhanced Progress bar */}
        <div
          ref={progressRef}
          className="relative mb-3 md:mb-4 cursor-pointer group py-2 -my-2"
          onMouseDown={handleProgressMouseDown}
          onMouseMove={handleProgressHover}
          onMouseLeave={handleProgressLeave}
        >
          {/* Hover tooltip */}
          {seekPreviewTime !== null && hoverProgressPos !== null && (
            <div
              className="absolute -top-8 transform -translate-x-1/2 bg-gray-800 text-white text-xs font-medium px-2 py-1 rounded-md shadow-lg pointer-events-none z-10"
              style={{ left: `${hoverProgressPos * 100}%` }}
            >
              {formatTime(seekPreviewTime)}
              {/* Tooltip arrow */}
              <div className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0 border-l-[5px] border-r-[5px] border-t-[5px] border-transparent border-t-gray-800" />
            </div>
          )}

          {/* Track background */}
          <div className="relative h-1.5 bg-white/20 rounded-full overflow-visible group-hover:h-2 transition-all">
            {/* Buffered progress */}
            <div
              className="absolute inset-y-0 left-0 bg-white/20 rounded-full"
              style={{ width: `${bufferedPercent}%` }}
            />

            {/* Played progress */}
            <div
              className="absolute inset-y-0 left-0 bg-gradient-to-r from-primary via-primary to-primary-glow rounded-full transition-[width] duration-75"
              style={{ width: `${isSeeking ? previewPercent : progressPercent}%` }}
            />

            {/* Hover preview line */}
            {hoverProgressPos !== null && !isSeeking && (
              <div
                className="absolute inset-y-0 w-0.5 bg-white/50 rounded-full"
                style={{ left: `${hoverProgressPos * 100}%` }}
              />
            )}

            {/* Thumb handle */}
            <div
              className={`absolute top-1/2 -translate-y-1/2 rounded-full shadow-lg transition-all duration-150 ${
                isSeeking
                  ? 'w-5 h-5 bg-white scale-110'
                  : 'w-3.5 h-3.5 bg-white opacity-0 group-hover:opacity-100 scale-100'
              }`}
              style={{
                left: `${isSeeking ? previewPercent : progressPercent}%`,
                transform: `translate(-50%, -50%) scale(${isSeeking ? 1.2 : 1})`,
              }}
            >
              {/* Glow effect */}
              <div className={`absolute inset-0 rounded-full ${
                isSeeking ? 'bg-white/30 blur-md -m-1' : 'bg-primary/30 blur-md -m-0.5 opacity-0 group-hover:opacity-100'
              }`} />
            </div>
          </div>
        </div>

        {/* Control buttons row */}
        <div className="flex items-center justify-between gap-2 md:gap-4">
          {/* Left controls */}
          <div className="flex items-center gap-1 md:gap-2">
            {/* Play/Pause */}
            <button
              onClick={togglePlay}
              className="flex items-center justify-center w-10 h-10 md:w-12 md:h-12 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-custom text-white transition-all hover:scale-110 active:scale-95"
            >
              {isPlaying ? (
                <Pause className="w-5 h-5 md:w-6 md:h-6" />
              ) : (
                <Play className="w-5 h-5 md:w-6 md:h-6 ml-0.5" />
              )}
            </button>

            {/* Skip backward */}
            <button
              onClick={() => skip(-SKIP_TIME)}
              className="flex items-center justify-center w-9 h-9 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition-all"
              title={`后退 ${SKIP_TIME} 秒`}
            >
              <RotateCcw className="w-4 h-4 md:w-5 md:h-5" />
            </button>

            {/* Skip forward */}
            <button
              onClick={() => skip(SKIP_TIME)}
              className="flex items-center justify-center w-9 h-9 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition-all"
              title={`前进 ${SKIP_TIME} 秒`}
            >
              <FastForward className="w-4 h-4 md:w-5 md:h-5" />
            </button>

            {/* Time display */}
            <div className="flex items-center text-white text-xs md:text-sm font-medium ml-1 md:ml-2 tabular-nums select-none">
              <span className="text-shadow font-semibold">{formatTime(currentTime)}</span>
              <span className="text-white/40 mx-1">/</span>
              <span className="text-white/60 text-shadow">{formatTime(duration)}</span>
            </div>
          </div>

          {/* Right controls */}
          <div className="flex items-center gap-2 md:gap-3">
            {/* Speed control */}
            {speedMenu}

            {/* Volume */}
            <div className="flex items-center gap-1 md:gap-2 group/volume">
              <button
                onClick={toggleMute}
                className="flex items-center justify-center w-9 h-9 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition-all"
              >
                {isMuted || volume === 0 ? (
                  <VolumeX className="w-4 h-4 md:w-5 md:h-5" />
                ) : (
                  <Volume2 className="w-4 h-4 md:w-5 md:h-5" />
                )}
              </button>
              <div className="w-0 overflow-hidden group-hover/volume:w-24 transition-all duration-300">
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  value={isMuted ? 0 : volume}
                  onChange={handleVolumeChange}
                  className="w-24"
                />
              </div>
            </div>

            {/* Fullscreen */}
            <button
              onClick={toggleFullscreen}
              className="flex items-center justify-center w-9 h-9 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition-all"
            >
              {isFullscreen ? (
                <Minimize className="w-4 h-4 md:w-5 md:h-5" />
              ) : (
                <Maximize className="w-4 h-4 md:w-5 md:h-5" />
              )}
            </button>
          </div>
        </div>

        {/* File name */}
        {fileName && (
          <div className="mt-2 md:mt-3 text-white/50 text-xs truncate max-w-[200px] md:max-w-md">
            {fileName}
          </div>
        )}
      </div>

      {/* Big play button */}
      {!isPlaying && !isLoading && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="p-5 md:p-6 rounded-full bg-white/15 backdrop-blur-custom shadow-2xl animate-fade-in border border-white/20">
            <Play className="w-10 h-10 md:w-12 md:h-12 text-white ml-1" />
          </div>
        </div>
      )}

      {/* Change file button */}
      <div
        className={`absolute top-3 md:top-4 right-3 md:right-4 transition-opacity ${
          showControls ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <button
          onClick={() => {
            setVideoSrc('')
            setFileName('')
            setIsPlaying(false)
          }}
          className="px-3 py-1.5 bg-white/10 hover:bg-white/20 backdrop-blur-custom text-white text-xs rounded-lg transition-all"
        >
          更换视频
        </button>
      </div>
    </div>
  )
}

// Chevron down icon component
function ChevronDownIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="6 9 12 15 18 9" />
    </svg>
  )
}
