// Logging Utility
// Centralized logging with tags and log levels
// Production-ready observability

type LogLevel = 'info' | 'warn' | 'error'

interface LogEntry {
  level: LogLevel
  tag: string
  message: string
  data?: unknown
  timestamp: number
}

/**
 * Logger Utility
 * 
 * Provides structured logging with:
 * - Log levels (info, warn, error)
 * - Tags for filtering ([markets], [klines], [orderbook], [trades])
 * - Timestamps
 * - Optional data payload
 * 
 * Production Pattern: Tagged logs for easy filtering in dev tools
 */
class Logger {
  private logs: LogEntry[] = []
  private maxLogs = 100 // Keep last 100 logs in memory

  /**
   * Log info message
   */
  info(tag: string, message: string, data?: unknown): void {
    this.log('info', tag, message, data)
  }

  /**
   * Log warning message
   */
  warn(tag: string, message: string, data?: unknown): void {
    this.log('warn', tag, message, data)
  }

  /**
   * Log error message
   */
  error(tag: string, message: string, data?: unknown): void {
    this.log('error', tag, message, data)
  }

  /**
   * Internal log method
   */
  private log(level: LogLevel, tag: string, message: string, data?: unknown): void {
    const entry: LogEntry = {
      level,
      tag,
      message,
      data,
      timestamp: Date.now(),
    }

    // Add to in-memory log buffer
    this.logs.push(entry)
    if (this.logs.length > this.maxLogs) {
      this.logs.shift()
    }

    // Output to console with clear formatting
    const prefix = `[${tag}]`
    const timestamp = new Date(entry.timestamp).toISOString()

    switch (level) {
      case 'info':
        console.log(`${prefix} ${message}`, data ? { data, timestamp } : { timestamp })
        break
      case 'warn':
        console.warn(`${prefix} ${message}`, data ? { data, timestamp } : { timestamp })
        break
      case 'error':
        console.error(`${prefix} ${message}`, data ? { data, timestamp } : { timestamp })
        break
    }
  }

  /**
   * Get recent logs (for debugging)
   */
  getLogs(level?: LogLevel, tag?: string): LogEntry[] {
    let filtered = [...this.logs]

    if (level) {
      filtered = filtered.filter((log) => log.level === level)
    }

    if (tag) {
      filtered = filtered.filter((log) => log.tag === tag)
    }

    return filtered
  }

  /**
   * Clear logs
   */
  clear(): void {
    this.logs = []
  }
}

// Singleton instance
export const logger = new Logger()
