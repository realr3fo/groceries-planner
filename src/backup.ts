import { locations, people, starterBundles } from './model'
import type { Grocery, GroceryBundle, PlannerData, ShoppingItem } from './model'

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function text(value: unknown) {
  return typeof value === 'string'
}

function id(value: unknown): value is string {
  return typeof value === 'string' && /^[a-z0-9-]{1,120}$/i.test(value)
}

function isGrocery(value: unknown): value is Grocery {
  return isObject(value) && id(value.id) && typeof value.name === 'string' && Boolean(value.name.trim())
    && (value.icon === undefined || typeof value.icon === 'string' && value.icon.length <= 16)
    && text(value.category) && text(value.quantity) && text(value.unit) && text(value.note)
    && locations.some(location => location === value.location)
    && ['', 'Refo', 'Hanna', 'Both'].includes(String(value.usualUser))
    && typeof value.order === 'number' && Number.isFinite(value.order)
    && (value.deleted === undefined || typeof value.deleted === 'boolean')
}

function isShoppingItem(value: unknown): value is ShoppingItem {
  return isObject(value) && id(value.id) && typeof value.name === 'string' && Boolean(value.name.trim())
    && (value.icon === undefined || typeof value.icon === 'string' && value.icon.length <= 16)
    && text(value.category) && text(value.quantity) && text(value.unit)
    && ['open', 'done', 'removed'].includes(String(value.status))
    && typeof value.added === 'number' && Number.isFinite(value.added)
    && (value.groceryId === undefined || id(value.groceryId))
}

function isBundle(value: unknown): value is GroceryBundle {
  return isObject(value) && id(value.id) && typeof value.name === 'string' && Boolean(value.name.trim())
    && people.some(person => person === value.person) && Array.isArray(value.groceryIds)
    && value.groceryIds.every(id)
    && (value.deleted === undefined || typeof value.deleted === 'boolean')
}

export function readBackup(source: string): PlannerData {
  const value: unknown = JSON.parse(source)
  if (!isObject(value) || value.version !== 1 || !Array.isArray(value.template) || !Array.isArray(value.shopping)
      || !value.template.every(isGrocery) || !value.shopping.every(isShoppingItem)
      || new Set(value.template.map(item => item.id)).size !== value.template.length
      || new Set(value.shopping.map(item => item.id)).size !== value.shopping.length) {
    throw new Error('Invalid groceries backup')
  }
  const bundles = value.bundles ?? starterBundles
  if (!Array.isArray(bundles) || !bundles.every(isBundle)
      || new Set(bundles.map(bundle => bundle.id)).size !== bundles.length) {
    throw new Error('Invalid groceries backup')
  }
  return { template: value.template, shopping: value.shopping, bundles }
}
