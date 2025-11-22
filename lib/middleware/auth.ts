// Authentication Middleware
// JWT + Wallet Signature Verification for non-custodial exchange

import { NextRequest, NextResponse } from 'next/server'
import { verifyMessage } from 'viem'

/**
 * Authentication result
 */
export interface AuthResult {
  authenticated: boolean
  userId?: string
  walletAddress?: string
  response?: NextResponse
}

/**
 * Get user ID from request (for demo/development)
 * In production, this should verify JWT or wallet signature
 */
export function getUserId(request: NextRequest): string | null {
  // Try JWT token first
  const authHeader = request.headers.get('authorization')
  if (authHeader?.startsWith('Bearer ')) {
    const token = authHeader.substring(7)
    // TODO: Verify JWT token
    // For now, return token as userId (demo)
    return token
  }

  // Fallback to header (for development)
  const userId = request.headers.get('x-user-id')
  if (userId) {
    return userId
  }

  return null
}

/**
 * Verify wallet signature
 * Non-custodial: Users sign messages with their wallet
 */
export async function verifyWalletSignature(
  message: string,
  signature: string,
  address: string
): Promise<boolean> {
  try {
    // Verify signature using viem
    const isValid = await verifyMessage({
      address: address as `0x${string}`,
      message,
      signature: signature as `0x${string}`,
    })
    return isValid
  } catch (error) {
    console.error('Error verifying wallet signature:', error)
    return false
  }
}

/**
 * Authentication middleware
 * 
 * Usage:
 * ```typescript
 * export async function POST(request: NextRequest) {
 *   const auth = await authenticate(request)
 *   if (!auth.authenticated) {
 *     return auth.response
 *   }
 *   
 *   const userId = auth.userId!
 *   // Continue with authenticated request...
 * }
 * ```
 */
export async function authenticate(
  request: NextRequest,
  options: {
    requireAuth?: boolean
    requireWallet?: boolean
  } = {}
): Promise<AuthResult> {
  const { requireAuth = false, requireWallet = false } = options

  // Get user ID
  const userId = getUserId(request)

  // If auth is required but not provided
  if (requireAuth && !userId) {
    return {
      authenticated: false,
      response: NextResponse.json(
        { error: 'Authentication required. Please provide a valid token.' },
        { status: 401 }
      ),
    }
  }

  // If wallet is required, verify signature
  if (requireWallet) {
    const body = await request.json().catch(() => ({}))
    const { signature, message, address } = body

    if (!signature || !message || !address) {
      return {
        authenticated: false,
        response: NextResponse.json(
          { error: 'Wallet signature required. Please sign the message with your wallet.' },
          { status: 401 }
        ),
      }
    }

    const isValid = await verifyWalletSignature(message, signature, address)
    if (!isValid) {
      return {
        authenticated: false,
        response: NextResponse.json(
          { error: 'Invalid wallet signature.' },
          { status: 401 }
        ),
      }
    }

    return {
      authenticated: true,
      userId: userId || address,
      walletAddress: address,
    }
  }

  // Basic authentication (user ID from header/token)
  if (userId) {
    return {
      authenticated: true,
      userId,
    }
  }

  // No auth required
  return {
    authenticated: true,
  }
}

/**
 * Create authentication challenge message
 * Users sign this message to prove wallet ownership
 */
export function createAuthChallenge(walletAddress: string, nonce: string): string {
  return `Sign this message to authenticate with AntiCEX.

Wallet: ${walletAddress}
Nonce: ${nonce}
Timestamp: ${Date.now()}

This request will not trigger any blockchain transaction.`
}

/**
 * Generate nonce for authentication
 */
export function generateNonce(): string {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15)
}

