// Token Detail API
// Returns comprehensive token data for trading page
// Uses Direct API (DexScreener) with fallback to registry

import { NextRequest, NextResponse } from 'next/server'
import { directAPIService } from '@/lib/services/direct-api-service'
import { tokenRegistry } from '@/lib/registry/TokenRegistry'
import { poolRegistry } from '@/lib/registry/PoolRegistry'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const chainId = searchParams.get('chainId')
    const tokenAddress = searchParams.get('tokenAddress')
    const symbol = searchParams.get('symbol')

    if (!chainId || (!tokenAddress && !symbol)) {
      return NextResponse.json(
        { error: 'chainId and (tokenAddress or symbol) are required' },
        { status: 400 }
      )
    }

    const chainIdNum = parseInt(chainId)

    // Try Direct API first (DexScreener)
    let tokenData: any = null
    
    if (tokenAddress) {
      tokenData = await directAPIService.fetchTokenData(chainIdNum, tokenAddress)
    }

    // Fallback to registry if API fails
    if (!tokenData) {
      let token
      if (symbol) {
        token = tokenRegistry.getTokenBySymbol(symbol)
      } else {
        const pools = poolRegistry.getPoolsByChain(chainIdNum)
        const pool = pools.find(p => 
          p.baseToken.address.toLowerCase() === tokenAddress?.toLowerCase() ||
          p.quoteToken.address.toLowerCase() === tokenAddress?.toLowerCase()
        )
        if (pool) {
          token = tokenRegistry.getTokenBySymbol(pool.baseToken.symbol)
        }
      }

      if (!token) {
        return NextResponse.json(
          { error: 'Token not found' },
          { status: 404 }
        )
      }

      const bestPool = poolRegistry.getBestPoolForTokenAdvanced(token.symbol, chainIdNum)

      if (!bestPool) {
        return NextResponse.json(
          { error: 'No pools found for this token on this chain' },
          { status: 404 }
        )
      }

      // Map registry data to API format
      const pools = poolRegistry.getPoolsByToken(token.symbol)
        .filter(p => p.chainId === chainIdNum)
        .sort((a, b) => {
          const scoreA = ((a.liquidityUsd || 0) * 0.7) + ((a.volume24hUsd || 0) * 0.3)
          const scoreB = ((b.liquidityUsd || 0) * 0.7) + ((b.volume24hUsd || 0) * 0.3)
          return scoreB - scoreA
        })

      const totalVolume24h = pools.reduce((sum, p) => sum + (p.volume24hUsd || 0), 0)
      const totalLiquidity = pools.reduce((sum, p) => sum + (p.liquidityUsd || 0), 0)
      const avgPriceChange = pools.reduce((sum, p) => sum + (p.priceChange24h || 0), 0) / pools.length

      const chainNames: Record<number, string> = {
        1: 'Ethereum',
        56: 'BSC',
        137: 'Polygon',
        42161: 'Arbitrum',
        10: 'Optimism',
        8453: 'Base',
        324: 'zkSync Era',
        101: 'Solana',
      }

      const quoteSymbol = bestPool.quoteToken.symbol || 'USDT'
      const tradingSymbol = `${token.symbol}/${quoteSymbol}`

      return NextResponse.json({
        chainId: chainIdNum,
        chainName: chainNames[chainIdNum] || `Chain ${chainIdNum}`,
        tokenAddress: bestPool.baseToken.address,
        symbol: token.symbol,
        tradingSymbol: tradingSymbol,
        name: token.name,
        logoUrl: token.logoUrl,
        priceUsd: bestPool.price || token.priceUsd || 0,
        change24hPct: avgPriceChange || token.priceChange24h || 0,
        volume24hUsd: totalVolume24h,
        liquidityUsd: totalLiquidity,
        marketCapUsd: token.marketCap,
        pools: pools.map(p => ({
          id: p.id,
          dexName: p.dexName,
          pairAddress: p.pairAddress,
          liquidityUsd: p.liquidityUsd,
          volume24hUsd: p.volume24hUsd,
          price: p.price,
          priceChange24h: p.priceChange24h,
          baseToken: p.baseToken,
          quoteToken: p.quoteToken,
        })),
        scores: {
          momentum: Math.min(100, Math.max(0, (avgPriceChange || 0) * 2 + 50)),
          safety: totalLiquidity > 1000000 ? 85 : totalLiquidity > 100000 ? 70 : 50,
          hype: (token.rank || 100) <= 10 ? 95 : (token.rank || 100) <= 50 ? 75 : 50,
          overall: 75,
        },
      })
    }

    // Use Direct API data
    const chainNames: Record<number, string> = {
      1: 'Ethereum',
      56: 'BSC',
      137: 'Polygon',
      42161: 'Arbitrum',
      10: 'Optimism',
      8453: 'Base',
      324: 'zkSync Era',
    }

    return NextResponse.json({
      chainId: chainIdNum,
      chainName: chainNames[chainIdNum] || `Chain ${chainIdNum}`,
      tokenAddress: tokenData.tokenAddress,
      symbol: tokenData.symbol?.split('/')[0] || symbol || 'UNKNOWN',
      tradingSymbol: tokenData.symbol,
      name: tokenData.name,
      logoUrl: tokenData.logoUrl,
      priceUsd: tokenData.price || 0,
      change24hPct: tokenData.priceChange24h || 0,
      volume24hUsd: tokenData.volume24h || 0,
      liquidityUsd: tokenData.liquidityUsd || 0,
      marketCapUsd: 0,
      pools: [{
        id: tokenData.pairAddress,
        dexName: tokenData.dexName,
        pairAddress: tokenData.pairAddress,
        liquidityUsd: tokenData.liquidityUsd,
        volume24hUsd: tokenData.volume24h,
        price: tokenData.price,
        priceChange24h: tokenData.priceChange24h,
        baseToken: tokenData.baseToken,
        quoteToken: tokenData.quoteToken,
      }],
      scores: {
        momentum: Math.min(100, Math.max(0, (tokenData.priceChange24h || 0) * 2 + 50)),
        safety: (tokenData.liquidityUsd || 0) > 1000000 ? 85 : (tokenData.liquidityUsd || 0) > 100000 ? 70 : 50,
        hype: 75,
        overall: 75,
      },
    })

  } catch (error) {
    console.error('Error fetching token data:', error)
    return NextResponse.json(
      { error: 'Failed to fetch token data' },
      { status: 500 }
    )
  }
}
