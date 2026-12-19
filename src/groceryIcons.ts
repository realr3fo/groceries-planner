import {
  Apple, Banana, Bean, Beef, BrushCleaning, Candy, Carrot, Cherry, Citrus, Coffee, Cookie,
  CookingPot, Croissant, CupSoda, Droplet, Drumstick, Egg, Fish, Flame, GlassWater, Grape,
  IceCreamCone, LeafyGreen, Milk, Nut, Package, Pizza, Popcorn, Salad, Sandwich, Shell,
  ShoppingBasket, Snowflake, Soup, SprayCan, Toilet, Wheat, Wine,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

const icons = {
  milk: ['Milk & plant milk', Milk, 'blue', 'oat milk|almond milk|soy milk|plant milk|havredryck|havremjolk|mjolk|milk|ikaffe|cream|vispgradde'],
  yogurt: ['Yogurt & porridge', Soup, 'blue', 'greek yogurt|greek yoghurt|yogurt|yoghurt|skyr|kvarg|filmjolk|porridge|grot|overnight oats'],
  egg: ['Eggs', Egg, 'gold', 'egg|eggs|agg'],
  cheese: ['Cheese & butter', Sandwich, 'gold', 'cream cheese|cottage cheese|cheese|halloumi|feta|mozzarella|ost|butter|smor'],
  bacon: ['Bacon & cured meat', Beef, 'rose', 'bacon|bacons|pancetta|prosciutto|ham|skinka|salami|charcuterie'],
  poultry: ['Chicken & turkey', Drumstick, 'rose', 'chicken nuggets|turkey cutlets|chicken|kyckling|turkey|kalkon|nuggets'],
  meat: ['Meat & sausages', Beef, 'rose', 'ground beef|minced meat|ground meat|kottfars|notfars|beef|pork|steak|meat|korv|sausage|sausages|chorizo'],
  fish: ['Fish', Fish, 'blue', 'salmon|fish|tuna|cod|lax|fisk|tonfisk|torsk|sill'],
  seafood: ['Seafood', Shell, 'rose', 'shrimp|prawn|prawns|scampi|rakor|mussels|seafood|skaldjur'],
  oil: ['Oil & vinegar', Droplet, 'gold', 'olive oil|olivolja|rapeseed oil|rapsolja|sesame oil|vinager|vinegar|oil|olja'],
  chili: ['Chilies & hot sauce', Flame, 'rose', 'hot sauce|chili sauce|chilli sauce|jalapeno|chili|chilli|sriracha|sambal'],
  tomato: ['Tomatoes', Cherry, 'rose', 'cherry tomato|cherry tomatoes|tinned tomatoes|canned tomatoes|tomato|tomatoes|tomater|tomat|passata'],
  avocado: ['Avocados', Salad, 'green', 'avocado|avocados|avokado|guacamole'],
  greens: ['Greens & herbs', LeafyGreen, 'green', 'baby spinach|green salad|lettuce|salad|spinach|kale|cabbage|broccoli|herbs|spenat|sallad|gronkal|persilja|basilika'],
  veg: ['Vegetables & roots', Carrot, 'gold', 'carrot|carrots|morot|morotter|potato|potatoes|potatis|onion|onions|lok|garlic|vitlok|pepper|paprika|cucumber|gurka|mushroom|svamp|zucchini'],
  apple: ['Apples & pears', Apple, 'rose', 'apple|apples|applen|pear|pears|paron'],
  banana: ['Bananas', Banana, 'gold', 'banana|bananas|banan|bananer'],
  citrus: ['Citrus fruits', Citrus, 'gold', 'lemon|lemons|citron|lime|limes|orange|oranges|apelsin|mandarin|clementine'],
  berries: ['Berries & cherries', Cherry, 'rose', 'frozen berries|mixed berries|berries|berry|strawberry|strawberries|raspberries|blueberries|cherry|cherries|jordgubbar|hallon|blabar|bar'],
  fruit: ['Grapes & other fruit', Grape, 'plum', 'grape|grapes|vindruvor|mango|pineapple|ananas|melon|kiwi|fruit|frukt'],
  beans: ['Beans & peas', Bean, 'green', 'frozen peas|beans|bean|bonor|artor|peas|lentils|linser|chickpeas|kikarter'],
  nuts: ['Nuts & nut butter', Nut, 'gold', 'peanut butter|almond butter|jordnotssmor|peanuts|almonds|nuts|notter|cashews|walnuts|pistachios'],
  bread: ['Bread & sandwiches', Sandwich, 'gold', 'sourdough bread|flatbread|sourdough|bread|toast|sandwich|brod|knackebrod|frallor'],
  pastry: ['Pastries', Croissant, 'gold', 'croissant|bagel|pastry|kanelbulle|bulle|pancakes|waffles'],
  wheat: ['Oats, rice & flour', Wheat, 'gold', 'black rice|brown rice|havregryn|oats|granola|muesli|ris|rice|flour|mjol|cereal|crackers'],
  pasta: ['Pasta & noodles', CookingPot, 'gold', 'pasta|spaghetti|noodles|nudlar|macaroni|penne|ramen'],
  soup: ['Soup & stock', Soup, 'gold', 'soup|soppa|broth|buljong|stew'],
  pizza: ['Pizza', Pizza, 'rose', 'pizza'],
  frozen: ['Frozen goods', Snowflake, 'blue', 'bag of ice|ice cubes|ice'],
  dessert: ['Ice cream & desserts', IceCreamCone, 'plum', 'ice cream|gelato|sorbet|glass|dessert'],
  snack: ['Snacks & popcorn', Popcorn, 'gold', 'popcorn|crisps|chips|snacks'],
  cookies: ['Cookies & biscuits', Cookie, 'gold', 'cookie|cookies|biscuit|biscuits|kakor'],
  sweets: ['Chocolate & sweets', Candy, 'plum', 'milk chocolate|dark chocolate|chocolate|choklad|candy|godis|sweets'],
  coffee: ['Coffee & tea', Coffee, 'gold', 'instant coffee|coffee beans|coffee|kaffe|espresso|matcha|tea|te'],
  water: ['Water', GlassWater, 'blue', 'sparkling water|mineral water|mineralvatten|vatten|water'],
  drink: ['Juice & soft drinks', CupSoda, 'rose', 'apple juice|orange juice|juice|soda|lask|cola|saft'],
  wine: ['Wine & beer', Wine, 'plum', 'wine|vin|beer|ol|cider'],
  dishes: ['Dishwasher & cleaning', BrushCleaning, 'green', 'dishwasher tablets|dishwasher pills|machine detergent|dish soap|diskmedel|diskmaskinstabletter|maskindiskmedel|dishwasher|sponge|cleaning'],
  personal: ['Soap & toiletries', SprayCan, 'blue', 'hand soap|handwash soap|body wash|handwash|shampoo|schampo|conditioner|lotion|deodorant|tandkram|toothpaste|soap|tval'],
  paper: ['Toilet paper', Toilet, 'blue', 'toilet paper|toapapper|toalettpapper|paper towels|hushallspapper'],
  household: ['Household supplies', Package, 'green', 'laundry detergent|fabric softener|trash bags|bin bags|laundry|tvattmedel'],
  packaged: ['Pantry & packaged food', Package, 'gold', 'canned food|tin|jar|seasoning|spices|salt|sugar|socker|honey|honung'],
  grocery: ['Other groceries', ShoppingBasket, 'green', ''],
} satisfies Record<string, [string, LucideIcon, string, string]>

type IconKey = keyof typeof icons
const legacy: Record<string, IconKey> = {
  '🥑':'avocado', '🍌':'banana', '🍅':'tomato', '🍋':'citrus', '🍊':'citrus', '🥬':'greens', '🥦':'veg',
  '🥛':'milk', '🥚':'egg', '🥣':'yogurt', '🧈':'cheese', '🧀':'cheese', '🍗':'poultry', '🐟':'fish',
  '🥓':'bacon', '🥩':'meat', '🌭':'meat', '🍤':'seafood', '🌶️':'chili', '🍝':'pasta', '🍜':'pasta',
  '🫒':'oil', '🫛':'beans', '🫘':'beans', '🥜':'nuts', '🫐':'berries', '🍓':'berries', '🍒':'berries',
  '🍇':'fruit', '🍍':'fruit', '🥭':'fruit', '🍉':'fruit', '🍑':'fruit', '🥝':'fruit', '🥥':'fruit',
  '🍎':'apple', '🍐':'apple', '🥕':'veg', '🥔':'veg', '🫑':'veg', '🥒':'veg', '🧅':'veg', '🧄':'veg',
  '🍄':'veg', '🌽':'veg', '🍆':'veg', '🍞':'bread', '🫓':'bread', '🥯':'pastry', '🥐':'pastry',
  '🥞':'pastry', '🧇':'pastry', '🥨':'pastry', '🍚':'wheat', '🍦':'dessert', '🧁':'dessert', '🍕':'pizza',
  '🍪':'cookies', '🍿':'snack', '🍫':'sweets', '☕':'coffee', '🍵':'coffee', '🫖':'coffee', '🫗':'water',
  '🧃':'drink', '🥤':'drink', '🧼':'personal', '🧴':'personal', '🪥':'personal', '🧻':'paper',
  '🧽':'dishes', '🧺':'household', '🧊':'frozen', '🫙':'packaged', '🧂':'packaged', '🍯':'packaged',
  '🥫':'packaged', '🪴':'greens', '🌮':'bread', '🛒':'grocery',
}
const categories: Record<string, IconKey> = {
  produce: 'veg', 'dairy eggs': 'milk', 'meat fish': 'meat', pantry: 'packaged', frozen: 'frozen', household: 'household',
}

function normalize(text: string) {
  return text.toLowerCase().normalize('NFKD').replace(/\p{M}/gu, '').replace(/[^a-z0-9]+/g, ' ').trim()
}

const phrases = (Object.keys(icons) as IconKey[]).flatMap(key => icons[key][3].split('|').filter(Boolean).map(term => {
  const match = ' ' + normalize(term) + ' '
  return { key, match, words: match.trim().split(' ').length }
})).sort((a, b) => b.words - a.words)

export const iconOptions = (Object.keys(icons) as IconKey[]).map(icon => ({ icon, label: icons[icon][0] }))
  .sort((a, b) => a.label.localeCompare(b.label))

export function groceryIcon(item: { name: string; category: string; icon?: string }) {
  const override = item.icon && (Object.hasOwn(icons, item.icon) ? item.icon as IconKey
    : Object.hasOwn(legacy, item.icon) ? legacy[item.icon] : undefined)
  const text = ' ' + normalize(item.name) + ' '
  const category = normalize(item.category)
  const fallback = Object.hasOwn(categories, category) ? categories[category] : 'grocery'
  const key = override || phrases.find(phrase => text.includes(phrase.match))?.key || fallback
  const [label, Icon, tone] = icons[key]
  return { label, Icon, tone }
}
