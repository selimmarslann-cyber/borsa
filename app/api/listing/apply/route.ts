// Listing Application API
// Accepts token listing requests

import { NextRequest, NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'

interface ListingRequest {
  projectName: string
  tokenSymbol: string
  tokenAddress: string
  chains: string[]
  website?: string
  twitter?: string
  telegram?: string
  contactEmail: string
  message?: string
}

const LISTINGS_FILE = path.join(process.cwd(), 'data', 'listings.json')

// Ensure data directory exists
const dataDir = path.dirname(LISTINGS_FILE)
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true })
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as ListingRequest

    // Validate required fields
    if (!body.projectName || !body.tokenSymbol || !body.tokenAddress || !body.contactEmail) {
      return NextResponse.json(
        { error: 'Missing required fields: projectName, tokenSymbol, tokenAddress, contactEmail' },
        { status: 400 }
      )
    }

    // Read existing listings
    let listings: Array<ListingRequest & { id: string; status: string; submittedAt: number }> = []
    if (fs.existsSync(LISTINGS_FILE)) {
      const fileContent = fs.readFileSync(LISTINGS_FILE, 'utf-8')
      listings = JSON.parse(fileContent)
    }

    // Add new listing
    const newListing = {
      id: `listing-${Date.now()}`,
      ...body,
      status: 'new',
      submittedAt: Date.now(),
    }

    listings.push(newListing)

    // Save to file
    fs.writeFileSync(LISTINGS_FILE, JSON.stringify(listings, null, 2))

    return NextResponse.json({
      success: true,
      listingId: newListing.id,
      message: 'Listing request submitted successfully',
    })
  } catch (error) {
    console.error('Error processing listing request:', error)
    return NextResponse.json(
      { error: 'Failed to process listing request' },
      { status: 500 }
    )
  }
}

