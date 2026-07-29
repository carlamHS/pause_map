import { z } from 'zod'

export const provenanceSchema = z.object({
  source: z.enum(['user', 'ai_suggested', 'user_confirmed', 'system']),
  createdAt: z.string(),
  confirmedAt: z.string().optional(),
  originalText: z.string().optional(),
})

export const nodeTypeSchema = z.enum([
  'trigger', 'emotion', 'urge', 'interpretation', 'value', 'rule', 'belief',
  'promise', 'mindset', 'action', 'missing_context', 'body',
])

export const mapNodeSchema = z.object({
  id: z.string(),
  type: nodeTypeSchema,
  lane: z.enum(['outside', 'inside', 'choice']),
  label: z.string().min(1),
  provenance: provenanceSchema,
  status: z.enum(['draft', 'suggested', 'confirmed', 'rejected']).default('confirmed'),
})

export const mapEdgeSchema = z.object({
  id: z.string(), from: z.string(), to: z.string(),
  relation: z.enum(['triggered', 'followed_by', 'interpreted_as', 'appeared_to_prove', 'threatened', 'promised_relief_from', 'reframed_as', 'led_to']),
})

export const reflectionSchema = z.object({
  id: z.string(),
  mode: z.enum(['rapid', 'deep']),
  createdAt: z.string(),
  updatedAt: z.string(),
  title: z.string(),
  status: z.enum(['active', 'completed', 'archived']),
  commandPressure: z.enum(['leave', 'pull', 'strong', 'impossible']).optional(),
  nodes: z.array(mapNodeSchema),
  edges: z.array(mapEdgeSchema),
  decision: z.object({
    outcome: z.enum(['continue', 'delay', 'investigate', 'reduce', 'reversible', 'record', 'none', 'deep_map']),
    note: z.string(),
    reviewAt: z.string().optional(),
  }).optional(),
})

export const compassProfileSchema = z.object({
  id: z.literal('my-compass'),
  createdAt: z.string(),
  updatedAt: z.string(),
  sourceReflectionIds: z.array(z.string()),
  values: z.string().min(1).max(900),
  pressurePatterns: z.string().min(1).max(900),
  choicePractices: z.string().min(1).max(900),
  openQuestion: z.string().min(1).max(600),
  provenance: provenanceSchema,
})

export type Provenance = z.infer<typeof provenanceSchema>
export type NodeType = z.infer<typeof nodeTypeSchema>
export type MapNode = z.infer<typeof mapNodeSchema>
export type MapEdge = z.infer<typeof mapEdgeSchema>
export type Reflection = z.infer<typeof reflectionSchema>
export type CompassProfile = z.infer<typeof compassProfileSchema>

export type AppView = 'home' | 'rapid' | 'deep' | 'map' | 'library' | 'compass' | 'settings' | 'about'

export const now = () => new Date().toISOString()
export const uid = (prefix = 'id') => `${prefix}_${crypto.randomUUID?.() ?? Math.random().toString(36).slice(2)}`
