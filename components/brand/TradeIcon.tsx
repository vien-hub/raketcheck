import { Bike, Hammer, Droplets, Plug, SprayCan, Wrench, type LucideIcon } from 'lucide-react'
import type { TradeCategory } from '@/lib/domain/enums'

export const TRADE_ICON: Record<TradeCategory, LucideIcon> = {
  PLUMBING_WATERWORKS: Droplets,
  ELECTRICAL_APPLIANCE_REPAIR: Plug,
  CARPENTRY_MASONRY: Hammer,
  HOUSEHOLD_UTILITY_HELP: SprayCan,
  MOTORCYCLE_BIKE_REPAIR: Bike,
}

/** The Lucide icon for a trade (a wrench when the trade is not set). */
export function TradeIcon({ trade, className }: { trade: TradeCategory | null | undefined; className?: string }) {
  const Icon = trade ? TRADE_ICON[trade] : Wrench
  return <Icon className={className} aria-hidden="true" />
}
