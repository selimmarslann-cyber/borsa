'use client'

// Advanced Token Chart Panel Component
// Professional trading chart with indicators, chart types, and volume

import { useState } from 'react'
import { AdvancedTokenChart, type ChartType, type IndicatorType } from './AdvancedTokenChart'
import { DepthChart } from './DepthChart'
import { calculateRSI, calculateMACD } from '@/lib/indicators'
import type { Candle } from './TokenChart'

export interface TokenChartPanelProps {
  candles: Candle[]
  timeframe: '1m' | '5m' | '15m' | '1h' | '4h' | '1d'
  onTimeframeChange: (tf: TokenChartPanelProps['timeframe']) => void
  isLoading: boolean
  symbol?: string | null // For depth chart
}

const TIMEFRAMES: Array<{ value: TokenChartPanelProps['timeframe']; label: string }> = [
  { value: '1m', label: '1m' },
  { value: '5m', label: '5m' },
  { value: '15m', label: '15m' },
  { value: '1h', label: '1h' },
  { value: '4h', label: '4h' },
  { value: '1d', label: '1D' },
]

const CHART_TYPES: Array<{ value: ChartType; label: string }> = [
  { value: 'candlestick', label: 'Candle' },
  { value: 'line', label: 'Line' },
  { value: 'area', label: 'Area' },
  { value: 'heikin-ashi', label: 'Heikin Ashi' },
]

const INDICATORS: Array<{ value: IndicatorType; label: string }> = [
  { value: 'sma', label: 'SMA' },
  { value: 'ema', label: 'EMA' },
  { value: 'macd', label: 'MACD' },
  { value: 'rsi', label: 'RSI' },
  { value: 'bollinger', label: 'BB' },
  { value: 'vwap', label: 'VWAP' },
]

export function TokenChartPanel({
  candles,
  timeframe,
  onTimeframeChange,
  isLoading,
  symbol,
}: TokenChartPanelProps) {
  const [viewMode, setViewMode] = useState<'chart' | 'depth'>('chart')
  const [chartType, setChartType] = useState<ChartType>('candlestick')
  const [activeIndicators, setActiveIndicators] = useState<IndicatorType[]>([])
  const [showVolume, setShowVolume] = useState(true)
  const [showIndicatorsModal, setShowIndicatorsModal] = useState(false)
  const [showSettingsModal, setShowSettingsModal] = useState(false)

  const toggleIndicator = (indicator: IndicatorType) => {
    if (!indicator) return
    setActiveIndicators((prev) => {
      if (prev.includes(indicator)) {
        return prev.filter((i) => i !== indicator)
      } else {
        return [...prev, indicator]
      }
    })
  }

  // Calculate RSI and MACD for separate panels
  const closes = candles.map(c => c.c)
  const rsi = candles.length >= 15 ? calculateRSI(closes, 14) : []
  const macd = candles.length >= 26 ? calculateMACD(closes, 12, 26, 9) : { macd: [], signal: [], histogram: [] }

  return (
    <div className="flex h-full flex-col bg-bg-main">
      {/* Premium Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-medium bg-bg-surface/50 px-4 py-3 backdrop-blur-sm">
        {/* Left: Chart/Depth Tabs */}
        <div className="flex items-center gap-1 rounded-lg bg-bg-surfaceSoft p-1">
          <button
            onClick={() => setViewMode('chart')}
            className={`rounded px-3 py-1.5 text-xs font-semibold transition-all min-h-[32px] focus:outline-none focus:ring-2 focus:ring-accent-primary focus:ring-offset-2 ${
              viewMode === 'chart'
                ? 'bg-accent-primary text-white'
                : 'text-text-muted hover:text-text-primary'
            }`}
          >
            Chart
          </button>
          <button
            onClick={() => setViewMode('depth')}
            className={`rounded px-3 py-1.5 text-xs font-semibold transition-all min-h-[32px] focus:outline-none focus:ring-2 focus:ring-accent-primary focus:ring-offset-2 ${
              viewMode === 'depth'
                ? 'bg-accent-primary text-white'
                : 'text-text-muted hover:text-text-primary'
            }`}
          >
            Depth
          </button>
        </div>

        {/* Center: Timeframes (only show for chart mode) */}
        {viewMode === 'chart' && (
        <div className="flex flex-wrap items-center gap-2">
          {TIMEFRAMES.map((tf) => {
            const isActive = timeframe === tf.value
            return (
              <button
                key={tf.value}
                onClick={() => onTimeframeChange(tf.value)}
                className={`rounded px-3 py-1.5 text-xs font-bold transition-all duration-200 min-h-[32px] focus:outline-none focus:ring-2 focus:ring-accent-primary focus:ring-offset-2 ${
                  isActive
                    ? 'bg-accent-primary text-white shadow-glow'
                    : 'bg-bg-surfaceSoft text-text-muted hover:bg-bg-surface hover:text-text-primary'
                }`}
              >
                {tf.label}
              </button>
            )
          })}
        </div>
        )}

        {/* Right: Chart Types (only show for chart mode) */}
        {viewMode === 'chart' && (
        <div className="flex flex-wrap items-center gap-1 rounded-lg bg-bg-surfaceSoft p-1">
          {CHART_TYPES.map((type) => {
            const isActive = chartType === type.value
            return (
              <button
                key={type.value}
                onClick={() => setChartType(type.value)}
                className={`rounded px-3 py-1.5 text-xs font-semibold transition-all min-h-[32px] focus:outline-none focus:ring-2 focus:ring-accent-primary focus:ring-offset-2 ${
                  isActive
                    ? 'bg-accent-primary text-white'
                    : 'text-text-muted hover:text-text-primary'
                }`}
              >
                {type.label}
              </button>
            )
          })}
        </div>
        )}

        {/* Right: Chart Tools (only show for chart mode) */}
        {viewMode === 'chart' && (
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowIndicatorsModal(!showIndicatorsModal)}
            className={`rounded px-3 py-1.5 text-xs font-semibold transition-colors min-h-[32px] focus:outline-none focus:ring-2 focus:ring-accent-primary focus:ring-offset-2 ${
              activeIndicators.length > 0
                ? 'bg-accent-soft text-accent-primary'
                : 'text-text-muted hover:bg-bg-surfaceSoft hover:text-text-primary'
            }`}
          >
            Indicators {activeIndicators.length > 0 && `(${activeIndicators.length})`}
          </button>
          <button
            onClick={() => setShowSettingsModal(!showSettingsModal)}
            className="rounded px-3 py-1.5 text-xs font-semibold text-text-muted hover:bg-bg-surfaceSoft hover:text-text-primary transition-colors min-h-[32px] focus:outline-none focus:ring-2 focus:ring-accent-primary focus:ring-offset-2"
          >
            Settings
          </button>
        </div>
        )}
      </div>

      {/* Indicators Modal */}
      {showIndicatorsModal && (
        <>
          <div
            className="fixed inset-0 bg-black/50 z-40 sm:hidden"
            onClick={() => setShowIndicatorsModal(false)}
            aria-hidden="true"
          />
          <div className="absolute right-4 sm:right-6 top-16 z-50 rounded-lg border border-border-medium bg-bg-surface p-4 shadow-elevated w-[calc(100%-2rem)] sm:w-auto max-w-xs">
            <div className="mb-3 text-sm font-bold text-text-primary">Indicators</div>
            <div className="space-y-2">
              {INDICATORS.map((ind) => (
                <label
                  key={ind.value}
                  className="flex cursor-pointer items-center gap-2 rounded px-2 py-1.5 hover:bg-bg-surfaceSoft focus-within:bg-bg-surfaceSoft"
                >
                  <input
                    type="checkbox"
                    checked={activeIndicators.includes(ind.value!)}
                    onChange={() => toggleIndicator(ind.value)}
                    className="h-4 w-4 rounded border-border-medium text-accent-primary focus:ring-2 focus:ring-accent-primary focus:ring-offset-1"
                    aria-label={`Toggle ${ind.label} indicator`}
                  />
                  <span className="text-xs font-medium text-text-primary">{ind.label}</span>
                </label>
              ))}
            </div>
            <div className="mt-3 flex items-center gap-2 border-t border-border-medium pt-3">
              <label className="flex cursor-pointer items-center gap-2 focus-within:bg-bg-surfaceSoft rounded px-2 py-1.5">
                <input
                  type="checkbox"
                  checked={showVolume}
                  onChange={(e) => setShowVolume(e.target.checked)}
                  className="h-4 w-4 rounded border-border-medium text-accent-primary focus:ring-2 focus:ring-accent-primary focus:ring-offset-1"
                  aria-label="Toggle volume display"
                />
                <span className="text-xs font-medium text-text-primary">Volume</span>
              </label>
            </div>
          </div>
        </>
      )}

      {/* Settings Modal */}
      {showSettingsModal && (
        <div className="absolute right-2 md:right-6 top-16 z-50 rounded-lg border border-border-medium bg-bg-surface p-4 shadow-elevated w-[200px] md:w-auto">
          <div className="mb-3 text-sm font-bold text-text-primary">Chart Settings</div>
          <div className="space-y-3 text-xs">
            <div>
              <label className="block mb-1.5 text-text-muted font-semibold">Theme</label>
              <select className="w-full rounded border border-border-subtle bg-bg-surfaceSoft px-3 py-2 text-sm font-medium text-text-primary focus:outline-none focus:ring-2 focus:ring-accent-primary focus:ring-offset-2">
                <option>Dark (Default)</option>
                <option>Light</option>
              </select>
            </div>
            <div>
              <label className="block mb-1.5 text-text-muted font-semibold">Grid</label>
              <div className="flex gap-2">
                <button className="flex-1 rounded border border-border-subtle bg-bg-surfaceSoft px-3 py-2 text-sm font-medium text-text-primary hover:bg-bg-surface focus:outline-none focus:ring-2 focus:ring-accent-primary focus:ring-offset-2 min-h-[36px]">
                  Show
                </button>
                <button className="flex-1 rounded border border-border-subtle bg-bg-surfaceSoft px-3 py-2 text-sm font-medium text-text-primary hover:bg-bg-surface focus:outline-none focus:ring-2 focus:ring-accent-primary focus:ring-offset-2 min-h-[36px]">
                  Hide
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Chart Container - SINGLE chart instance only */}
      {/* This ensures only ONE chart is rendered, fixing the double chart bug */}
      <div className="flex-1 w-full min-h-0 relative" style={{ minHeight: '400px' }}>
        {viewMode === 'depth' ? (
          // Depth Chart View
          <div className="flex h-full items-center justify-center p-4">
            <DepthChart symbol={symbol} height={300} width={800} />
          </div>
        ) : isLoading ? (
          <div className="flex h-full items-center justify-center">
            <div className="text-center">
              <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-border-subtle border-t-accent-primary"></div>
              <p className="mt-4 text-sm text-text-muted">Loading chart data...</p>
            </div>
          </div>
        ) : candles.length === 0 ? (
          <div className="flex h-full items-center justify-center">
            <p className="text-sm text-text-muted">No chart data available</p>
          </div>
        ) : (
          <>
            {/* SINGLE Main Chart with integrated volume */}
            {/* This fixes the double chart bug - volume is shown as part of the main chart, not a separate instance */}
            {/* Previously, there were TWO AdvancedTokenChart instances (main + volume), causing double rendering */}
            {/* Now we use ONE chart with showVolume prop to display volume as part of the main chart */}
            <div className="h-full">
              <AdvancedTokenChart
                candles={candles}
                height={600}
                chartType={chartType}
                indicators={activeIndicators}
                showVolume={showVolume}
              />
            </div>

            {/* RSI Panel (if RSI indicator is active) */}
            {activeIndicators.includes('rsi') && rsi.length > 0 && (
              <div className="h-[15%] border-t border-border-medium">
                <div className="px-4 py-2 text-xs font-semibold text-text-muted">RSI (14)</div>
                <div className="h-[calc(100%-2rem)]">
                  {/* RSI Chart - simplified line chart */}
                  <div className="relative h-full">
                    <svg className="h-full w-full">
                      <line x1="0" y1="50%" x2="100%" y2="50%" stroke="#252A3F" strokeWidth="1" />
                      <line x1="0" y1="20%" x2="100%" y2="20%" stroke="#FF5252" strokeWidth="1" strokeDasharray="4" />
                      <line x1="0" y1="80%" x2="100%" y2="80%" stroke="#00E676" strokeWidth="1" strokeDasharray="4" />
                      <polyline
                        points={rsi.map((value, i) => {
                          const x = (i / (rsi.length - 1)) * 100
                          const y = 100 - value // RSI is 0-100, invert for SVG
                          return `${x}%,${y}%`
                        }).join(' ')}
                        fill="none"
                        stroke="#00D9FF"
                        strokeWidth="2"
                      />
                    </svg>
                  </div>
                </div>
              </div>
            )}

            {/* MACD Panel (if MACD indicator is active) */}
            {activeIndicators.includes('macd') && macd.macd.length > 0 && (
              <div className="h-[15%] min-h-[120px] border-t border-border-medium">
                <div className="px-4 py-2 text-xs font-semibold text-text-muted">MACD</div>
                <div className="h-[calc(100%-2rem)] min-h-[100px]">
                  {/* MACD Chart - simplified */}
                  <div className="relative h-full">
                    <svg className="h-full w-full">
                      <line x1="0" y1="50%" x2="100%" y2="50%" stroke="#252A3F" strokeWidth="1" />
                      {/* MACD Line */}
                      <polyline
                        points={macd.macd.slice(-50).map((value, i) => {
                          const x = (i / (macd.macd.length - 1)) * 100
                          const y = 50 + (value * 10) // Scale for visibility
                          return `${x}%,${y}%`
                        }).join(' ')}
                        fill="none"
                        stroke="#00D9FF"
                        strokeWidth="2"
                      />
                      {/* Signal Line */}
                      <polyline
                        points={macd.signal.slice(-50).map((value, i) => {
                          const x = (i / (macd.signal.length - 1)) * 100
                          const y = 50 + (value * 10)
                          return `${x}%,${y}%`
                        }).join(' ')}
                        fill="none"
                        stroke="#FFA726"
                        strokeWidth="2"
                      />
                    </svg>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

