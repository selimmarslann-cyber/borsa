// Health Check Endpoint
// Basic health check for monitoring and load balancers
// Returns service status and version info

import { NextResponse } from 'next/server'

/**
 * GET /api/health
 * 
 * Basic health check endpoint
 * Returns service status, timestamp, and version
 * 
 * Used by:
 * - Load balancers for health checks
 * - Monitoring systems
 * - Deployment pipelines
 */
export async function GET() {
  try {
    const response = {
      status: 'ok',
      time: new Date().toISOString(),
      timestamp: Date.now(),
      version: process.env.npm_package_version || '1.0.0',
      environment: process.env.NODE_ENV || 'development',
    }

    return NextResponse.json(response, { status: 200 })
  } catch (error) {
    return NextResponse.json(
      {
        status: 'error',
        time: new Date().toISOString(),
        timestamp: Date.now(),
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}
