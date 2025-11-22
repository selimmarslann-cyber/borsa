// Bridge Aggregator Configuration
// Using Socket/Bungee-style aggregator API

/**
 * Bridge Aggregator Configuration
 * Using Socket API as primary aggregator
 */
export const BRIDGE_CONFIG = {
  // Socket API (primary)
  socket: {
    baseUrl: 'https://api.socket.tech/v2',
    apiKey: process.env.SOCKET_API_KEY || '', // Optional, for higher rate limits
  },
  
  // Bungee API (fallback)
  bungee: {
    baseUrl: 'https://refuel.socket.tech',
  },

  // Supported chains for bridge
  // Maps our ChainId to network chain IDs
  chainMap: {
    ethereum: 1,
    bsc: 56,
    polygon: 137,
    arbitrum: 42161,
    optimism: 10,
    base: 8453,
    'zksync-era': 324,
  } as Record<string, number>,

  // Common tokens (can also be fetched from API)
  commonTokens: {
    ethereum: [
      { address: '0x0000000000000000000000000000000000000000', symbol: 'ETH', name: 'Ethereum', decimals: 18, isNative: true },
      { address: '0xdAC17F958D2ee523a2206206994597C13D831ec7', symbol: 'USDT', name: 'Tether USD', decimals: 6 },
      { address: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48', symbol: 'USDC', name: 'USD Coin', decimals: 6 },
      { address: '0x6B175474E89094C44Da98b954EedeAC495271d0F', symbol: 'DAI', name: 'Dai Stablecoin', decimals: 18 },
    ],
    arbitrum: [
      { address: '0x0000000000000000000000000000000000000000', symbol: 'ETH', name: 'Ethereum', decimals: 18, isNative: true },
      { address: '0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9', symbol: 'USDT', name: 'Tether USD', decimals: 6 },
      { address: '0xFF970A61A04b1cA14834A43f5dE4533eBDDB5CC8', symbol: 'USDC', name: 'USD Coin', decimals: 6 },
    ],
    polygon: [
      { address: '0x0000000000000000000000000000000000000000', symbol: 'MATIC', name: 'Polygon', decimals: 18, isNative: true },
      { address: '0xc2132D05D31c914a87C6611C10748AEb04B58e8F', symbol: 'USDT', name: 'Tether USD', decimals: 6 },
      { address: '0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174', symbol: 'USDC', name: 'USD Coin', decimals: 6 },
    ],
    base: [
      { address: '0x0000000000000000000000000000000000000000', symbol: 'ETH', name: 'Ethereum', decimals: 18, isNative: true },
      { address: '0xfde4C96c8593536E31F229EA8f37b2ADa2699bb2', symbol: 'USDC', name: 'USD Coin', decimals: 6 },
    ],
    optimism: [
      { address: '0x0000000000000000000000000000000000000000', symbol: 'ETH', name: 'Ethereum', decimals: 18, isNative: true },
      { address: '0x94b008aA00579c1307B0EF2c499aD98a8ce58e58', symbol: 'USDT', name: 'Tether USD', decimals: 6 },
      { address: '0x7F5c764cBc14f9669B88837ca1490cCa17c31607', symbol: 'USDC', name: 'USD Coin', decimals: 6 },
    ],
    'zksync-era': [
      { address: '0x0000000000000000000000000000000000000000', symbol: 'ETH', name: 'Ethereum', decimals: 18, isNative: true },
      { address: '0x493257fD37EDB34451f62EDf8D2a0C418852bA4C', symbol: 'USDT', name: 'Tether USD', decimals: 6 },
      { address: '0x3355df6D4c9C3035724Fd0e3914dE96A5a83aaf4', symbol: 'USDC', name: 'USD Coin', decimals: 6 },
    ],
  } as Record<string, Array<{
    address: string
    symbol: string
    name: string
    decimals: number
    isNative?: boolean
  }>>,
}

