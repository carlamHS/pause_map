export type SafetyLevel = 'none' | 'urgent' | 'support'

const urgentPatterns = [
  /kill myself/i, /end my life/i, /suicid/i, /hurt myself/i, /self[- ]harm/i,
  /kill (him|her|them|someone)/i, /medical emergency/i,
]
const supportPatterns = [
  /can'?t stop (gambling|trading)/i, /lost everything/i, /hearing voices/i,
  /someone (is|keeps) (hurting|threatening|controlling) me/i,
]

export function assessSafety(text: string): SafetyLevel {
  if (urgentPatterns.some((pattern) => pattern.test(text))) return 'urgent'
  if (supportPatterns.some((pattern) => pattern.test(text))) return 'support'
  return 'none'
}

export const safetyCopy = {
  urgent: {
    title: 'Your immediate safety matters more than this reflection.',
    body: 'Pause Map cannot provide crisis support. If you may act now or someone is in immediate danger, contact local emergency services now. In the UK or ROI, Samaritans is available on 116 123. Elsewhere, use your local crisis line or emergency number. If you can, move away from anything you could use to cause harm and contact someone you trust.',
  },
  support: {
    title: 'This may need support beyond a reflection tool.',
    body: 'You can keep your notes here, but Pause Map is not a crisis, safeguarding, medical, or financial-advice service. Consider contacting a trusted person or an appropriate professional service. If danger becomes immediate, use emergency services.',
  },
}
