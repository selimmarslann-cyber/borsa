// API Client Wrapper
// Centralized API error handling and retry logic
// Production-ready request handling

import { logger } from './logger'

interface ApiClientOptions extends RequestInit {
  retries?: number
  retryDelay?: number
  timeout?: number
}

interface ApiError extends Error {
  status?: number
  statusText?: string
  data?: unknown
}

/**
 * API Client
 * 
 * Wraps fetch with:
 * - Centralized error handling
 * - Retry logic
 * - Timeout support
 * - Error logging
 * 
 * Production Pattern: Single point of failure handling
 */
export class ApiClient {
  private baseUrl: string

  constructor(baseUrl: string = '') {
    this.baseUrl = baseUrl
  }

  /**
   * Make API request with error handling
   */
  async request<T>(
    url: string,
    options: ApiClientOptions = {}
  ): Promise<T> {
    const {
      retries = 1,
      retryDelay = 1000,
      timeout = 10000,
      ...fetchOptions
    } = options

    const fullUrl = url.startsWith('http') ? url : `${this.baseUrl}${url}`

    let lastError: ApiError | null = null

    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        // Create abort controller for timeout
        const controller = new AbortController()
        const timeoutId = setTimeout(() => controller.abort(), timeout)

        try {
          const response = await fetch(fullUrl, {
            ...fetchOptions,
            signal: controller.signal,
          })

          clearTimeout(timeoutId)

          if (!response.ok) {
            const error: ApiError = new Error(
              `API request failed: ${response.status} ${response.statusText}`
            )
            error.status = response.status
            error.statusText = response.statusText

            // Try to parse error body
            try {
              const errorData = await response.json()
              error.data = errorData
            } catch {
              // Ignore JSON parse errors
            }

            // Log error
            logger.error('apiClient', `Request failed: ${url}`, {
              status: response.status,
              statusText: response.statusText,
              attempt: attempt + 1,
            })

            // Don't retry on 4xx errors (client errors)
            if (response.status >= 400 && response.status < 500) {
              throw error
            }

            lastError = error
            continue
          }

          // Parse response
          const data = await response.json()
          return data as T
        } catch (fetchError: any) {
          clearTimeout(timeoutId)

          if (fetchError.name === 'AbortError') {
            const error: ApiError = new Error(`Request timeout: ${url}`)
            logger.error('apiClient', `Request timeout: ${url}`, {
              timeout,
              attempt: attempt + 1,
            })
            lastError = error
            continue
          }

          throw fetchError
        }
      } catch (error: any) {
        lastError = error

        // If this is the last attempt, throw
        if (attempt === retries) {
          break
        }

        // Wait before retry
        await new Promise((resolve) => setTimeout(resolve, retryDelay * (attempt + 1)))
      }
    }

    // All retries failed
    if (lastError) {
      logger.error('apiClient', `All retries failed: ${url}`, {
        retries,
        error: lastError.message,
      })
      throw lastError
    }

    throw new Error(`Unknown error: ${url}`)
  }

  /**
   * GET request
   */
  async get<T>(url: string, options?: ApiClientOptions): Promise<T> {
    return this.request<T>(url, { ...options, method: 'GET' })
  }

  /**
   * POST request
   */
  async post<T>(url: string, data?: unknown, options?: ApiClientOptions): Promise<T> {
    return this.request<T>(url, {
      ...options,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
      body: data ? JSON.stringify(data) : undefined,
    })
  }
}

// Default instance for client-side requests
export const apiClient = new ApiClient()


