import { createPinia, getActivePinia, setActivePinia } from 'pinia'
import config from '@/config'
import { useCharacterStore } from '@/store'
import type { Character } from '@/store/character'

export interface StatValue {
  value: number
  bonus: number
}

export interface EffectiveStats {
  attributes: Record<string, StatValue>
  skills: Record<string, StatValue>
  origins: Record<string, StatValue>
}

// Runs the editor's own bonus rules (legacies, potentials, gifted points...) on a stored character,
// in a throwaway store, so the figures match what the owner sees in the editor.
export function computeEffectiveStats(data: Record<string, unknown>): EffectiveStats | null {
  // useStore(pinia) makes that pinia the globally active one: restore it so the app's own store keeps resolving
  const previous = getActivePinia()
  try {
    const store = useCharacterStore(createPinia())
    store.loadCharacter(data as unknown as Character)

    const attributes: Record<string, StatValue> = {}
    for (const attribute of config.attributes) {
      const raw = store.attributeValue(attribute) || 1
      attributes[attribute.name] = { value: store.effectiveAttributeValue(attribute), bonus: store.effectiveAttributeValue(attribute) - raw }
    }
    const skills: Record<string, StatValue> = {}
    for (const skill of config.skills) {
      const raw = store.skillValue(skill) || 0
      skills[skill.name] = { value: store.effectiveSkillValue(skill), bonus: store.effectiveSkillValue(skill) - raw }
    }
    const origins: Record<string, StatValue> = {}
    for (const origin of config.origins) {
      const raw = store.originValue(origin) || 0
      origins[origin.name] = { value: store.effectiveOriginValue(origin), bonus: store.effectiveOriginValue(origin) - raw }
    }
    return { attributes, skills, origins }
  } catch {
    return null
  } finally {
    setActivePinia(previous)
  }
}
