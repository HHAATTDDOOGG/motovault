import { useEffect, useRef, useState } from 'react'
import QRCode from 'qrcode'
import { QrCode, Download } from 'lucide-react'
import { GlassCard } from '@/components/glass/GlassCard'
import { GlassButton } from '@/components/glass/GlassButton'
import type { Motorcycle } from '@/types'

interface QRCodeCardProps {
  motorcycle: Motorcycle
}

export function QRCodeCard({ motorcycle }: QRCodeCardProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [expanded, setExpanded] = useState(false)

  const qrData = JSON.stringify({
    app: 'MotoVault',
    id: motorcycle.id,
    name: motorcycle.name,
    year: motorcycle.year,
    manufacturer: motorcycle.manufacturer,
    model: motorcycle.model,
    odo: motorcycle.current_odo,
  })

  useEffect(() => {
    if (!canvasRef.current) return
    QRCode.toCanvas(canvasRef.current, qrData, {
      width: expanded ? 260 : 120,
      margin: 2,
      color: {
        dark: '#ffffff',
        light: '#00000000',
      },
    }).catch(console.error)
  }, [qrData, expanded])

  async function handleDownload() {
    if (!canvasRef.current) return
    const url = canvasRef.current.toDataURL('image/png')
    const a = document.createElement('a')
    a.href = url
    a.download = `${motorcycle.name.replace(/\s+/g, '_')}_qr.png`
    a.click()
  }

  return (
    <GlassCard padding="md">
      <button
        onClick={() => setExpanded(v => !v)}
        className="flex items-center gap-3 w-full"
      >
        <div className="w-9 h-9 rounded-xl bg-white/[0.06] border border-white/10
                        flex items-center justify-center flex-shrink-0">
          <QrCode size={18} className="text-white/60" />
        </div>
        <div className="flex-1 text-left">
          <p className="text-sm font-semibold text-white">QR Code</p>
          <p className="text-xs text-white/40">Share motorcycle profile</p>
        </div>
        <span className="text-xs text-white/30">{expanded ? 'Collapse' : 'Expand'}</span>
      </button>

      {expanded && (
        <div className="flex flex-col items-center gap-4 mt-4 pt-4 border-t border-white/[0.06]">
          <canvas
            ref={canvasRef}
            className="rounded-xl"
            style={{ imageRendering: 'pixelated' }}
          />
          <div className="text-center">
            <p className="text-sm font-medium text-white">{motorcycle.name}</p>
            <p className="text-xs text-white/40">
              {motorcycle.year} {motorcycle.manufacturer} {motorcycle.model}
            </p>
          </div>
          <GlassButton variant="default" size="sm" onClick={handleDownload}>
            <Download size={14} />
            Save QR Code
          </GlassButton>
        </div>
      )}
    </GlassCard>
  )
}
