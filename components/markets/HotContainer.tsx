'use client'

// Hot Container Component
// Fetches hot market data and renders HotTable

import { useState, useEffect } from 'react'
import { HotTable, type HotRow } from './HotTable'

export function HotContainer() {
  const [rows, setRows] = useState<HotRow[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetchHotMarkets()
  }, [])

  const fetchHotMarkets = async () => {
    setIsLoading(true)
    try {
      // TODO: Replace with actual API call when backend is ready
      // const res = await fetch('/api/markets/hot')
      // const data = await res.json()
      // setRows(data.items || [])

      // Temporary: Use dummy data
      const dummyData: HotRow[] = [
        {
          id: 'eth-pepe',
          symbol: 'PEPE',
          name: 'Pepe',
          chainId: 1,
          chainName: 'Ethereum',
          tokenAddress: '0x6982508145454Ce325dDbE47a25d4ec3d2311933',
          priceUsd: 0.0000123,
          change24hPct: 22.1,
          volume24hUsd: 18200000,
          scores: { momentum: 92, safety: 78, hype: 60, overall: 86 },
        },
        {
          id: 'arb-zro',
          symbol: 'ZRO',
          name: 'LayerZero',
          chainId: 42161,
          chainName: 'Arbitrum',
          tokenAddress: '0x0000000000000000000000000000000000000000', // Placeholder
          priceUsd: 0.65,
          change24hPct: 8.0,
          volume24hUsd: 4100000,
          scores: { momentum: 72, safety: 94, hype: 55, overall: 78 },
        },
        {
          id: 'base-meme',
          symbol: 'MEME',
          name: 'Memecoin',
          chainId: 8453,
          chainName: 'Base',
          tokenAddress: '0x0000000000000000000000000000000000000000', // Placeholder
          priceUsd: 0.0012,
          change24hPct: 41.3,
          volume24hUsd: 9000000,
          scores: { momentum: 94, safety: 63, hype: 80, overall: 82 },
        },
        {
          id: 'eth-shib',
          symbol: 'SHIB',
          name: 'Shiba Inu',
          chainId: 1,
          chainName: 'Ethereum',
          tokenAddress: '0x95aD61b0a150d79219dCF64E1E6Cc01f0B64C4cE',
          priceUsd: 0.0000085,
          change24hPct: -5.2,
          volume24hUsd: 15200000,
          scores: { momentum: 68, safety: 85, hype: 45, overall: 65 },
        },
        {
          id: 'arb-gmx',
          symbol: 'GMX',
          name: 'GMX',
          chainId: 42161,
          chainName: 'Arbitrum',
          tokenAddress: '0xfc5A1A6EB076a2C7aD06eD22C90d7E710E35ad0a',
          priceUsd: 45.32,
          change24hPct: 12.5,
          volume24hUsd: 28000000,
          scores: { momentum: 88, safety: 92, hype: 70, overall: 85 },
        },
      ]

      // Simulate API delay
      await new Promise((resolve) => setTimeout(resolve, 500))
      setRows(dummyData)
    } catch (error) {
      console.error('Error fetching hot markets:', error)
    } finally {
      setIsLoading(false)
    }
  }

  return <HotTable rows={rows} isLoading={isLoading} />
}

