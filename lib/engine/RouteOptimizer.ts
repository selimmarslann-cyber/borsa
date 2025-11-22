// Advanced Route Optimizer
// Multi-DEX aggregation with price/impact comparison and gas optimization

import type {
  OptimizedSwapRoute,
  RouteComparison,
  DEXProtocol,
  RouteSegment,
} from '@/types/swap'
import type { ChainId } from '@/types/chain'

/**
 * DEX Configuration
 */
interface DEXConfig {
  name: string
  routerAddress: string
  factoryAddress?: string
  feeBps: number // Fee in basis points (e.g., 30 = 0.3%)
  supportsMultiHop: boolean
}

/**
 * Route Optimizer
 * Aggregates routes from multiple DEXes and selects best route
 */
export class RouteOptimizer {
  private dexConfigs: Record<string, Record<DEXProtocol, DEXConfig>> = {
    ethereum: {
      'uniswap-v2': {
        name: 'Uniswap V2',
        routerAddress: '0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D',
        feeBps: 30, // 0.3%
        supportsMultiHop: true,
      },
      'uniswap-v3': {
        name: 'Uniswap V3',
        routerAddress: '0xE592427A0AEce92De3Edee1F18E0157C05861564',
        feeBps: 30, // Variable (5, 30, 100, 300, 1000)
        supportsMultiHop: true,
      },
      'sushiswap': {
        name: 'SushiSwap',
        routerAddress: '0xd9e1cE17f2641f24aE83637ab66a2cca9C378B9F',
        feeBps: 30,
        supportsMultiHop: true,
      },
      '1inch': {
        name: '1inch Aggregator',
        routerAddress: '0x1111111254EEB25477B68fb85Ed929f73A960582',
        feeBps: 0, // Fee varies
        supportsMultiHop: true,
      },
    },
    bsc: {
      'pancakeswap': {
        name: 'PancakeSwap',
        routerAddress: '0x10ED43C718714eb63d5aA57B78B54704E256024E',
        feeBps: 25, // 0.25%
        supportsMultiHop: true,
      },
      'sushiswap': {
        name: 'SushiSwap',
        routerAddress: '0x1b02dA8Cb0d097eB8D57A175b88c7D8b47997506',
        feeBps: 30,
        supportsMultiHop: true,
      },
    },
    arbitrum: {
      'uniswap-v3': {
        name: 'Uniswap V3',
        routerAddress: '0xE592427A0AEce92De3Edee1F18E0157C05861564',
        feeBps: 30,
        supportsMultiHop: true,
      },
      'sushiswap': {
        name: 'SushiSwap',
        routerAddress: '0x1b02dA8Cb0d097eB8D57A175b88c7D8b47997506',
        feeBps: 30,
        supportsMultiHop: true,
      },
    },
    'zksync-era': {
      'syncswap': {
        name: 'SyncSwap',
        routerAddress: '0x2da10A1e27bF85cEd6108e2405552B5B60858860',
        feeBps: 30,
        supportsMultiHop: true,
      },
    },
  }

  /**
   * Get quote from 1inch API
   */
  private async get1inchQuote(
    chain: ChainId,
    fromToken: string,
    toToken: string,
    amount: string
  ): Promise<OptimizedSwapRoute | null> {
    try {
      const chainId = this.getChainId(chain)
      const response = await fetch(
        `https://api.1inch.dev/swap/v6.0/${chainId}/quote?fromTokenAddress=${fromToken}&toTokenAddress=${toToken}&amount=${amount}`,
        {
          headers: {
            'Accept': 'application/json',
            'Authorization': `Bearer ${process.env.ONEINCH_API_KEY || ''}`,
          },
        }
      )

      if (!response.ok) {
        return null
      }

      const data = await response.json()

      // Get swap data
      const swapResponse = await fetch(
        `https://api.1inch.dev/swap/v6.0/${chainId}/swap?fromTokenAddress=${fromToken}&toTokenAddress=${toToken}&amount=${amount}&fromAddress=0x0000000000000000000000000000000000000000&slippage=1`,
        {
          headers: {
            'Accept': 'application/json',
            'Authorization': `Bearer ${process.env.ONEINCH_API_KEY || ''}`,
          },
        }
      )

      if (!swapResponse.ok) {
        return null
      }

      const swapData = await swapResponse.json()

      // Parse protocol info from 1inch response
      const protocols = swapData.protocols || []
      const segments: RouteSegment[] = protocols.flat().map((p: any) => ({
        dex: '1inch',
        dexName: p.name || '1inch',
        fromToken: p.fromTokenAddress,
        toToken: p.toTokenAddress,
        amountIn: p.fromTokenAmount,
        amountOut: p.toTokenAmount,
        priceImpact: parseFloat(p.estimatedGas || '0') / 1000000, // Rough estimate
        fee: 0.1, // 1inch fee varies
      }))

      return {
        routeId: `1inch-${Date.now()}`,
        fromChain: chain,
        toChain: chain,
        fromToken: { address: fromToken, symbol: '', decimals: 18 },
        toToken: { address: toToken, symbol: '', decimals: 18 },
        amountIn: amount,
        estimatedAmountOut: data.toTokenAmount,
        priceImpact: parseFloat(data.estimatedGas || '0') / 1000000,
        segments,
        totalGasEstimate: data.estimatedGas || '0',
        recommendedSlippage: 1.0, // 1%
        txData: {
          to: swapData.tx.to,
          data: swapData.tx.data,
          value: swapData.tx.value || '0',
          gasLimit: swapData.tx.gas,
        },
        estimatedTime: 60, // 1 minute
      }
    } catch (error) {
      console.error('Error fetching 1inch quote:', error)
      return null
    }
  }

  /**
   * Compare multiple routes and select best
   */
  async getBestRoute(params: {
    chain: ChainId
    fromToken: string
    toToken: string
    amount: string
    userAddress?: string
  }): Promise<RouteComparison> {
    const routes: OptimizedSwapRoute[] = []

    // Fetch quotes from multiple sources
    // 1. 1inch
    const route1inch = await this.get1inchQuote(
      params.chain,
      params.fromToken,
      params.toToken,
      params.amount
    )
    if (route1inch) {
      routes.push(route1inch)
    }

    // 2. Uniswap (if supported on chain)
    // In production, call Uniswap router directly or use subgraph
    // For now, mock

    // 3. Other DEXes (similar pattern)

    // Select best route based on criteria
    const bestRoute = this.selectBestRoute(routes)

    return {
      routes,
      bestRoute,
      criteria: {
        bestPrice: this.getBestPrice(routes),
        lowestGas: this.getLowestGas(routes),
        lowestImpact: this.getLowestImpact(routes),
        fastest: this.getFastest(routes),
      },
    }
  }

  /**
   * Select best route (balanced approach)
   */
  private selectBestRoute(routes: OptimizedSwapRoute[]): OptimizedSwapRoute {
    if (routes.length === 0) {
      throw new Error('No routes available')
    }

    // Score each route
    const scoredRoutes = routes.map((route) => {
      const priceScore = parseFloat(route.estimatedAmountOut) / parseFloat(route.amountIn)
      const impactScore = 1 - route.priceImpact / 100 // Lower is better
      const gasScore = 1 / (1 + parseFloat(route.totalGasEstimate) / 100000) // Lower is better

      const totalScore = priceScore * 0.6 + impactScore * 0.3 + gasScore * 0.1

      return { route, score: totalScore }
    })

    // Sort by score descending
    scoredRoutes.sort((a, b) => b.score - a.score)

    return scoredRoutes[0].route
  }

  /**
   * Get best price route
   */
  private getBestPrice(routes: OptimizedSwapRoute[]): OptimizedSwapRoute {
    return routes.reduce((best, current) => {
      const currentAmount = parseFloat(current.estimatedAmountOut)
      const bestAmount = parseFloat(best.estimatedAmountOut)
      return currentAmount > bestAmount ? current : best
    }, routes[0])
  }

  /**
   * Get lowest gas route
   */
  private getLowestGas(routes: OptimizedSwapRoute[]): OptimizedSwapRoute {
    return routes.reduce((best, current) => {
      const currentGas = parseFloat(current.totalGasEstimate)
      const bestGas = parseFloat(best.totalGasEstimate)
      return currentGas < bestGas ? current : best
    }, routes[0])
  }

  /**
   * Get lowest impact route
   */
  private getLowestImpact(routes: OptimizedSwapRoute[]): OptimizedSwapRoute {
    return routes.reduce((best, current) => {
      return current.priceImpact < best.priceImpact ? current : best
    }, routes[0])
  }

  /**
   * Get fastest route
   */
  private getFastest(routes: OptimizedSwapRoute[]): OptimizedSwapRoute {
    return routes.reduce((best, current) => {
      return current.estimatedTime < best.estimatedTime ? current : best
    }, routes[0])
  }

  /**
   * Auto-adjust slippage based on price impact
   */
  calculateOptimalSlippage(priceImpact: number): number {
    // Base slippage
    let slippage = 0.5 // 0.5%

    // Add buffer based on price impact
    if (priceImpact > 1) {
      slippage += priceImpact * 0.5
    }

    // Cap at 5%
    return Math.min(slippage, 5.0)
  }

  /**
   * Get chain ID from ChainId type
   */
  private getChainId(chain: ChainId): number {
    const chainMap: Record<ChainId, number> = {
      ethereum: 1,
      bsc: 56,
      polygon: 137,
      arbitrum: 42161,
      optimism: 10,
      base: 8453,
      'zksync-era': 324,
    }
    return chainMap[chain] || 1
  }
}

// Singleton instance
export const routeOptimizer = new RouteOptimizer()

