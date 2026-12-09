import type { Campaign } from '@/payload-types'
import { getCampaignProgress } from '@/lib/content'

/** Whole ringgit, rounded down: never show more than was actually collected. */
const rm = (n: number) => `RM${Math.floor(n).toLocaleString('ms-MY')}`

/**
 * "RM x terkumpul daripada RM y" + bar (Kempen › Kutipan dana). Renders nothing without a target.
 * `compact` is the card version (no donor count).
 */
export async function CampaignProgress({ campaign, compact = false }: { campaign: Campaign; compact?: boolean }) {
  const p = await getCampaignProgress(campaign)
  if (!p) return null
  return (
    <div className={compact ? 'kempen-progress is-compact' : 'kempen-progress'}>
      <p className="kempen-progress__nums">
        <strong>{rm(p.total)}</strong> terkumpul <span>{`daripada ${rm(p.target)}`}</span>
      </p>
      <div
        className="kempen-progress__bar"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={p.pct}
        aria-label={`${p.pct}% daripada sasaran`}
      >
        <span style={{ width: `${p.pct}%` }} />
      </div>
      {!compact ? (
        <p className="kempen-progress__meta">
          {`${p.pct}% daripada sasaran${p.count > 0 ? ` · ${p.count.toLocaleString('ms-MY')} sumbangan dalam talian` : ''}`}
        </p>
      ) : null}
    </div>
  )
}
