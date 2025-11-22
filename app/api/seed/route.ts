// API endpoint to seed demo data (development only)

import { NextResponse } from 'next/server'
import { seedData } from '@/scripts/seed-demo-data'

export async function POST() {
  // In production, add authentication/authorization check here
  if (process.env.NODE_ENV === 'production') {
    return NextResponse.json(
      { error: 'Seeding is disabled in production' },
      { status: 403 }
    )
  }

  try {
    await seedData()
    return NextResponse.json({ message: 'Demo data seeded successfully' })
  } catch (error) {
    console.error('Error seeding data:', error)
    return NextResponse.json(
      { error: 'Failed to seed data' },
      { status: 500 }
    )
  }
}

