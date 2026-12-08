import { products } from './catalogue'

export const areas = [
  { pin:'500034', area:'Banjara Hills', city:'Hyderabad', eta:30, lat:17.415, lon:78.435 },
  { pin:'500081', area:'Madhapur', city:'Hyderabad', eta:35, lat:17.449, lon:78.391 },
  { pin:'560034', area:'Koramangala', city:'Bengaluru', eta:40, lat:12.935, lon:77.623 },
  { pin:'560038', area:'Indiranagar', city:'Bengaluru', eta:35, lat:12.978, lon:77.640 },
  { pin:'600020', area:'Adyar', city:'Chennai', eta:45, lat:13.001, lon:80.256 },
  { pin:'600017', area:'T. Nagar', city:'Chennai', eta:40, lat:13.041, lon:80.234 },
  { pin:'400050', area:'Bandra West', city:'Mumbai', eta:50, lat:19.059, lon:72.829 },
  { pin:'400076', area:'Powai', city:'Mumbai', eta:45, lat:19.117, lon:72.904 },
  { pin:'110024', area:'Lajpat Nagar', city:'Delhi', eta:35, lat:28.567, lon:77.243 },
  { pin:'110057', area:'Vasant Vihar', city:'Delhi', eta:40, lat:28.559, lon:77.160 },
]
export const areaFor = (pin:string) => areas.find(a=>a.pin===pin)
export const areaLabel = (a:typeof areas[number]) => `${a.area}, ${a.city}, ${a.pin}`
export function closestArea(lat:number, lon:number) {
  const distance = (a:typeof areas[number]) => Math.hypot((lat-a.lat)*111,(lon-a.lon)*111*Math.cos(lat*Math.PI/180))
  const nearest = [...areas].sort((a,b)=>distance(a)-distance(b))[0]
  return distance(nearest)<=12 ? nearest : undefined
}

export const addressLabels = ['Home','Work','Other'] as const
export type Address = { id:string; label:typeof addressLabels[number]; line:string; pin:string }
export type Location = { pin:string; addressId?:string }
export const defaultLocation = (user:number):Location => ({pin:areas[0].pin,addressId:user<3?`home-${user}`:undefined})
export const defaultAddresses:Record<number,Address[]> = {
  0:[{id:'home-0',label:'Home',line:'Flat 204, 8 Lotus Lane',pin:'500034'},{id:'work-0',label:'Work',line:'Suite 302, 12 Tech Park Road',pin:'500081'},{id:'other-0',label:'Other',line:'Flat 12, 5 Cedar Lane',pin:'560034'}],
  1:[{id:'home-1',label:'Home',line:'Flat 5B, 16 Jasmine Court',pin:'500034'}],
  2:[{id:'home-2',label:'Home',line:'Flat 9, 24 Lakeview Road',pin:'500034'}],
}
export const addressText = (address:Address) => `${address.line}, ${areaFor(address.pin) ? areaLabel(areaFor(address.pin)!) : address.pin}`
export const uniqueId = () => globalThis.crypto?.randomUUID?.() ?? `${Math.random().toString(36).slice(2)}-${Date.now()}`

export const payments=['UPI','Card','Cash on Delivery'] as const
export type Payment=typeof payments[number]
export const tracking=['Placed','Packed','Out for delivery','Delivered'] as const
export type OrderStatus=typeof tracking[number] | 'Cancelled'
export type OrderItem={id:number; name:string; quantity:number; price:number}
export type Slot={ label:string; when:string }
export type Order={
  id:string; shopper:number; placed:string; status:OrderStatus; address:Address; slot:Slot; payment:Payment;
  items:OrderItem[]; delivery:number; mock?:boolean;
}
export const deliveryFee = (subtotal:number) => subtotal>499||subtotal===0?0:40
export const itemTotal = (items:OrderItem[]) => items.reduce((sum,i)=>sum+i.quantity*i.price,0)
export const snapshot = (id:number,quantity:number):OrderItem => {
  const { name,price }=products[id-1]
  return {id,name,quantity,price}
}
const dateFormat=new Intl.DateTimeFormat('en-IN',{dateStyle:'medium'})
const timeFormat=new Intl.DateTimeFormat('en-IN',{hour:'numeric',minute:'2-digit'})
export const orderDate=(date:string)=>dateFormat.format(new Date(date))
export function deliverySlots(eta:number, now=new Date()) {
  const tomorrow=new Date(now)
  tomorrow.setDate(now.getDate()+1)
  return [
    {id:'express',label:`Express · in ${eta} mins`,when:new Date(now.getTime()+eta*60000).toISOString()},
    ...[9,18].map(hour=>{
      const start=new Date(tomorrow), end=new Date(tomorrow)
      start.setHours(hour,0,0,0);end.setHours(hour+2,0,0,0)
      return {id:String(hour),label:`Tomorrow · ${timeFormat.format(start)}–${timeFormat.format(end)}`,when:start.toISOString()}
    }),
  ]
}
export const slotText=(slot:Slot)=>`${orderDate(slot.when)} · ${slot.label.startsWith('Tomorrow · ') ? slot.label.slice(11) : timeFormat.format(new Date(slot.when))}`

export function seedOrders():Order[] {
  const seeds: [OrderStatus,number,number[]][]=[
    ['Placed',0,[4,19,18]],['Packed',0,[25,26,28]],['Out for delivery',0,[3,5,17]],
    ['Delivered',2,[2,1,48]],['Delivered',5,[21,19,34]],['Cancelled',8,[8,33]],
  ]
  return [0,1,2].flatMap(shopper=>seeds.map(([status,days,ids],index)=>{
    const now=Date.now(), placed=now-days*86400000-(index+1)*180000
    const items=(index===3&&shopper>0?[shopper===1?25:21,...ids.slice(1)]:ids).map((id,i)=>snapshot(id,i===0?2:1))
    return {id:`FC-DEMO-${shopper+1}0${seeds.length-index}`,shopper,placed:new Date(placed).toISOString(),status,
      address:defaultAddresses[shopper][0],slot:{label:'Express',when:new Date(placed+1800000).toISOString()},payment:payments[index%3],
      items,delivery:deliveryFee(itemTotal(items)),mock:true}
  }))
}
