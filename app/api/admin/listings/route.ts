// Admin Listings API
// View and manage listing requests

import { NextRequest, NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'

const LISTINGS_FILE = path.join(process.cwd(), 'data', 'listings.json')

export async function GET(request: NextRequest) {
  try {
    // TODO: Add authentication check
    // if (!isAdmin(request)) {
    //   return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    // }

    if (!fs.existsSync(LISTINGS_FILE)) {
      return NextResponse.json({ listings: [] })
    }

    const fileContent = fs.readFileSync(LISTINGS_FILE, 'utf-8')
    const listings = JSON.parse(fileContent)

    return NextResponse.json({ listings })
  } catch (error) {
    console.error('Error fetching listings:', error)
    return NextResponse.json(
      { error: 'Failed to fetch listings' },
      { status: 500 }
    )
  }
}

export async function PATCH(request: NextRequest) {
  try {
    // TODO: Add authentication check

    const body = await request.json()
    const { id, status } = body

    if (!id || !status) {
      return NextResponse.json(
        { error: 'Missing id or status' },
        { status: 400 }
      )
    }

    if (!fs.existsSync(LISTINGS_FILE)) {
      return NextResponse.json(
        { error: 'No listings found' },
        { status: 404 }
      )
    }

    const fileContent = fs.readFileSync(LISTINGS_FILE, 'utf-8')
    const listings = JSON.parse(fileContent)

    const index = listings.findIndex((l: any) => l.id === id)
    if (index === -1) {
      return NextResponse.json(
        { error: 'Listing not found' },
        { status: 404 }
      )
    }

    listings[index].status = status
    listings[index].updatedAt = Date.now()

    fs.writeFileSync(LISTINGS_FILE, JSON.stringify(listings, null, 2))

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error updating listing:', error)
    return NextResponse.json(
      { error: 'Failed to update listing' },
      { status: 500 }
    )
  }
}

