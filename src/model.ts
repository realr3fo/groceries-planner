export const categories = ['Produce', 'Dairy & eggs', 'Meat & fish', 'Pantry', 'Frozen', 'Household', 'Other']
export const locations = ['Fridge', 'Freezer', 'Pantry', 'Cupboard'] as const
export type Location = typeof locations[number]
export const people = ['Refo', 'Hanna', 'Both'] as const
export type Person = typeof people[number]

export interface Grocery {
  id: string
  name: string
  category: string
  location: Location
  quantity: string
  unit: string
  note: string
  usualUser: '' | Person
  icon?: string
  order: number
  deleted?: boolean
}

export interface ShoppingItem {
  id: string
  groceryId?: string
  icon?: string
  name: string
  category: string
  quantity: string
  unit: string
  status: 'open' | 'done' | 'removed'
  added: number
}

export interface GroceryBundle {
  id: string
  name: string
  person: Person
  groceryIds: string[]
  deleted?: boolean
}

export interface Records {
  template: Grocery
  shopping: ShoppingItem
  bundles: GroceryBundle
}

export interface PlannerData {
  template: Grocery[]
  shopping: ShoppingItem[]
  bundles: GroceryBundle[]
}

export const emptyGrocery = {
  name: '', category: 'Produce', location: 'Fridge' as Location,
  quantity: '', unit: '', note: '', usualUser: '' as Grocery['usualUser'],
}

const starter: [string, string, Location, string?, string?][] = [
  ['Avocados', 'Produce', 'Pantry'],
  ['Bananas', 'Produce', 'Pantry'],
  ['Cherry tomatoes', 'Produce', 'Fridge'],
  ['Lemons', 'Produce', 'Fridge'],
  ['Baby spinach', 'Produce', 'Fridge'],
  ['Milk', 'Dairy & eggs', 'Fridge', '2', 'L'],
  ['Eggs', 'Dairy & eggs', 'Fridge', '12'],
  ['Greek yogurt', 'Dairy & eggs', 'Fridge'],
  ['Butter', 'Dairy & eggs', 'Fridge'],
  ['Chicken', 'Meat & fish', 'Fridge'],
  ['Salmon', 'Meat & fish', 'Freezer'],
  ['Pasta', 'Pantry', 'Pantry'],
  ['Oats', 'Pantry', 'Pantry'],
  ['Tinned tomatoes', 'Pantry', 'Pantry'],
  ['Olive oil', 'Pantry', 'Pantry'],
  ['Frozen peas', 'Frozen', 'Freezer'],
  ['Frozen berries', 'Frozen', 'Freezer'],
  ['Dish soap', 'Household', 'Cupboard'],
  ['Toilet paper', 'Household', 'Cupboard'],
]

export const seed: Grocery[] = starter.map(([name, category, location, quantity = '', unit = ''], order) => ({
  ...emptyGrocery, id: 'starter-' + order, name, category, location, quantity, unit, order,
}))

export const starterBundles: GroceryBundle[] = [
  { id: 'refo-breakfast', name: 'Breakfast', person: 'Refo', groceryIds: [] },
  { id: 'hanna-breakfast', name: 'Breakfast', person: 'Hanna', groceryIds: [] },
]

export const initialData: PlannerData = { template: seed, shopping: [], bundles: starterBundles }

export function bundleTitle(bundle: Pick<GroceryBundle, 'person' | 'name'>) {
  return bundle.person === 'Both' ? bundle.name : `${bundle.person}’s ${bundle.name[0]?.toLocaleLowerCase() ?? ''}${bundle.name.slice(1)}`
}
export const templateKey = (id: string) => 'template-' + id

export function group<T>(items: T[], key: (item: T) => string, preferred: readonly string[]) {
  const groups = new Map<string, T[]>()
  for (const item of items) {
    const name = key(item)
    const group = groups.get(name) ?? []
    group.push(item)
    groups.set(name, group)
  }
  const names = [...new Set([...preferred, ...groups.keys()])]
  return names.flatMap(name => {
    const items = groups.get(name)
    return items ? [{ name, items }] : []
  })
}

export function singleLine(value: string) {
  return value.trim().replace(/\s+/g, ' ')
}

export function itemText(item: ShoppingItem) {
  const quantity = [item.quantity, item.unit].filter(Boolean).join(' ')
  return quantity ? `${item.name} — ${quantity}` : item.name
}

export function titleForTodoist(date = new Date()) {
  const dateParts = new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Europe/Stockholm', year: 'numeric', month: '2-digit', day: '2-digit',
  }).format(date)
  return `Groceries – ${dateParts}`
}

export function importNames(text: string, template: Grocery[]) {
  const seen = new Set(template.filter(item => !item.deleted).map(item => item.name.toLowerCase()))
  return text.split(/\r?\n/).flatMap(line => {
    const name = singleLine(line.replace(/^\s*[-*•]\s+/, '')).slice(0, 120)
    const key = name.toLowerCase()
    if (!name || seen.has(key)) return []
    seen.add(key)
    return [name]
  })
}
