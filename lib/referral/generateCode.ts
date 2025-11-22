// Referral Code Generator
// Creates unique referral codes for users

export function generateReferralCode(displayName?: string): string {
  if (displayName) {
    // Slugify display name
    const slug = displayName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '')
      .substring(0, 12)
    
    // Check if slug is too short or empty, generate random instead
    if (slug.length < 4) {
      return generateRandomCode()
    }

    // Add random suffix if needed for uniqueness (will be checked by caller)
    const randomSuffix = Math.random().toString(36).substring(2, 5)
    return `${slug}${randomSuffix}`
  }

  return generateRandomCode()
}

function generateRandomCode(): string {
  const length = 6 + Math.floor(Math.random() * 3) // 6-8 characters
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  let code = ''
  
  for (let i = 0; i < length; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  
  return code
}

