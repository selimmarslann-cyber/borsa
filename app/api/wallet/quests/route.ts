// Wallet Quests API
// Returns quests data with status and rewards

import { NextRequest, NextResponse } from 'next/server'
import type { QuestsData } from '@/types/wallet'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const walletAddress = searchParams.get('wallet')

    if (!walletAddress) {
      return NextResponse.json(
        { error: 'wallet parameter is required' },
        { status: 400 }
      )
    }

    // Mock quests data
    // In production, fetch from quest system and user progress
    const questsData: QuestsData = {
      summary: {
        completedCount: 3,
        pendingCount: 2,
        questEarningsUsd: 14.0,
      },
      quests: [
        {
          id: 'first-swap',
          title: 'İlk İşlemini Yap',
          description: 'NONEX üzerinden ilk swap işlemini yap.',
          status: 'COMPLETED',
          rewardLabel: '+5 USDT işlem iadesi',
        },
        {
          id: 'invite-3-friends',
          title: '3 Arkadaşını Davet Et',
          description: 'En az 3 kişi referans linkinle cüzdan bağlasın.',
          status: 'IN_PROGRESS',
          rewardLabel: 'Seviyeni Silver\'a yükselt + ekstra %1 fee payı',
          progress: {
            current: 2,
            target: 3,
          },
        },
        {
          id: 'weekly-trader',
          title: 'Haftalık Trader',
          description: 'Bu hafta en az 1.000 USDT\'lik hacim yap.',
          status: 'IN_PROGRESS',
          rewardLabel: '+10 USDT bonus iade',
          progress: {
            current: 750,
            target: 1000,
          },
        },
        {
          id: 'referral-milestone-10',
          title: '10 Referral Hedefi',
          description: 'Toplam 10 kişi referans linkinle platforma katılsın.',
          status: 'LOCKED',
          rewardLabel: 'Gold seviyeye yüksel + özel badge',
        },
        {
          id: 'trade-champion',
          title: 'Trade Şampiyonu',
          description: 'Bir ayda 10.000 USDT\'lik hacim yap.',
          status: 'LOCKED',
          rewardLabel: '+50 USDT bonus + Platinum tier',
        },
      ],
    }

    return NextResponse.json(questsData)
  } catch (error) {
    console.error('Error fetching quests:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch quests' },
      { status: 500 }
    )
  }
}

