import VideoPlayer from '@/components/VideoPlayer'

function App() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-card to-background p-4 md:p-8">
      {/* Header */}
      <header className="max-w-6xl mx-auto mb-8 text-center animate-fade-in">
        <h1 className="text-4xl md:text-5xl font-bold mb-3 bg-gradient-to-r from-primary via-primary-glow to-primary bg-clip-text text-transparent">
          本地视频播放器
        </h1>
        <p className="text-muted-foreground text-lg">
          支持本地文件 (MP4/WebM/OGG) 和在线视频 URL 播放
        </p>
      </header>

      {/* Video Player */}
      <main className="animate-fade-in" style={{ animationDelay: '0.1s' }}>
        <VideoPlayer />
      </main>

      {/* Keyboard shortcuts info */}
      <footer className="max-w-6xl mx-auto mt-8 text-center animate-fade-in" style={{ animationDelay: '0.2s' }}>
        <div className="inline-flex flex-wrap justify-center gap-4 text-xs text-muted-foreground bg-card/50 backdrop-blur-sm rounded-xl px-6 py-4 border border-border">
          <div className="flex items-center gap-2">
            <kbd className="px-2 py-1 bg-secondary rounded text-foreground font-mono">Space</kbd>
            <span>播放/暂停</span>
          </div>
          <div className="flex items-center gap-2">
            <kbd className="px-2 py-1 bg-secondary rounded text-foreground font-mono">←</kbd>
            <span>后退 10 秒</span>
          </div>
          <div className="flex items-center gap-2">
            <kbd className="px-2 py-1 bg-secondary rounded text-foreground font-mono">→</kbd>
            <span>前进 10 秒</span>
          </div>
          <div className="flex items-center gap-2">
            <kbd className="px-2 py-1 bg-secondary rounded text-foreground font-mono">↑↓</kbd>
            <span>音量调节</span>
          </div>
          <div className="flex items-center gap-2">
            <kbd className="px-2 py-1 bg-secondary rounded text-foreground font-mono">F</kbd>
            <span>全屏</span>
          </div>
          <div className="flex items-center gap-2">
            <kbd className="px-2 py-1 bg-secondary rounded text-foreground font-mono">M</kbd>
            <span>静音</span>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default App
