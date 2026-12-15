export type Branch = {
  id: string
  name: string
  address: string
}

export type MenuItem = {
  id: string
  name: string
  category: string
  description: string
  price: number
  image: string
  available: boolean
  isNew: boolean
  vegetarian: boolean
  addOns: { name: string; price: number }[]
}

export type OrderStatus =
  | 'Pending'
  | 'Accepted'
  | 'Preparing'
  | 'Ready'
  | 'Served'
  | 'Completed'
  | 'Cancelled'

export type OrderLine = {
  itemId: string
  name: string
  quantity: number
  unitPrice: number
  addOns: { name: string; price: number }[]
  instructions: string
}

export type Order = {
  id: string
  invoiceId: string
  branchId: string
  table: number
  items: OrderLine[]
  subtotal: number
  tax: number
  discount: number
  total: number
  paymentMethod: 'Online (simulated)' | 'Cash / Counter'
  paymentStatus: 'Paid (simulated)' | 'Pay at counter'
  status: OrderStatus
  createdAt: string
}

export type DemoState = {
  menu: MenuItem[]
  orders: Order[]
  categories: string[]
}

export const branches: Branch[] = [
  { id: 'main', name: 'Main Branch', address: '14, Heritage Lane, Ahmedabad' },
  { id: 'city', name: 'City Branch', address: '22, Riverfront Road, Ahmedabad' },
  { id: 'highway', name: 'Highway Branch', address: 'NH 48, Nadiad, Gujarat' },
]

export const categories = [
  'Starters',
  'Punjabi',
  'Gujarati',
  'Chinese',
  'South Indian',
  'Beverages',
  'Desserts',
]

const photos = {
  paneer:
    'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=800&q=85',
  tikka:
    'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=800&q=85',
  samosa:
    'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=800&q=85',
  thali:
    'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=800&q=85',
  curry:
    'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=800&q=85',
  noodles:
    'https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=800&q=85',
  dosa:
    'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=800&q=85',
  drink:
    'https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=800&q=85',
  dessert:
    'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=800&q=85',
}

export const initialMenu: MenuItem[] = [
  {
    id: 'paneer-tikka',
    name: 'Tandoori Paneer Tikka',
    category: 'Starters',
    description: 'Smoky malai paneer, charred peppers and mint chutney.',
    price: 289,
    image: photos.tikka,
    available: true,
    isNew: true,
    vegetarian: true,
    addOns: [{ name: 'Extra mint chutney', price: 25 }, { name: 'Roomali roti', price: 35 }],
  },
  {
    id: 'dahi-kebab',
    name: 'Dahi ke Kebab',
    category: 'Starters',
    description: 'Crisp golden kebabs with a soft hung-curd centre.',
    price: 249,
    image: photos.paneer,
    available: true,
    isNew: false,
    vegetarian: true,
    addOns: [{ name: 'Mint chutney', price: 20 }],
  },
  {
    id: 'veg-samosa',
    name: 'Punjabi Samosa',
    category: 'Starters',
    description: 'Two flaky pastries filled with spiced potato and peas.',
    price: 119,
    image: photos.samosa,
    available: true,
    isNew: false,
    vegetarian: true,
    addOns: [{ name: 'Chole topping', price: 45 }],
  },
  {
    id: 'butter-paneer',
    name: 'Paneer Makhani',
    category: 'Punjabi',
    description: 'Paneer in a slow-cooked tomato, butter and cream gravy.',
    price: 329,
    image: photos.paneer,
    available: true,
    isNew: true,
    vegetarian: true,
    addOns: [{ name: 'Extra paneer', price: 85 }, { name: 'Garlic naan', price: 65 }],
  },
  {
    id: 'dal-makhani',
    name: 'Dal Makhani',
    category: 'Punjabi',
    description: 'Black lentils simmered overnight with a touch of cream.',
    price: 279,
    image: photos.curry,
    available: true,
    isNew: false,
    vegetarian: true,
    addOns: [{ name: 'Jeera rice', price: 99 }, { name: 'Butter naan', price: 55 }],
  },
  {
    id: 'amritsari-kulcha',
    name: 'Amritsari Kulcha',
    category: 'Punjabi',
    description: 'Crisp tandoor-baked kulcha served with chole and pickle.',
    price: 219,
    image: photos.thali,
    available: true,
    isNew: false,
    vegetarian: true,
    addOns: [{ name: 'Extra chole', price: 59 }],
  },
  {
    id: 'gujarati-thali',
    name: 'Royal Gujarati Thali',
    category: 'Gujarati',
    description: 'Seasonal shaak, dal, kadhi, rotli, rice and two sweets.',
    price: 399,
    image: photos.thali,
    available: true,
    isNew: true,
    vegetarian: true,
    addOns: [{ name: 'Extra rotli', price: 25 }, { name: 'Chaas', price: 49 }],
  },
  {
    id: 'khaman',
    name: 'Khaman Dhokla',
    category: 'Gujarati',
    description: 'Soft, airy steamed gram flour cake with a mustard tadka.',
    price: 139,
    image: photos.samosa,
    available: true,
    isNew: false,
    vegetarian: true,
    addOns: [{ name: 'Green chutney', price: 20 }],
  },
  {
    id: 'hakka-noodles',
    name: 'Veg Hakka Noodles',
    category: 'Chinese',
    description: 'Wok-tossed noodles, crunchy vegetables and house sauces.',
    price: 229,
    image: photos.noodles,
    available: true,
    isNew: false,
    vegetarian: true,
    addOns: [{ name: 'Chilli paneer', price: 89 }, { name: 'Extra schezwan', price: 25 }],
  },
  {
    id: 'manchurian',
    name: 'Paneer Chilli',
    category: 'Chinese',
    description: 'Crisp paneer tossed with peppers in a lively chilli glaze.',
    price: 269,
    image: photos.paneer,
    available: true,
    isNew: false,
    vegetarian: true,
    addOns: [{ name: 'Fried rice', price: 99 }],
  },
  {
    id: 'masala-dosa',
    name: 'Mysore Masala Dosa',
    category: 'South Indian',
    description: 'Golden dosa with spiced potato, coconut chutney and sambar.',
    price: 199,
    image: photos.dosa,
    available: true,
    isNew: true,
    vegetarian: true,
    addOns: [{ name: 'Extra sambar', price: 35 }, { name: 'Cheese', price: 49 }],
  },
  {
    id: 'idli-vada',
    name: 'Idli Vada Combo',
    category: 'South Indian',
    description: 'Fluffy idlis and crisp medu vada with fresh sambar.',
    price: 169,
    image: photos.dosa,
    available: false,
    isNew: false,
    vegetarian: true,
    addOns: [{ name: 'Extra chutney', price: 20 }],
  },
  {
    id: 'mango-lassi',
    name: 'Mango Lassi',
    category: 'Beverages',
    description: 'Thick, chilled yoghurt blended with Alphonso mango.',
    price: 129,
    image: photos.drink,
    available: true,
    isNew: false,
    vegetarian: true,
    addOns: [{ name: 'Saffron & pistachio', price: 25 }],
  },
  {
    id: 'masala-chaas',
    name: 'Masala Chaas',
    category: 'Beverages',
    description: 'Cooling buttermilk with roasted cumin and fresh coriander.',
    price: 69,
    image: photos.drink,
    available: true,
    isNew: false,
    vegetarian: true,
    addOns: [{ name: 'Mint', price: 10 }],
  },
  {
    id: 'gulab-jamun',
    name: 'Gulab Jamun',
    category: 'Desserts',
    description: 'Warm khoya dumplings in rose and cardamom syrup.',
    price: 119,
    image: photos.dessert,
    available: true,
    isNew: false,
    vegetarian: true,
    addOns: [{ name: 'Vanilla ice cream', price: 49 }],
  },
  {
    id: 'rabdi',
    name: 'Saffron Rabdi',
    category: 'Desserts',
    description: 'Slow-reduced milk, saffron, pistachio and silver leaf.',
    price: 159,
    image: photos.dessert,
    available: true,
    isNew: false,
    vegetarian: true,
    addOns: [{ name: 'Extra pistachio', price: 25 }],
  },
]

function sampleOrder(
  id: string,
  table: number,
  status: OrderStatus,
  items: OrderLine[],
  minutesAgo: number,
): Order {
  const subtotal = items.reduce(
    (sum, line) => sum + line.quantity * (line.unitPrice + line.addOns.reduce((a, x) => a + x.price, 0)),
    0,
  )
  const discount = subtotal >= 1000 ? 50 : 0
  const tax = Math.round(subtotal * 0.05)
  return {
    id,
    invoiceId: `INV-${id.slice(-4)}`,
    branchId: 'main',
    table,
    items,
    subtotal,
    tax,
    discount,
    total: subtotal + tax - discount,
    paymentMethod: table % 2 ? 'Cash / Counter' : 'Online (simulated)',
    paymentStatus: table % 2 ? 'Pay at counter' : 'Paid (simulated)',
    status,
    createdAt: new Date(Date.now() - minutesAgo * 60_000).toISOString(),
  }
}

export const initialOrders: Order[] = [
  sampleOrder('DF-2048', 4, 'Preparing', [
    { itemId: 'butter-paneer', name: 'Paneer Makhani', quantity: 2, unitPrice: 329, addOns: [{ name: 'Garlic naan', price: 65 }], instructions: 'Medium spice' },
    { itemId: 'mango-lassi', name: 'Mango Lassi', quantity: 2, unitPrice: 129, addOns: [], instructions: '' },
  ], 18),
  sampleOrder('DF-2047', 8, 'Ready', [
    { itemId: 'gujarati-thali', name: 'Royal Gujarati Thali', quantity: 2, unitPrice: 399, addOns: [], instructions: '' },
  ], 26),
  sampleOrder('DF-2046', 2, 'Pending', [
    { itemId: 'masala-dosa', name: 'Mysore Masala Dosa', quantity: 1, unitPrice: 199, addOns: [{ name: 'Extra sambar', price: 35 }], instructions: 'No onion' },
    { itemId: 'masala-chaas', name: 'Masala Chaas', quantity: 2, unitPrice: 69, addOns: [], instructions: '' },
  ], 4),
  sampleOrder('DF-2045', 11, 'Completed', [
    { itemId: 'dahi-kebab', name: 'Dahi ke Kebab', quantity: 1, unitPrice: 249, addOns: [], instructions: '' },
    { itemId: 'dal-makhani', name: 'Dal Makhani', quantity: 1, unitPrice: 279, addOns: [], instructions: '' },
  ], 74),
]

export const initialDemoState: DemoState = { menu: initialMenu, orders: initialOrders, categories: [] }
