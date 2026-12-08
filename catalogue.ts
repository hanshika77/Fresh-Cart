export const departments = [
  { name: 'Produce', icon: 'leaf', tint: '#dcfce7', ink: '#166534' },
  { name: 'Dairy & Eggs', icon: 'milk', tint: '#e0f2fe', ink: '#075985' },
  { name: 'Bakery', icon: 'bread', tint: '#ffedd5', ink: '#9a3412' },
  { name: 'Pantry', icon: 'jar', tint: '#fef3c7', ink: '#854d0e' },
  { name: 'Snacks', icon: 'cookie', tint: '#fce7f3', ink: '#9d174d' },
  { name: 'Beverages', icon: 'cup', tint: '#ede9fe', ink: '#5b21b6' },
  { name: 'Frozen', icon: 'snow', tint: '#cffafe', ink: '#155e75' },
] as const

const aisles: Record<number, string> = {
  3:'Energy granola bars', 19:'Oils and vinegars', 21:'Packaged cheese', 24:'Fresh fruits', 26:'Coffee', 36:'Butter', 37:'Ice cream', 43:'Buns and rolls', 45:'Candy and chocolate', 59:'Canned meals and beans', 61:'Cookies and cakes', 63:'Grains, rice and dried goods', 83:'Fresh vegetables', 84:'Milk', 86:'Eggs', 93:'Breakfast bakery', 94:'Tea', 98:'Juice and nectars', 104:'Spices and seasonings', 107:'Chips and pretzels', 108:'Other creams and cheeses', 112:'Bread', 115:'Water and sparkling water', 116:'Frozen produce', 117:'Nuts, seeds and dried fruit', 120:'Yogurt', 125:'Trail mix and snack mix', 128:'Tortillas and flat bread', 129:'Frozen appetizers and sides', 130:'Hot cereal and pancake mixes', 131:'Dry pasta',
}

const rows: [string, string, number, number, number, number, number][] = [
  ['Organic Bananas','1 bunch · 6 pcs',69,0,24,18,99],
  ['Fresh Toned Milk','1 litre',62,1,84,22,97],
  ['Hass Avocados','2 pcs',189,0,24,3,88],
  ['Whole Wheat Bread','400 g',55,2,112,17,94],
  ['Fresh Strawberries','250 g',149,0,24,12,95],
  ['Shimla Apples','500 g',119,0,24,20,85],
  ['Nagpur Oranges','500 g',89,0,24,17,82],
  ['Alphonso Mangoes','500 g',249,0,24,0,93],
  ['Green Seedless Grapes','500 g',99,0,24,11,79],
  ['Cherry Tomatoes','200 g',85,0,83,16,86],
  ['Baby Spinach','200 g',48,0,83,14,78],
  ['Fresh Carrots','500 g',49,0,83,17,75],
  ['Fresh Broccoli','1 head',95,0,83,9,76],
  ['Red Onions','1 kg',54,0,83,21,83],
  ['English Cucumbers','500 g',45,0,83,9,74],
  ['Fresh Malai Paneer','200 g',105,1,108,16,91],
  ['Plain Greek Yogurt','200 g',99,1,120,13,89],
  ['Farm Fresh Eggs','6 pcs',96,1,86,19,96],
  ['Salted Butter','100 g',59,1,36,15,81],
  ['Mature Cheddar','200 g',195,1,21,0,67],
  ['Country Sourdough','450 g',165,2,112,7,84],
  ['Butter Croissants','2 pcs',129,2,93,9,90],
  ['Soft Dinner Rolls','4 pcs',59,2,43,16,69],
  ['Whole Wheat Chapati','6 pcs',75,2,128,11,72],
  ['Aged Basmati Rice','1 kg',179,3,63,23,92],
  ['Masoor Dal','500 g',89,3,63,15,79],
  ['Kabuli Chana','500 g',99,3,63,18,76],
  ['Garam Masala','100 g',85,3,104,13,77],
  ['Extra Virgin Olive Oil','500 ml',549,3,19,6,74],
  ['Durum Wheat Penne','500 g',149,3,131,12,70],
  ['Sea Salt Potato Chips','100 g',50,4,107,17,87],
  ['Roasted Cashews','200 g',225,4,117,3,86],
  ['70% Dark Chocolate','80 g',125,4,45,9,84],
  ['Butter Cookies','150 g',89,4,61,16,75],
  ['Bombay Namkeen','200 g',69,4,125,22,81],
  ['Honey Oat Granola Bars','4 pcs',139,4,3,0,72],
  ['Cold-Pressed Orange Juice','250 ml',95,5,98,13,85],
  ['Assam Masala Chai','250 g',159,5,94,18,82],
  ['Cold Brew Coffee','250 ml',139,5,26,9,80],
  ['Tender Coconut Water','300 ml',65,5,98,15,88],
  ['Lime Sparkling Water','330 ml',60,5,115,16,68],
  ['Rose Milk','200 ml',55,5,84,10,71],
  ['Frozen Green Peas','500 g',99,6,116,17,76],
  ['Vanilla Bean Ice Cream','500 ml',179,6,37,12,83],
  ['Punjabi Mini Samosas','8 pcs',145,6,129,11,86],
  ['Fresh Blueberries','125 g',209,0,24,0,81],
  ['Button Mushrooms','200 g',65,0,83,12,79],
  ['Rolled Oats','500 g',155,3,130,18,80],
]

export const products = rows.map(([name, size, price, department, aisleId, stock, popularity], i) =>
  ({ id: i + 1, name, size, price, department, aisleId, aisle: aisles[aisleId], stock, popularity, photo: `freshcart/${i + 1}.webp` }))
export type Product = typeof products[number]

export const profiles = [
  { name: 'Aarav Sharma', initials: 'AS', departments: [0,1,2], bought: [2, 25, 8], picks: [1,2,3,4,8,17,18,48] },
  { name: 'Diya Patel', initials: 'DP', departments: [0,3,5], bought: [25,38,10], picks: [16,26,28,40,10,38,5,47] },
  { name: 'Kabir Mehta', initials: 'KM', departments: [2,4,6], bought: [21,31,44], picks: [22,31,44,35,45,21,33,37] },
]

export const rules = [
  { items:[2,4], lift:2.8, confidence:72 }, { items:[2,1], lift:2.4, confidence:66 },
  { items:[2,48], lift:2.2, confidence:57 }, { items:[2,17], lift:1.7, confidence:46 },
  { items:[25,26], lift:3.2, confidence:74 }, { items:[25,28], lift:2.7, confidence:62 },
  { items:[25,16], lift:2.5, confidence:54 }, { items:[4,18], lift:2.5, confidence:68 },
  { items:[21,19], lift:2.3, confidence:63 }, { items:[31,41], lift:1.9, confidence:54 },
  { items:[44,33], lift:2.6, confidence:64 }, { items:[38,34], lift:2.4, confidence:63 },
  { items:[10,15], lift:2.8, confidence:71 }, { items:[3,4], lift:2.1, confidence:59 },
  { items:[16,28], lift:2.5, confidence:66 }, { items:[1,17], lift:2.2, confidence:63 },
  { items:[5,17], lift:2.0, confidence:60 }, { items:[37,22], lift:2.1, confidence:58 },
  { items:[45,38], lift:2.2, confidence:61 }, { items:[32,35], lift:1.8, confidence:49 },
]

export const rupees = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })
