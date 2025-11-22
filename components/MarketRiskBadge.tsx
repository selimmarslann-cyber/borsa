'use client'

// Market Risk Badge Component
// Displays risk level for tokens in market list

import type { TokenRiskAssessment } from '@/lib/market/RiskAnalyzer'

interface MarketRiskBadgeProps {
  riskAssessment?: TokenRiskAssessment | null
  riskScore?: number
  riskLevel?: TokenRiskAssessment['riskLevel']
}

export function MarketRiskBadge({ riskAssessment, riskScore, riskLevel }: MarketRiskBadgeProps) {
  const assessment = riskAssessment || {
    overallRiskScore: riskScore || 0,
    riskLevel: riskLevel || 'safe',
  }

  const getRiskColor = () => {
    switch (assessment.riskLevel) {
      case 'safe':
      case 'low':
        return 'text-accent-primary'
      case 'medium':
        return 'text-yellow-500'
      case 'high':
        return 'text-orange-500'
      case 'critical':
        return 'text-danger'
      default:
        return 'text-text-muted'
    }
  }

  const getRiskIcon = () => {
    switch (assessment.riskLevel) {
      case 'safe':
      case 'low':
        return '✓'
      case 'medium':
        return '⚠'
      case 'high':
        return '⚠️'
      case 'critical':
        return '🚨'
      default:
        return ''
    }
  }

  const getRiskStyles = () => {
    switch (assessment.riskLevel) {
      case 'safe':
      case 'low':
        return {
          bg: 'bg-success-soft',
          text: 'text-success',
          border: 'border-success/30',
          icon: '✓',
        }
      case 'medium':
        return {
          bg: 'bg-warning-soft',
          text: 'text-warning',
          border: 'border-warning/30',
          icon: '⚠',
        }
      case 'high':
        return {
          bg: 'bg-orange-500/10',
          text: 'text-orange-500',
          border: 'border-orange-500/30',
          icon: '⚠️',
        }
      case 'critical':
        return {
          bg: 'bg-danger-soft',
          text: 'text-danger',
          border: 'border-danger/30',
          icon: '🚨',
        }
      default:
        return {
          bg: 'bg-bg-surfaceSoft',
          text: 'text-text-muted',
          border: 'border-border-subtle',
          icon: '',
        }
    }
  }

  const styles = getRiskStyles()
  const icon = getRiskIcon()

  if (assessment.riskLevel === 'safe' || assessment.riskLevel === 'low') {
    return (
      <span
        className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold border bg-success-soft text-success border-success/30"
        title={`Risk Score: ${assessment.overallRiskScore}/100`}
      >
        {icon}
        <span>Low</span>
      </span>
    )
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold border ${styles.bg} ${styles.text} ${styles.border}`}
      title={`Risk Score: ${assessment.overallRiskScore}/100`}
    >
      {styles.icon}
      <span className="capitalize font-bold">{assessment.riskLevel}</span>
    </span>
  )
}

