export const SERVICE_OPTIONS = [
  {
    value: 'complete-roof-replacement',
    label: 'Complete Roof Replacement',
    icon: 'home',
  },
  {
    value: 'storm-damage-emergency',
    label: 'Storm Damage & Emergency Repairs',
    icon: 'zap',
  },
  {
    value: 'premium-siding',
    label: 'Premium Siding Upgrade',
    icon: 'building',
  },
  {
    value: 'insurance-claim',
    label: 'Insurance Claim Assistance',
    icon: 'search',
  },
]

export const TIMELINE_OPTIONS = [
  {
    value: 'asap-active-storm-leak',
    label: 'ASAP / Active Storm Leak',
    icon: 'zap',
  },
  {
    value: 'within-1-2-weeks',
    label: 'Within 1-2 Weeks',
    icon: 'calendar',
  },
  {
    value: 'planning-insurance',
    label: 'Just Planning / Insurance Consultation',
    icon: 'search',
  },
]

export const SERVICES = SERVICE_OPTIONS.map((o) => o.value)
export const TIMELINES = TIMELINE_OPTIONS.map((o) => o.value)
