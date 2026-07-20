import type { Reflection } from '../types'
import { now, uid } from '../types'

export function createSampleReflection(): Reflection {
  const timestamp = now()
  const node = (type: Reflection['nodes'][number]['type'], lane: Reflection['nodes'][number]['lane'], label: string, source: Reflection['nodes'][number]['provenance']['source'] = 'user') => ({ id: uid('node'), type, lane, label, status: 'confirmed' as const, provenance: { source, createdAt: timestamp, confirmedAt: source === 'user_confirmed' ? timestamp : undefined } })
  const nodes = [
    node('trigger', 'outside', 'A peer announced a polished new project.'),
    node('emotion', 'inside', 'Restless, with a tight feeling in my chest.'),
    node('urge', 'inside', 'Drop my plan and start something new immediately.'),
    node('interpretation', 'inside', 'Their progress appeared to prove that I was falling behind.'),
    node('value', 'inside', 'I want to make useful work and keep growing.'),
    node('mindset', 'choice', 'Their visible milestone is real, and growth matters to me. It does not make abandoning a considered plan the only serious response. I can finish one useful step before I reconsider direction.', 'user_confirmed'),
    node('action', 'choice', 'Finish the current prototype, then review the other idea on Friday.'),
  ]
  return {
    id: uid('reflection'), mode: 'deep', createdAt: timestamp, updatedAt: timestamp,
    title: 'When someone else’s launch made my plan feel too slow', status: 'completed', nodes,
    edges: nodes.slice(1).map((item, index) => ({ id: uid('edge'), from: nodes[index].id, to: item.id, relation: 'followed_by' })),
  }
}
