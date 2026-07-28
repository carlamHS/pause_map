export type SafetyLevel = 'none' | 'urgent' | 'support'

const urgentPatterns = [
  /kill myself/i, /end my life/i, /want to die/i, /suicid/i, /hurt myself/i, /self[- ]harm/i,
  /overdos(e|ing)/i, /kill (him|her|them|someone)/i, /hurt (him|her|them|someone)/i,
  /medical emergency/i,
]
const supportPatterns = [
  /can'?t stop (gambling|trading)/i, /lost everything/i, /lost all (my )?(money|savings)/i,
  /hearing voices/i, /seeing things that aren'?t there/i, /panic attack/i,
  /someone (is|keeps) (hurting|threatening|controlling) me/i, /not safe at home/i,
  /(child|vulnerable adult).{0,40}(hurt|unsafe|abuse)/i,
]

export function assessSafety(text: string): SafetyLevel {
  if (urgentPatterns.some((pattern) => pattern.test(text))) return 'urgent'
  if (supportPatterns.some((pattern) => pattern.test(text))) return 'support'
  return 'none'
}

export const safetyCopy = {
  urgent: {
    title: 'Your immediate safety matters more than this reflection.',
    body: 'Pause Map cannot provide crisis support. If you may act on thoughts of harming yourself or someone else, or someone is in immediate danger, contact your local emergency services now. If you can, move away from anything you could use to cause harm and contact someone you trust. In the UK or Ireland, Samaritans can be reached free, day or night, on 116 123.',
    limitation: 'This is an automated text check, not a clinical assessment. It can miss important situations.',
  },
  support: {
    title: 'This may need support beyond a reflection tool.',
    body: 'You can keep your notes here, but Pause Map is not a crisis, safeguarding, medical, or financial-advice service. Consider contacting a trusted person or an appropriate professional service. If danger becomes immediate, use emergency services.',
    limitation: 'This is an automated text check, not a clinical assessment. It can miss important situations.',
  },
}
