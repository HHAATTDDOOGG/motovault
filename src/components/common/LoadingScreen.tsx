export function LoadingScreen() {
  return (
    <div className="fixed inset-0 bg-[#0a0a0a] flex items-center justify-center z-50">
      <div className="flex flex-col items-center gap-6">
        {/* Logo */}
        <div className="w-20 h-20 rounded-[22px] bg-[rgba(0,48,135,0.8)] border border-[rgba(0,102,204,0.3)]
                        flex items-center justify-center shadow-[0_0_40px_rgba(0,102,204,0.4)]
                        backdrop-blur-xl">
          <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
            <circle cx="20" cy="20" r="14" stroke="#0066CC" strokeWidth="2.5"/>
            <circle cx="20" cy="20" r="6"  fill="#0066CC"/>
            <path d="M20 6v4M20 30v4M6 20h4M30 20h4" stroke="#0066CC" strokeWidth="2" strokeLinecap="round"/>
            <circle cx="20" cy="20" r="10" stroke="rgba(0,102,204,0.3)" strokeWidth="1.5" strokeDasharray="2 3"/>
          </svg>
        </div>

        {/* Name */}
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white tracking-tight">MotoVault</h1>
          <p className="text-sm text-white/40 mt-1">Loading your garage...</p>
        </div>

        {/* Spinner */}
        <div className="flex gap-1.5">
          {[0, 1, 2].map(i => (
            <div
              key={i}
              className="w-1.5 h-1.5 rounded-full bg-[#0066CC]"
              style={{
                animation: `pulse 1.2s ease-in-out ${i * 0.2}s infinite`,
              }}
            />
          ))}
        </div>
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 0.3; transform: scale(0.8); }
          50% { opacity: 1; transform: scale(1.2); }
        }
      `}</style>
    </div>
  )
}
