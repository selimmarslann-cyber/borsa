'use client'

// Advanced Token Chart Component
// Professional trading chart with indicators, volume, and multiple chart types

import { useEffect, useRef, useState } from 'react'
import { 
  createChart, 
  IChartApi, 
  ISeriesApi, 
  ColorType,
  LineStyle,
  LineWidth,
  PriceScaleMode,
} from 'lightweight-charts'
import { 
  calculateSMA, 
  calculateEMA, 
  calculateMACD, 
  calculateRSI, 
  calculateBollingerBands,
  calculateVWAP,
} from '@/lib/indicators'
import type { Candle } from './TokenChart'

export type ChartType = 'candlestick' | 'line' | 'area' | 'heikin-ashi'
export type IndicatorType = 'sma' | 'ema' | 'macd' | 'rsi' | 'bollinger' | 'vwap' | null

interface AdvancedTokenChartProps {
  candles: Candle[]
  height?: number
  chartType?: ChartType
  indicators?: IndicatorType[]
  showVolume?: boolean
}

export function AdvancedTokenChart({
  candles,
  height = 500,
  chartType = 'candlestick',
  indicators = [],
  showVolume = true,
}: AdvancedTokenChartProps) {
  const chartContainerRef = useRef<HTMLDivElement>(null)
  const chartRef = useRef<IChartApi | null>(null)
  const mainSeriesRef = useRef<ISeriesApi<any> | null>(null)
  const volumeSeriesRef = useRef<ISeriesApi<'Histogram'> | null>(null)
  const indicatorSeriesRefs = useRef<Map<string, ISeriesApi<any>>>(new Map())
  const isInitializedRef = useRef(false)

  useEffect(() => {
    if (!chartContainerRef.current || isInitializedRef.current) return

    // Create chart with premium Binance-style settings
    const chart = createChart(chartContainerRef.current, {
      width: chartContainerRef.current.clientWidth,
      height: height || chartContainerRef.current.clientHeight || 600,
      layout: {
        background: { type: ColorType.Solid, color: '#0A0E27' },
        textColor: '#8B93A7',
        fontSize: 12,
      },
      grid: {
        vertLines: { 
          color: '#1A1F35',
          style: 1,
        },
        horzLines: { 
          color: '#1A1F35',
          style: 1,
        },
      },
      crosshair: {
        mode: 1,
        vertLine: {
          color: '#00D9FF',
          width: 1,
          style: 2,
        },
        horzLine: {
          color: '#00D9FF',
          width: 1,
          style: 2,
        },
      },
      rightPriceScale: {
        borderColor: '#252A3F',
        scaleMargins: {
          top: 0.1,
          bottom: showVolume ? 0.3 : 0.1,
        },
      },
      leftPriceScale: {
        visible: false,
      },
      timeScale: {
        borderColor: '#252A3F',
        timeVisible: true,
        secondsVisible: false,
        rightOffset: 12,
        barSpacing: 3,
      },
    })

    chartRef.current = chart

    // Add main series based on chart type
    let mainSeries: ISeriesApi<any>
    const closes = candles.map(c => c.c)

    switch (chartType) {
      case 'candlestick':
        mainSeries = chart.addCandlestickSeries({
          upColor: '#00E676',
          downColor: '#FF5252',
          borderUpColor: '#00E676',
          borderDownColor: '#FF5252',
          wickUpColor: '#00E676',
          wickDownColor: '#FF5252',
          priceFormat: {
            type: 'price',
            precision: 8,
            minMove: 0.00000001,
          },
        })
        break
      case 'line':
        mainSeries = chart.addLineSeries({
          color: '#00D9FF',
          lineWidth: 2,
          priceFormat: {
            type: 'price',
            precision: 8,
            minMove: 0.00000001,
          },
        })
        break
      case 'area':
        mainSeries = chart.addAreaSeries({
          lineColor: '#00D9FF',
          topColor: 'rgba(0, 217, 255, 0.2)',
          bottomColor: 'rgba(0, 217, 255, 0)',
          lineWidth: 2,
          priceFormat: {
            type: 'price',
            precision: 8,
            minMove: 0.00000001,
          },
        })
        break
      case 'heikin-ashi':
        // Heikin Ashi is calculated from candlesticks
        mainSeries = chart.addCandlestickSeries({
          upColor: '#00E676',
          downColor: '#FF5252',
          borderUpColor: '#00E676',
          borderDownColor: '#FF5252',
          wickUpColor: '#00E676',
          wickDownColor: '#FF5252',
          priceFormat: {
            type: 'price',
            precision: 8,
            minMove: 0.00000001,
          },
        })
        break
      default:
        mainSeries = chart.addCandlestickSeries({
          upColor: '#00E676',
          downColor: '#FF5252',
          borderUpColor: '#00E676',
          borderDownColor: '#FF5252',
          wickUpColor: '#00E676',
          wickDownColor: '#FF5252',
        })
    }

    mainSeriesRef.current = mainSeries

    // Add volume histogram if enabled
    if (showVolume) {
      const volumeSeries = chart.addHistogramSeries({
        color: '#26a69a',
        priceFormat: {
          type: 'volume',
        },
        priceScaleId: 'volume',
        scaleMargins: {
          top: 0.8,
          bottom: 0,
        },
      })
      volumeSeriesRef.current = volumeSeries

      // Create separate price scale for volume
      chart.priceScale('volume').applyOptions({
        scaleMargins: {
          top: 0.8,
          bottom: 0,
        },
      })
    }

    // Add indicators
    if (indicators.includes('sma')) {
      const sma20 = calculateSMA(closes, 20)
      const sma50 = calculateSMA(closes, 50)
      
      if (sma20.length > 0) {
        const sma20Series = chart.addLineSeries({
          color: '#FFA726',
          lineWidth: 2,
          lineStyle: LineStyle.Solid,
          title: 'SMA 20',
        })
        indicatorSeriesRefs.current.set('sma20', sma20Series)
      }
      
      if (sma50.length > 0) {
        const sma50Series = chart.addLineSeries({
          color: '#42A5F5',
          lineWidth: 2,
          lineStyle: LineStyle.Solid,
          title: 'SMA 50',
        })
        indicatorSeriesRefs.current.set('sma50', sma50Series)
      }
    }

    if (indicators.includes('ema')) {
      const ema12 = calculateEMA(closes, 12)
      const ema26 = calculateEMA(closes, 26)
      
      if (ema12.length > 0) {
        const ema12Series = chart.addLineSeries({
          color: '#FF6B6B',
          lineWidth: 2,
          lineStyle: LineStyle.Solid,
          title: 'EMA 12',
        })
        indicatorSeriesRefs.current.set('ema12', ema12Series)
      }
      
      if (ema26.length > 0) {
        const ema26Series = chart.addLineSeries({
          color: '#4ECDC4',
          lineWidth: 2,
          lineStyle: LineStyle.Solid,
          title: 'EMA 26',
        })
        indicatorSeriesRefs.current.set('ema26', ema26Series)
      }
    }

    if (indicators.includes('bollinger')) {
      const bb = calculateBollingerBands(closes, 20, 2)
      
      if (bb.upper.length > 0) {
        const upperSeries = chart.addLineSeries({
          color: '#9C27B0',
          lineWidth: 1,
          lineStyle: LineStyle.Dashed,
          title: 'BB Upper',
        })
        indicatorSeriesRefs.current.set('bb_upper', upperSeries)
        
        const middleSeries = chart.addLineSeries({
          color: '#9C27B0',
          lineWidth: 1,
          lineStyle: LineStyle.Dotted,
          title: 'BB Middle',
        })
        indicatorSeriesRefs.current.set('bb_middle', middleSeries)
        
        const lowerSeries = chart.addLineSeries({
          color: '#9C27B0',
          lineWidth: 1,
          lineStyle: LineStyle.Dashed,
          title: 'BB Lower',
        })
        indicatorSeriesRefs.current.set('bb_lower', lowerSeries)
      }
    }

    if (indicators.includes('vwap')) {
      const vwap = calculateVWAP(candles.map(c => ({
        high: c.h,
        low: c.l,
        close: c.c,
        volume: c.v,
      })))
      
      if (vwap.length > 0) {
        const vwapSeries = chart.addLineSeries({
          color: '#FFC107',
          lineWidth: 2,
          lineStyle: LineStyle.Solid,
          title: 'VWAP',
        })
        indicatorSeriesRefs.current.set('vwap', vwapSeries)
      }
    }

    // Set initial data
    if (candles.length > 0) {
      updateChartData()
    }

    // Handle resize
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        if (chartRef.current && entry.target === chartContainerRef.current) {
          const { width, height: containerHeight } = entry.contentRect
          chartRef.current.applyOptions({
            width,
            height: containerHeight || height || 600,
          })
        }
      }
    })

    if (chartContainerRef.current) {
      resizeObserver.observe(chartContainerRef.current)
    }

    isInitializedRef.current = true

    return () => {
      resizeObserver.disconnect()
      if (chartRef.current) {
        chartRef.current.remove()
        chartRef.current = null
        mainSeriesRef.current = null
        volumeSeriesRef.current = null
        indicatorSeriesRefs.current.clear()
        isInitializedRef.current = false
      }
    }
  }, [chartType, indicators, showVolume, height])

  const updateChartData = () => {
    if (!chartRef.current || !mainSeriesRef.current || candles.length === 0) return

    const closes = candles.map(c => c.c)
    const times = candles.map(c => c.t as any)

    // Update main series
    if (chartType === 'candlestick' || chartType === 'heikin-ashi') {
      let data: any[]
      
      if (chartType === 'heikin-ashi') {
        // Calculate Heikin Ashi candles
        data = []
        let prevHA = { open: candles[0].o, close: candles[0].c, high: candles[0].h, low: candles[0].l }
        
        for (let i = 0; i < candles.length; i++) {
          const c = candles[i]
          const haClose = (c.o + c.h + c.l + c.c) / 4
          const haOpen = i === 0 ? c.o : (prevHA.open + prevHA.close) / 2
          const haHigh = Math.max(c.h, haOpen, haClose)
          const haLow = Math.min(c.l, haOpen, haClose)
          
          data.push({
            time: times[i],
            open: haOpen,
            high: haHigh,
            low: haLow,
            close: haClose,
          })
          
          prevHA = { open: haOpen, close: haClose, high: haHigh, low: haLow }
        }
      } else {
        data = candles.map((candle, i) => ({
          time: times[i],
          open: candle.o,
          high: candle.h,
          low: candle.l,
          close: candle.c,
        }))
      }
      
      mainSeriesRef.current.setData(data)
    } else {
      const data = candles.map((candle, i) => ({
        time: times[i],
        value: candle.c,
      }))
      mainSeriesRef.current.setData(data)
    }

    // Update volume
    if (showVolume && volumeSeriesRef.current) {
      const volumeData = candles.map((candle, i) => ({
        time: times[i],
        value: candle.v,
        color: candle.c >= candle.o ? 'rgba(0, 230, 118, 0.5)' : 'rgba(255, 82, 82, 0.5)',
      }))
      volumeSeriesRef.current.setData(volumeData)
    }

    // Update indicators
    if (indicators.includes('sma')) {
      const sma20 = calculateSMA(closes, 20)
      const sma50 = calculateSMA(closes, 50)
      
      if (sma20.length > 0 && indicatorSeriesRefs.current.has('sma20')) {
        const series = indicatorSeriesRefs.current.get('sma20')!
        const offset = closes.length - sma20.length
        const data = sma20.map((value, i) => ({
          time: times[offset + i],
          value,
        }))
        series.setData(data)
      }
      
      if (sma50.length > 0 && indicatorSeriesRefs.current.has('sma50')) {
        const series = indicatorSeriesRefs.current.get('sma50')!
        const offset = closes.length - sma50.length
        const data = sma50.map((value, i) => ({
          time: times[offset + i],
          value,
        }))
        series.setData(data)
      }
    }

    if (indicators.includes('ema')) {
      const ema12 = calculateEMA(closes, 12)
      const ema26 = calculateEMA(closes, 26)
      
      if (ema12.length > 0 && indicatorSeriesRefs.current.has('ema12')) {
        const series = indicatorSeriesRefs.current.get('ema12')!
        const offset = closes.length - ema12.length
        const data = ema12.map((value, i) => ({
          time: times[offset + i],
          value,
        }))
        series.setData(data)
      }
      
      if (ema26.length > 0 && indicatorSeriesRefs.current.has('ema26')) {
        const series = indicatorSeriesRefs.current.get('ema26')!
        const offset = closes.length - ema26.length
        const data = ema26.map((value, i) => ({
          time: times[offset + i],
          value,
        }))
        series.setData(data)
      }
    }

    if (indicators.includes('bollinger')) {
      const bb = calculateBollingerBands(closes, 20, 2)
      
      if (bb.upper.length > 0) {
        const offset = closes.length - bb.upper.length
        
        if (indicatorSeriesRefs.current.has('bb_upper')) {
          const series = indicatorSeriesRefs.current.get('bb_upper')!
          const data = bb.upper.map((value, i) => ({
            time: times[offset + i],
            value,
          }))
          series.setData(data)
        }
        
        if (indicatorSeriesRefs.current.has('bb_middle')) {
          const series = indicatorSeriesRefs.current.get('bb_middle')!
          const data = bb.middle.map((value, i) => ({
            time: times[offset + i],
            value,
          }))
          series.setData(data)
        }
        
        if (indicatorSeriesRefs.current.has('bb_lower')) {
          const series = indicatorSeriesRefs.current.get('bb_lower')!
          const data = bb.lower.map((value, i) => ({
            time: times[offset + i],
            value,
          }))
          series.setData(data)
        }
      }
    }

    if (indicators.includes('vwap')) {
      const vwap = calculateVWAP(candles.map(c => ({
        high: c.h,
        low: c.l,
        close: c.c,
        volume: c.v,
      })))
      
      if (vwap.length > 0 && indicatorSeriesRefs.current.has('vwap')) {
        const series = indicatorSeriesRefs.current.get('vwap')!
        const data = vwap.map((value, i) => ({
          time: times[i],
          value,
        }))
        series.setData(data)
      }
    }

    // Auto-fit content
    try {
      chartRef.current.timeScale().fitContent()
    } catch (err) {
      // Ignore fitContent errors
    }
  }

  // Update chart data when candles change
  useEffect(() => {
    if (isInitializedRef.current) {
      updateChartData()
    }
  }, [candles, chartType, indicators, showVolume])

  return <div ref={chartContainerRef} className="h-full w-full min-h-[600px]" />
}

