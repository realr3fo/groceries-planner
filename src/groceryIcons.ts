const groceries: [string, string, RegExp][] = [
  ['🥑', 'Avocado', /avocado/],
  ['🍌', 'Banana', /banana/],
  ['🍅', 'Tomato', /tomato|passata/],
  ['🍋', 'Lemon', /lemon/],
  ['🥬', 'Leafy greens', /spinach|lettuce|kale|salad|cabbage/],
  ['🥛', 'Milk', /milk|mjölk/],
  ['🥚', 'Egg', /eggs?|ägg/],
  ['🥣', 'Bowl', /yogurt|yoghurt|oats?|granola|muesli|cereal|porridge/],
  ['🧈', 'Butter', /butter/],
  ['🍗', 'Chicken', /chicken|turkey/],
  ['🐟', 'Fish', /salmon|fish|tuna|cod/],
  ['🍝', 'Pasta', /pasta|spaghetti|noodles/],
  ['🫒', 'Olive', /olives?/],
  ['🫛', 'Peas', /peas?\b/],
  ['🫐', 'Berries', /berr(?:y|ies)/],
  ['🧼', 'Soap', /soap|detergent/],
  ['🧻', 'Paper', /toilet paper|paper towels?/],
  ['🍎', 'Apple', /apples?/],
  ['🍞', 'Bread', /bread|toast|bun/],
  ['🧀', 'Cheese', /cheese/],
  ['🥕', 'Carrot', /carrots?/],
  ['🥦', 'Broccoli', /broccoli/],
  ['🍊', 'Orange', /oranges?/],
  ['🥔', 'Potato', /potato/],
  ['🥩', 'Meat', /beef|pork|steak|meat/],
  ['🍚', 'Rice', /rice/],
  ['☕', 'Coffee or tea', /coffee|tea|espresso/],
  ['🍯', 'Honey', /honey/],
  ['🍫', 'Chocolate', /chocolate/],
  ['🧃', 'Juice', /juice/],
]

const categoryIcons: Record<string, string> = {
  Produce: '🥕', 'Dairy & eggs': '🥛', 'Meat & fish': '🥩',
  Pantry: '🫙', Frozen: '🧊', Household: '🧽',
}
export const iconOptions = [
  ...groceries.map(([icon, label]) => ({ icon, label })),
  { icon: '🫙', label: 'Jar' }, { icon: '🧊', label: 'Frozen' },
  { icon: '🧽', label: 'Cleaning' }, { icon: '🛒', label: 'Groceries' },
]

export function groceryIcon(item: { name: string; category: string; icon?: string }) {
  if (item.icon) return item.icon
  const name = item.name.toLowerCase()
  return groceries.find(([, , pattern]) => pattern.test(name))?.[0] ?? categoryIcons[item.category] ?? '🛒'
}
