import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { departments, products, profiles, rules, rupees, type Product } from './catalogue'
import { Checkout, LocationForm, OrderConfirmation, OrderDetail, OrdersList } from './ShoppingFlows'
import { areaFor, areaLabel, areas, defaultAddresses, defaultLocation, deliveryFee, deliverySlots, seedOrders, snapshot, uniqueId, type Address, type Location, type Order, type Payment } from './fulfilment'

const paths: Record<string,string> = {
  pin:'M20 10c0 6-8 11-8 11s-8-5-8-11a8 8 0 1 1 16 0Z M12 10m-2.5 0a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0',
  bag:'M5 8h14l1.5 13h-17L5 8Z M9 9V6a3 3 0 0 1 6 0v3', cart:'M2 3h2l3 12h12l3-9H5 M9 20h.01 M18 20h.01', grid:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z', chart:'M3 3v18h18 M8 16v-4 M13 16V8 M18 16V5', sliders:'M4 7h9m4 0h3M4 17h3m4 0h9 M13 4v6 M7 14v6', moon:'M20.9 13.3A9 9 0 0 1 10.7 3a9 9 0 1 0 10.2 10.3Z', sun:'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm0-5v2m0 14v2M3 12h2m14 0h2M5.6 5.6 7 7m10 10 1.4 1.4m0-12.8L17 7M7 17l-1.4 1.4', down:'m6 9 6 6 6-6', right:'m9 6 6 6-6 6', left:'m15 6-6 6 6 6', arrow:'M4 12h15m-6-6 6 6-6 6', sparkle:'M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2L12 2Z', trend:'m3 17 6-6 4 4 7-8m-5 0h5v5', history:'M3 11a9 9 0 1 1 2 7M3 5v6h6m3-4v5l3 2', search:'M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13ZM16 16l4 4', leaf:'M4 20c4-7 8-9 12-12M6 16C2 7 11 3 21 3c0 11-6 17-15 13Z', milk:'M8 3h8v4l3 5v9H5v-9l3-5V3Zm0 4h8M5 12h14', bread:'M5 12a4 4 0 0 1 2-7c2-2 8-2 10 0a4 4 0 0 1 2 7v7a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-7Z', jar:'M7 3h10v4H7zM8 7l-2 4v8a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-8l-2-4M6 12h12m-12 5h12', cookie:'M21 13A9 9 0 1 1 11 3c0 3 1 5 4 5 0 3 3 5 6 5ZM8 9h.01M7 14h.01M12 12h.01M12 17h.01M16 16h.01', cup:'M5 8h12v9a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V8Zm12 1h2a2.5 2.5 0 0 1 0 5h-2M9 3v2m4-2v2', snow:'M12 2v20M3.4 7l17.2 10M3.4 17 20.6 7M9 4l3 3 3-3m-6 16 3-3 3 3', info:'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Zm0-11v5m0-8h.01', plus:'M12 5v14M5 12h14', minus:'M5 12h14', close:'m6 6 12 12M18 6 6 18', check:'m5 12 4 4L19 6', truck:'M1 5h14v12H1zM15 9h4l3 4v4h-7M5 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm13 0a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z', bell:'M5 16h14l-2-3V8a5 5 0 0 0-10 0v5l-2 3Zm5 3a2 2 0 0 0 4 0', refresh:'M20 8a8 8 0 0 0-14-3L3 8m0-5v5h5m-4 8a8 8 0 0 0 14 3l3-3m0 5v-5h-5',
}
function Icon({name, size=20}: {name:string; size?:number}) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="shrink-0"><path d={paths[name] ?? paths.bag}/></svg>
}

const money = (n:number) => rupees.format(n)
const image = (p:Product) => `${import.meta.env.BASE_URL}${p.photo}`
const button = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition disabled:cursor-not-allowed'
const green = `${button} bg-linear-to-br from-[#187b44] to-[#116438] text-white hover:brightness-110`
const outline = `${button} border border-[var(--line)] bg-[var(--card)] text-[var(--ink)] hover:bg-[var(--soft)]`
const iconButton = 'inline-flex size-11 shrink-0 items-center justify-center rounded-xl border border-[var(--line)] bg-[var(--card)] hover:bg-[var(--soft)]'
const panel = 'rounded-[22px] border border-[var(--line)] bg-[var(--card)] shadow-[0_3px_12px_#172f2106]'
const record = <T,>(key:string, fallback:T): T => {
  try { const raw = localStorage.getItem(`freshcart-${key}`); return raw ? JSON.parse(raw) as T : fallback } catch { return fallback }
}
const shortNames:Record<number,string> = {2:'Milk',25:'Basmati Rice',21:'Sourdough'}
const pct = (n:number) => `${Math.round(n*100)}%`
type Mode = 'shop' | 'evaluation' | 'model' | 'orders' | 'detail' | 'checkout' | 'confirmation'

function Dialog({open,onClose,title,drawer=false,children}:{open:boolean;onClose:()=>void;title:string;drawer?:boolean;children:ReactNode}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current
    if (open && dialog && !dialog.open) dialog.showModal()
    if (!open && dialog?.open) dialog.close()
  }, [open])
  return <dialog ref={ref} aria-label={title} onCancel={event=>{event.preventDefault();onClose()}} onClick={event=>{if(event.target===event.currentTarget) onClose()}}
    className={`max-w-none border-0 bg-[var(--card)] text-[var(--ink)] shadow-2xl backdrop:bg-[#10251e]/55 ${drawer ? 'fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-[min(100%,460px)]' : 'm-auto max-h-[90dvh] w-[min(92%,540px)] rounded-[26px]'}`}>
    <div className={`flex flex-col ${drawer ? 'h-full' : ''}`}>
      <div className="flex shrink-0 items-center justify-between gap-4 border-b border-[var(--line)] px-5 py-4 sm:px-6"><h2 className="font-display text-2xl font-bold">{title}</h2><button className={iconButton} onClick={onClose} aria-label={`Close ${title}`}><Icon name="close"/></button></div>
      {open && children}
    </div>
  </dialog>
}

function Photo({p,dim=false,small=false}:{p:Product;dim?:boolean;small?:boolean}) {
  const [failed,setFailed]=useState(false)
  const dep = departments[p.department]
  return <div className={`relative grid shrink-0 place-items-center overflow-hidden ${small?'size-14 rounded-xl':'aspect-[1.68] w-full rounded-[13px]'} ${dim?'grayscale contrast-75':''}`} style={{background:dep.tint,color:dep.ink}}>
    {failed ? <span role="img" aria-label={`Photo unavailable for ${p.name}`}><Icon name={dep.icon} size={small?24:42}/></span> : <img src={image(p)} alt="" className="h-full w-full object-cover" onError={()=>setFailed(true)} />}
  </div>
}

function Card({p,stock,reason,add,notify,notified,similar}:{p:Product;stock:number;reason:string;add:()=>void;notify:()=>void;notified:boolean;similar:()=>void}) {
  const [why,setWhy]=useState<'auto'|'open'|'closed'>('auto')
  const reasonId=useId()
  const dep=departments[p.department]
  return <article className={`${panel} min-w-0 p-2.5 sm:p-3 ${stock===0?'bg-[var(--soft)]':''}`}>
    <div className="relative">
      <Photo p={p} dim={stock===0}/>
      {stock<=3 && <span className={`absolute top-2 left-2 rounded-full px-2.5 py-1 text-xs font-bold ${stock===0?'bg-[#fee2e2] text-[#991b1b]':'bg-[#ffedd5] text-[#9a3412]'}`}>{stock===0 ? 'Out of Stock' : `Only ${stock} left`}</span>}
    </div>
    <div className="px-0.5 pt-3 pb-0.5 sm:px-1">
      <span className="inline-flex rounded-full px-2 py-0.5 text-xs leading-5 font-bold" style={{background:dep.tint,color:dep.ink}}>{dep.name}</span>
      <h3 className="mt-2 font-display text-[17px] leading-tight font-bold sm:text-[19px]">{p.name}</h3>
      <p className="mt-1 text-sm text-[var(--muted)]">{p.size}</p>
      <div className="my-2 flex min-h-11 flex-wrap items-center justify-between gap-x-1">
        <span className="font-display text-[22px] font-bold tracking-tight">{money(p.price)}</span>
        <div className="group relative" onMouseLeave={()=>{if(why!=='open')setWhy('auto')}}>
          <button className="flex min-h-11 items-center gap-1 rounded text-sm font-semibold text-[var(--muted)]" aria-describedby={reasonId} onBlur={()=>setWhy('auto')} onClick={()=>setWhy(why==='open'?'closed':'open')} onKeyDown={e=>{if(e.key==='Escape')setWhy('closed')}}><Icon name="info" size={15}/> Why this?</button>
          <span id={reasonId} role="tooltip" className={`${why==='open'?'block':why==='closed'?'hidden':'hidden group-hover:block group-focus-within:block'} absolute right-0 bottom-full z-10 w-36 rounded-lg bg-[#172d23] p-2.5 text-sm text-white shadow-lg sm:w-44`}>{reason}</span>
        </div>
      </div>
      <button disabled={stock===0} onClick={add} className={`${button} w-full px-2 ${stock===0?'border border-[var(--line)] text-[var(--muted)]':'bg-[var(--add)] text-[var(--green)] hover:brightness-95'}`}><Icon name="plus" size={17}/> Add to Cart</button>
      {stock===0 && <div className="mt-2 grid gap-2 xl:grid-cols-2"><button className={`${outline} px-1.5`} aria-pressed={notified} onClick={notify}><Icon name={notified?'check':'bell'} size={15}/>{notified?'Watching':'Notify Me'}</button><button className={`${outline} px-1.5`} onClick={similar}>View Similar</button></div>}
    </div>
  </article>
}

function Row({title,caption,icon,tint,items,render}:{title:string;caption:string;icon:string;tint:string;items:Product[];render:(p:Product)=>ReactNode}) {
  const [page,setPage]=useState(0)
  const activePage=Math.min(page,Math.max(0,Math.ceil(items.length/4)-1))
  const start=activePage*4
  return <section className="mt-8 sm:mt-9">
    <div className="mb-4 flex items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-3"><span className="grid size-11 shrink-0 place-items-center rounded-[13px]" style={{background:tint,color:'#19533a'}}><Icon name={icon}/></span><div><h2 className="font-display text-[23px] leading-tight font-bold sm:text-[27px]">{title}</h2><p className="mt-0.5 text-sm text-[var(--muted)]">{caption}</p></div></div>
      {items.length>4 && <div className="flex gap-2"><button className={`${iconButton} disabled:text-[var(--muted)] disabled:opacity-60`} aria-label={`Previous ${title} products`} disabled={start===0} onClick={()=>setPage(activePage-1)}><Icon name="left" size={17}/></button><button className={`${iconButton} disabled:opacity-60`} aria-label={`Next ${title} products`} disabled={start+4>=items.length} onClick={()=>setPage(activePage+1)}><Icon name="right" size={17}/></button></div>}
    </div>
    {items.length ? <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">{items.slice(start,start+4).map(render)}</div> : <div className={`${panel} p-6 text-sm text-[var(--muted)]`}>No in-stock matches for this department yet. Try another department.</div>}
  </section>
}

function DepartmentButton({id,selected,onClick}:{id:number;selected:boolean;onClick:()=>void}) {
  const dep=departments[id]
  return <button aria-pressed={selected} onClick={onClick} className={`${button} gap-2.5 rounded-full border px-3.5 whitespace-nowrap ${selected?'border-[var(--green)] bg-[var(--add)] text-[var(--green)]':'border-[var(--line)] bg-[var(--card)]'}`}><span className="grid size-7 place-items-center rounded-full" style={{background:dep.tint,color:dep.ink}}><Icon name={dep.icon} size={16}/></span>{dep.name}{selected&&<Icon name="check" size={15}/>}</button>
}

function Evaluation({rank,available,trained}:{rank:(i:number,weight:number)=>Product[];available:Product[];trained:number}) {
  const holdout=[[1,3,4,17,18,21,48],[10,16,26,28,37,38,40],[22,31,33,35,41,44,45]]
  const compare=(weight:number|null)=>{
    const unique=new Set<number>(), counts=departments.map(()=>0)
    const metrics=holdout.map((target,i)=>{
      const list=(weight===null?[...available].sort((a,b)=>b.popularity-a.popularity):rank(i,weight)).slice(0,10)
      let hits=0, dcg=0
      const relevant=target.filter(id=>available.some(p=>p.id===id))
      list.forEach((p,pos)=>{unique.add(p.id);counts[p.department]++;if(relevant.includes(p.id)){hits++;dcg+=1/Math.log2(pos+2)}})
      const ideal=relevant.reduce((sum,_,pos)=>sum+1/Math.log2(pos+2),0)
      return [hits/10,relevant.length?hits/relevant.length:0,ideal?dcg/ideal:0]
    })
    return { values:[0,1,2].map((_,i)=>metrics.reduce((sum,m)=>sum+m[i],0)/metrics.length), coverage:available.length?unique.size/available.length:0, counts }
  }
  const hybrid=compare(trained), baseline=compare(null), latency=Math.round(105+trained*1.25)
  return <>
    <PageHeading icon="chart" title="Evaluation dashboard" description="Compare the hybrid recommender with a popularity-only baseline on mock held-out baskets."/>
    <div className="mb-5 flex flex-wrap items-center gap-3"><span className={`${latency>200?'bg-red-100 text-red-800':'bg-green-100 text-green-800'} rounded-full px-3 py-1.5 text-sm font-bold`}>Simulated p95 latency · {latency} ms</span><span className="text-sm text-[var(--muted)]">Target ≤ 200 ms · Top 10 per shopper</span></div>
    <div className="grid gap-4 md:grid-cols-3">
      {['Precision@10','Recall@10','NDCG@10'].map((m,i)=><section className={`${panel} p-5`} key={m}><h2 className="font-display text-xl font-bold">{m}</h2>{[hybrid,baseline].map((v,j)=><div className="mt-4" key={j}><div className="mb-1.5 flex justify-between gap-2 text-sm"><span>{j?'Popularity baseline':'Hybrid'}</span><strong>{pct(v.values[i])}</strong></div><div className="h-3 rounded-full bg-[var(--soft)]"><div className={`h-3 rounded-full ${j?'bg-[#38bdf8]':'bg-[#22c55e]'}`} style={{width:pct(v.values[i])}}/></div></div>)}</section>)}
    </div>
    <div className="mt-4 grid gap-4 md:grid-cols-[1fr_2fr]">
      <section className={`${panel} p-5`}><h2 className="font-display text-xl font-bold">Catalogue coverage</h2><p className="my-3 text-sm text-[var(--muted)]">Share of in-stock products surfaced at least once.</p><dl className="space-y-3">{[hybrid,baseline].map((v,j)=><div key={j} className="flex items-center justify-between gap-3"><dt className="text-sm">{j?'Popularity baseline':'Hybrid'}</dt><dd className="font-display text-3xl font-bold text-[var(--green)]">{pct(v.coverage)}</dd></div>)}</dl></section>
      <section className={`${panel} p-5`}><h2 className="font-display text-xl font-bold">Category diversity</h2><p className="mt-1 mb-4 text-sm text-[var(--muted)]">Recommendation slots by department · Hybrid (green) vs baseline (blue)</p>{departments.map((d,i)=><div key={d.name} className="mb-2 grid grid-cols-[minmax(80px,1fr)_2fr] items-center gap-3 text-sm"><span>{d.name}</span><div className="grid gap-0.5">{[hybrid,baseline].map((v,j)=><div key={j} className="flex items-center gap-2" aria-label={`${j?'Baseline':'Hybrid'}: ${v.counts[i]}`}><div className={`h-2 rounded-full ${j?'bg-[#38bdf8]':'bg-[#22c55e]'}`} style={{width:pct(v.counts[i]/30)}}/><span className="text-xs font-semibold">{v.counts[i]}</span></div>)}</div></div>)}</section>
    </div>
  </>
}

function PageHeading({icon,title,description}:{icon:string;title:string;description:string}) {
  return <div className="mt-2 mb-7"><span className="mb-3 inline-grid size-12 place-items-center rounded-2xl bg-[var(--add)] text-[var(--green)]"><Icon name={icon} size={24}/></span><h1 tabIndex={-1} className="font-display text-4xl font-bold tracking-tight sm:text-5xl">{title}</h1><p className="mt-2 text-[var(--muted)]">{description}</p></div>
}

export default function App() {
  const [mode,setMode]=useState<Mode>('shop')
  const [user,setUser]=useState(()=>record('user',0))
  const [dark,setDark]=useState(()=>record('dark',false))
  const [newDeps,setNewDeps]=useState<number[]>(()=>record('preferences',[]))
  const [baskets,setBaskets]=useState<Record<number,Record<number,number>>>(()=>record('carts',{}))
  const [overrides]=useState<Record<number,number>>(()=>record('stock',{}))
  const [pinStock,setPinStock]=useState<Record<string,number>>(()=>record('pin-stock',{}))
  const [locations,setLocations]=useState<Record<number,Location>>(()=>record('locations',{}))
  const [saved,setSaved]=useState<Record<number,Address[]>>(()=>record('addresses',defaultAddresses))
  const [orders,setOrders]=useState<Order[]>(()=>record<Order[]|null>('orders',null)??seedOrders())
  const [locationOpen,setLocationOpen]=useState(false)
  const [orderId,setOrderId]=useState('')
  const [orderFeedback,setOrderFeedback]=useState('')
  const [ordersLoading,setOrdersLoading]=useState(false)
  const [checkoutStep,setCheckoutStep]=useState(0)
  const [slot,setSlot]=useState('express')
  const [payment,setPayment]=useState<Payment>('UPI')
  const [watching,setWatching]=useState<number[]>(()=>record('watchlist',[]))
  const [trained,setTrained]=useState(()=>record('weight',65))
  const [weight,setWeight]=useState(trained)
  const [training,setTraining]=useState(false)
  const [stockId,setStockId]=useState(1)
  const [dept,setDept]=useState(-1)
  const [query,setQuery]=useState('')
  const [cartOpen,setCartOpen]=useState(false)
  const [onboard,setOnboard]=useState(false)
  const [draft,setDraft]=useState<number[]>([])
  const [similar,setSimilar]=useState<Product|null>(null)
  const [status,setStatus]=useState('')
  const [storageError,setStorageError]=useState(false)
  const [showAll,setShowAll]=useState(false)
  const [showCatalogue,setShowCatalogue]=useState(false)
  const [focusSearch,setFocusSearch]=useState(false)
  const search=useRef<HTMLInputElement>(null)
  const catalogue=useRef<HTMLElement>(null)
  const main=useRef<HTMLElement>(null)
  const items=baskets[user] ?? {}
  const location=locations[user]??defaultLocation(user)
  const area=areaFor(location.pin)??areas[0]
  const addresses=saved[user]??[]
  const address=addresses.find(a=>a.id===location.addressId&&a.pin===area.pin)
  const areaIndex=areas.indexOf(area)
  const sold:Record<number,number>={}
  for(const order of orders) if(!order.mock&&order.status!=='Cancelled'&&order.address.pin===area.pin)
    for(const item of order.items) sold[item.id]=(sold[item.id]??0)+item.quantity
  const stockKey=(p:Product)=>`${area.pin}:${p.id}`
  const localStock=(p:Product)=>areaIndex===0?p.stock:
    (p.id+areaIndex*5)%11===0?0:(p.id+areaIndex)%9===0?2:
    p.stock===0?(p.id+areaIndex)%2===0?8:0:Math.max(1,p.stock+((p.id*areaIndex)%11)-5)
  const stock=(p:Product)=>Math.max(0,(pinStock[stockKey(p)]??overrides[p.id]??localStock(p))-(sold[p.id]??0))
  const available=products.filter(p=>stock(p)>0)
  const profile=profiles[user]
  const cart=products.filter(p=>items[p.id]>0)
  const count=cart.reduce((sum,p)=>sum+items[p.id],0)
  const canBuy=(p:Product)=>items[p.id]<=stock(p)
  const subtotal=cart.reduce((sum,p)=>sum+(canBuy(p)?items[p.id]*p.price:0),0)
  const delivery=deliveryFee(subtotal)
  const checkoutItems=cart.filter(canBuy).map(p=>snapshot(p.id,items[p.id]))
  const checkoutError=!cart.length?'Your cart is empty. Add groceries before checking out.':
    cart.some(p=>!canBuy(p))?'Stock has changed for this location. Return to your cart to update unavailable quantities.':''
  const slots=deliverySlots(area.eta)
  const userOrders=orders.filter(o=>o.shopper===user).sort((a,b)=>b.placed.localeCompare(a.placed))
  const currentOrder=userOrders.find(o=>o.id===orderId)
  const recentPurchase=userOrders.find(o=>o.status==='Delivered'||(!o.mock&&o.status!=='Cancelled'))
  const anchorId=recentPurchase?.items[0]?.id
  const anchorName=anchorId?(shortNames[anchorId]??products[anchorId-1].name):''
  const matching=(p:Product)=>dept===-1||p.department===dept
  const nearest=(p:Product)=>[...available].filter(q=>q.id!==p.id&&q.department===p.department).sort((a,b)=>
    Number(b.aisleId===p.aisleId)-Number(a.aisleId===p.aisleId)||Math.abs(a.price-p.price)-Math.abs(b.price-p.price)||b.popularity-a.popularity)
  const replaceSoldOut=(list:Product[])=>{
    const result: {product:Product; substituteFor?:Product}[]=[]
    for(const p of list) {
      const product=stock(p)>0?p:nearest(p)[0]
      if(product&&!result.some(q=>q.product.id===product.id)) result.push({product,substituteFor:product.id!==p.id?p:undefined})
    }
    return result
  }
  const rank=(index:number,blend:number)=>{
    const who=profiles[index]
    const seeds=who?.departments??newDeps
    const ids=who?.picks??[]
    const scored=products.map(p=>{
      const at=ids.indexOf(p.id)
      const collab=at>=0?145-at*11:p.popularity*.75
      const content=p.popularity+(seeds.includes(p.department)?26:0)+(who?.bought.some(id=>products[id-1].aisleId===p.aisleId)?5:0)
      return { p,score:who?collab*blend/100+content*(1-blend/100):content }
    }).sort((a,b)=>b.score-a.score)
    return replaceSoldOut(scored.map(x=>x.p))
  }
  const capped=(list:Product[])=>{
    const counters=departments.map(()=>0)
    return list.filter(p=>matching(p)&&counters[p.department]++<3).slice(0,12)
  }
  const suggestions=rules.flatMap(rule=>{
    const anchor=rule.items.find(id=>cart.some(p=>p.id===id&&canBuy(p)))
    const other=rule.items.find(id=>id!==anchor)
    if(!anchor||!other||items[other]) return []
    const product=products[other-1]
    const p=stock(product)>0?product:nearest(product).find(q=>!items[q.id])
    return p?[{p,rule,substitute:p.id!==other}]:[]
  }).sort((a,b)=>b.rule.lift-a.rule.lift).filter((s,i,list)=>list.findIndex(t=>t.p.id===s.p.id)===i).slice(0,3)

  useEffect(()=>{
    try { Object.entries({user,dark,preferences:newDeps,carts:baskets,stock:overrides,'pin-stock':pinStock,locations,addresses:saved,orders,watchlist:watching,weight:trained}).forEach(([k,v])=>localStorage.setItem(`freshcart-${k}`,JSON.stringify(v))) }
    catch { setStorageError(true) }
  },[user,dark,newDeps,baskets,overrides,pinStock,locations,saved,orders,watching,trained])
  useEffect(()=>{
    if(mode!=='orders'||!ordersLoading)return
    const timer=window.setTimeout(()=>setOrdersLoading(false),250)
    return ()=>window.clearTimeout(timer)
  },[mode,user,ordersLoading])
  useEffect(()=>{
    if(mode==='orders'||mode==='detail'||mode==='confirmation')main.current?.querySelector('h1')?.focus({preventScroll:true})
  },[mode,orderId])
  useEffect(()=>{
    if(showCatalogue&&focusSearch&&mode==='shop') {
      catalogue.current?.scrollIntoView({block:'start'})
      search.current?.focus({preventScroll:true})
      setFocusSearch(false)
    }
  },[showCatalogue,focusSearch,mode])
  function browse() { setMode('shop');setShowCatalogue(true);setFocusSearch(true) }
  function go(next:Mode) {if(next==='orders')setOrdersLoading(true);setMode(next);window.scrollTo(0,0)}
  function switchUser(n:number) {
    setUser(n);setDept(-1);setQuery('');setShowAll(false)
    if(mode==='orders'||mode==='detail'||mode==='confirmation')go('orders')
    if(mode==='checkout')go('shop')
    if(n===3&&newDeps.length<3) {setDraft(newDeps);setOnboard(true)}
  }
  function chooseLocation(next:Location) {
    setLocations(previous=>({...previous,[user]:next.addressId||next.pin!==location.pin?next:location}))
    setLocationOpen(false);setCheckoutStep(0);setSlot('express')
    const nextArea=areaFor(next.pin)
    if(nextArea)setStatus(`Delivering to ${areaLabel(nextArea)}. Delivery in ${nextArea.eta} mins.`)
  }
  function saveAddress(next:Address) {
    setSaved(previous=>({...previous,[user]:addresses.some(a=>a.id===next.id)?addresses.map(a=>a.id===next.id?next:a):[...addresses,next]}))
    if(location.addressId===next.id) {
      setLocations(previous=>({...previous,[user]:{pin:next.pin,addressId:next.id}}));setSlot('express');setCheckoutStep(0)
    }
  }
  function deleteAddress(id:string) {
    setSaved(previous=>({...previous,[user]:addresses.filter(a=>a.id!==id)}))
    if(location.addressId===id) {
      setLocations(previous=>({...previous,[user]:{pin:area.pin}}));setCheckoutStep(0)
    }
  }
  function startCheckout() {
    setCartOpen(false);setCheckoutStep(0);setSlot('express');setPayment('UPI');go('checkout')
  }
  function openOrder(id:string) {setOrderId(id);setOrderFeedback('');go('detail')}
  function placeOrder() {
    const selectedSlot=deliverySlots(area.eta).find(s=>s.id===slot)
    if(!address||checkoutError||!selectedSlot)return
    const next:Order={id:`FC-${uniqueId().slice(0,8).toUpperCase()}`,shopper:user,placed:new Date().toISOString(),status:'Placed',address:{...address},slot:selectedSlot,payment,items:checkoutItems,delivery}
    setOrders(previous=>[next,...previous]);setBaskets(previous=>({...previous,[user]:{}}));setOrderId(next.id);setStatus('');go('confirmation')
  }
  function cancelOrder() {
    if(currentOrder?.status!=='Placed')return
    setOrders(previous=>previous.map(o=>o.id===currentOrder.id&&o.status==='Placed'?{...o,status:'Cancelled'}:o))
    setOrderFeedback(`${currentOrder.id} was cancelled.`)
  }
  function reorder() {
    if(!currentOrder)return
    const next={...items}
    let added=0, requested=0
    for(const item of currentOrder.items) {
      requested+=item.quantity
      const product=products[item.id-1]
      if(!product)continue
      const quantity=Math.min(item.quantity,Math.max(0,stock(product)-(next[item.id]??0)))
      if(quantity>0){next[item.id]=(next[item.id]??0)+quantity;added+=quantity}
    }
    if(added)setBaskets(previous=>({...previous,[user]:next}))
    setOrderFeedback(added===0?'Nothing was added. The items are sold out or your cart already has the available quantity.':
      `${added} ${added===1?'item':'items'} added to your cart.${added<requested?` ${requested-added} couldn’t be added because of stock limits.`:''}`)
  }
  function change(p:Product,delta:number) {
    const next=(items[p.id]??0)+delta
    if(delta>0&&next>stock(p)) {setStatus(`${p.name}: ${stock(p)===0?'out of stock':`only ${stock(p)} available`}.`);return}
    setBaskets({...baskets,[user]:{...items,[p.id]:Math.max(0,next)}})
    setStatus(delta>0?`${p.name} added to your cart.`:`${p.name} ${next>0?'quantity updated':'removed from cart'}.`)
  }
  const reason=(p:Product)=>{
    const anchor=profile&&rules.find(r=>r.items.includes(p.id)&&r.items.some(id=>id!==p.id&&profile.bought.includes(id)))
    if(anchor) { const id=anchor.items.find(id=>id!==p.id)!;return `Often bought with ${id===2?'Milk':products[id-1].name}.` }
    if(profile?.bought.includes(p.id)) return 'Picked from your recent purchases.'
    return (profile?.departments??newDeps).includes(p.department)?`Matches your interest in ${departments[p.department].name}.`:'Popular with shoppers who buy similar groceries.'
  }
  const render=(p:Product,why:string)=><Card key={p.id} p={p} stock={stock(p)} reason={why} add={()=>change(p,1)} notified={watching.includes(p.id)} notify={()=>{const exists=watching.includes(p.id);setWatching(exists?watching.filter(id=>id!==p.id):[...watching,p.id]);setStatus(exists?`Stopped watching ${p.name}.`:`Watching ${p.name} for restocks in this browser.`)}} similar={()=>setSimilar(p)}/>
  const filtered=products.filter(p=>matching(p)&&`${p.name} ${p.aisle} ${departments[p.department].name}`.toLowerCase().includes(query.trim().toLowerCase()))
  const selectedStock=products[stockId-1]
  const recommended=rank(user,trained)
  const companionScore=(p:Product)=>rules.find(r=>r.items.includes(p.id)&&r.items.includes(anchorId??-1))?.lift??0
  const companions=anchorId?replaceSoldOut(products.filter(p=>p.id!==anchorId).sort((a,b)=>companionScore(b)-companionScore(a)||b.popularity-a.popularity)):[]
  const explain=(list:typeof recommended,p:Product,fallback:string)=>{
    const original=list.find(q=>q.product.id===p.id)?.substituteFor
    return original?`In-stock alternative to ${original.name}.`:fallback
  }
  return <div data-theme={dark?'dark':'light'} className="min-h-dvh bg-[var(--bg)] text-[var(--ink)]">
    <header className="border-b border-[var(--line)] bg-[var(--card)]">
      <div className="mx-auto grid max-w-[1376px] grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 gap-y-2 px-4 py-3 sm:gap-x-4 sm:px-8 xl:grid-cols-[auto_minmax(0,1fr)_auto] xl:gap-x-6">
        <div className="col-span-2 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 gap-y-2 sm:gap-x-4 xl:contents">
          <button aria-label="FreshCart home" onClick={()=>go('shop')} className="col-start-1 row-start-1 flex min-h-11 w-fit shrink-0 items-center gap-1.5 rounded-xl text-left sm:gap-2.5">
            <span className="grid size-7 place-items-center rounded-[11px] bg-[#dcfce7] text-[#167240] min-[360px]:size-9 sm:size-11"><Icon name="bag" size={21}/></span>
            <span className="font-display text-[19px] font-bold tracking-tight min-[360px]:text-[22px] sm:text-[26px]">Fresh<span className="text-[var(--green)]">Cart</span></span>
          </button>
          <button aria-haspopup="dialog" onClick={()=>setLocationOpen(true)} className="col-span-2 row-start-2 flex min-h-11 w-full min-w-0 items-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--soft)] px-3 py-2 text-left xl:col-span-1 xl:col-start-2 xl:row-start-1 xl:w-fit">
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[var(--add)] text-[var(--green)]"><Icon name="pin" size={19}/></span>
            <span className="min-w-0 text-sm leading-snug"><span className="font-bold">Deliver to: {areaLabel(area)}</span><span className="block text-[var(--muted)]">Delivery in {area.eta} mins</span></span>
            <Icon name="down" size={15}/>
          </button>
        <div className="col-start-2 row-start-1 flex items-center justify-self-end gap-1.5 sm:gap-2 xl:col-start-3">
          <button aria-label="Search catalogue" className={`${iconButton} hidden sm:inline-flex`} onClick={browse}><Icon name="search" size={18}/></button>
          <button aria-label={dark?'Use light theme':'Use dark theme'} aria-pressed={dark} className={iconButton} onClick={()=>setDark(!dark)}><Icon name={dark?'sun':'moon'} size={18}/></button>
          <label className="relative flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-xl border border-[var(--line)] px-2 text-sm font-semibold sm:px-3">
            <span className="grid size-6 shrink-0 place-items-center rounded-full bg-[#fef3c7] text-xs font-bold text-[#854d0e]">{profile?.initials??'NU'}</span><span className="hidden sm:block">{profile?.name.split(' ')[0]??'New user'}</span><span className="hidden min-[360px]:inline-flex"><Icon name="down" size={13}/></span>
            <select aria-label="Shopper profile" value={user} onChange={e=>switchUser(Number(e.target.value))} className="absolute inset-0 size-full cursor-pointer opacity-0">{profiles.map((p,i)=><option value={i} key={p.name}>{p.name}</option>)}<option value={3}>New user</option></select>
          </label>
          <button className={`${green} gap-1.5 px-2.5 sm:px-4`} onClick={()=>setCartOpen(true)} aria-label={`Open cart, ${count} items`}><Icon name="cart" size={18}/><span className="hidden sm:inline">Cart</span><span className="rounded-full bg-white px-1.5 text-xs leading-5 text-[#14532d]">{count}</span></button>
        </div>
        </div>
        <nav aria-label="Main" className="col-span-2 flex flex-wrap items-center gap-1 border-t border-[var(--line)] pt-2 xl:col-span-3">
          {([{id:'shop',name:'Shop',icon:'bag'},{id:'orders',name:'My Orders',icon:'history'},{id:'evaluation',name:'Evaluation',icon:'chart'},{id:'model',name:'Model Lab',icon:'sliders'}] as const).map(t=>{
            const current=mode===t.id||(t.id==='orders'&&(mode==='detail'||mode==='confirmation'))
            return <button key={t.id} aria-current={current?'page':undefined} className={`${button} px-2.5 sm:px-4 ${current?'bg-[var(--add)] text-[var(--green)]':'text-[var(--muted)] hover:bg-[var(--soft)]'}`} onClick={()=>go(t.id)}><Icon name={t.icon} size={17}/>{t.name}</button>
          })}
        </nav>
      </div>
    </header>
    <main ref={main} className="mx-auto max-w-[1376px] px-4 pt-5 pb-12 sm:px-8 sm:pt-7">
      {storageError&&<div role="alert" className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-red-100 px-4 py-2 text-sm text-red-900">Browser storage is unavailable. Changes will last only until you close or reload this page.<button className={outline} onClick={()=>setStorageError(false)}>Dismiss</button></div>}
      {mode==='shop' && <>
        <section aria-label="Welcome to FreshCart" className="relative isolate overflow-hidden rounded-[25px] bg-[#dff4e5] text-[#153522] sm:rounded-[30px]">
          <img src={`${import.meta.env.BASE_URL}freshcart/hero.webp`} alt="" className="absolute inset-y-0 right-0 -z-20 h-full w-[84%] object-cover object-[70%_49%] sm:w-[73%] sm:object-right lg:w-[68%] lg:object-[right_50%]" onError={e=>{e.currentTarget.hidden=true}}/>
          <div className="absolute inset-0 -z-10 bg-linear-to-r from-[#dff4e5] from-29% via-[#dff4e5]/93 via-55% to-[#dff4e5]/65 sm:from-27% sm:via-[#dff4e5]/60 sm:via-48% sm:to-transparent"/>
          <div className="max-w-[590px] px-5 py-7 sm:px-10 sm:py-8 lg:px-12 lg:py-9">
            <div className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-white/85 px-3 py-1.5 text-xs font-bold tracking-[.11em] text-[#17613a]"><Icon name="sparkle" size={14}/> FRESH PICKS, MADE PERSONAL</div>
            <h1 className="font-display text-[clamp(2.55rem,5vw,4.55rem)] leading-[.98] font-bold tracking-[-.047em]">Good food.<br/><span className="text-[#168046]">Great picks.</span></h1>
            <p className="mt-3 max-w-[345px] text-sm leading-relaxed text-[#28513a] sm:text-base">{profile?`Hey, ${profile.name.split(' ')[0]}! Discover fresh groceries picked for your tastes, your staples, and everything in between.`:'Discover fresh groceries picked for your tastes, your staples, and everything in between.'}</p>
            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2">
              <button onClick={browse} className={green}>Explore groceries <Icon name="arrow" size={17}/></button>
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#24583c]"><Icon name="truck" size={18}/> Free delivery above {money(499)}</span>
            </div>
          </div>
        </section>
        <section className="mt-6 sm:mt-7" aria-label="Shop by department">
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2"><h2 className="font-display text-xl font-bold">Shop by department</h2>{user===3&&<button className={`${outline} min-h-11`} onClick={()=>{setDraft(newDeps);setOnboard(true)}}>Edit preferences</button>}</div>
          <div className="flex flex-wrap gap-2">
            <button onClick={()=>{setDept(-1);setShowAll(false)}} aria-pressed={dept===-1} className={`${button} rounded-full border ${dept===-1?'border-[#17663d] bg-[#17663d] text-white':'border-[var(--line)] bg-[var(--card)]'}`}><Icon name="grid" size={16}/> All departments</button>
            {departments.map((d,i)=><DepartmentButton key={d.name} id={i} selected={dept===i} onClick={()=>{setDept(dept===i?-1:i);setShowAll(false)}}/>)}
          </div>
        </section>
        <Row key={`recommended-${user}-${dept}`} title="Recommended for you" caption={user===3&&!newDeps.length?'Popular picks while we get to know you':'Handpicked based on your taste and shopping habits'} icon="sparkle" tint="#dcfce7" items={capped(recommended.map(q=>q.product))} render={p=>render(p,explain(recommended,p,reason(p)))}/>
        <Row key={`trending-${dept}`} title="Trending now" caption="The groceries shoppers are reaching for this week" icon="trend" tint="#fef3c7" items={capped([...available].sort((a,b)=>b.popularity-a.popularity))} render={p=>render(p,'A popular pick across FreshCart baskets this week.')}/>
        {anchorId&&<Row key={`because-${user}-${dept}-${anchorId}`} title={`Because you bought ${anchorName}`} caption="Good things to pair with a recent purchase" icon="history" tint="#e0f2fe" items={capped(companions.map(q=>q.product).filter(p=>p.id!==anchorId))} render={p=>render(p,explain(companions,p,companionScore(p)?`Often bought with ${anchorName}.`:`A popular companion to round out your basket.`))}/>}
        <section ref={catalogue} className="mt-9 scroll-mt-4">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-display text-[27px] font-bold">Grocery catalogue</h2><p className="text-sm text-[var(--muted)]">{filtered.length} products · Includes sold-out items</p></div>{showCatalogue?<label className="flex min-h-11 w-full items-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--card)] px-3 sm:w-auto"><Icon name="search" size={18}/><input ref={search} aria-label="Search products or aisles" className="min-h-11 w-full min-w-0 text-sm sm:w-56" value={query} placeholder="Search products or aisles" onChange={e=>{setQuery(e.target.value);setShowAll(false)}}/>{query&&<button aria-label="Clear search" onClick={()=>setQuery('')} className="grid size-11 shrink-0 place-items-center rounded-xl"><Icon name="close" size={17}/></button>}</label>:<button className={outline} onClick={browse}><Icon name="search" size={17}/> Search groceries</button>}</div>
          {filtered.length ? <><div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">{(showAll?filtered:filtered.slice(0,8)).map(p=>render(p,`${p.aisle} aisle · ${departments[p.department].name}`))}</div>{filtered.length>8&&<button className={`${outline} mx-auto mt-4 flex`} onClick={()=>setShowAll(!showAll)}>{showAll?'Show fewer products':`Show all ${filtered.length} products`}</button>}</> : <div className={`${panel} p-8 text-center`}><h3 className="font-display text-xl font-bold">No groceries found</h3><p className="mt-1 text-sm text-[var(--muted)]">Try a different search or reset your filters.</p><button className={`${outline} mt-3`} onClick={()=>{setQuery('');setDept(-1)}}>Reset filters</button></div>}
        </section>
      </>}
      {mode==='orders'&&<>
        <PageHeading icon="history" title="My Orders" description="Track your deliveries and revisit your past grocery baskets."/>
        <OrdersList orders={userOrders} loading={ordersLoading} open={openOrder} shop={()=>go('shop')}/>
      </>}
      {mode==='detail'&&<>
        <PageHeading icon="truck" title={currentOrder?.id??'Order details'} description="Tracking, delivery details, and your itemised bill."/>
        <OrderDetail key={orderId} order={currentOrder} back={()=>go('orders')} cancel={cancelOrder} reorder={reorder} feedback={orderFeedback}/>
      </>}
      {mode==='checkout'&&<>
        <PageHeading icon="cart" title="Checkout" description="Choose where and when your groceries should arrive."/>
        <Checkout step={checkoutStep} setStep={setCheckoutStep} address={address} editAddress={()=>setLocationOpen(true)} slots={slots} slot={slot} setSlot={setSlot} payment={payment} setPayment={setPayment} items={checkoutItems} delivery={delivery} error={checkoutError} backToCart={()=>setCartOpen(true)} place={placeOrder} eta={area.eta}/>
      </>}
      {mode==='confirmation'&&currentOrder&&<>
        <PageHeading icon="check" title="Order placed" description="Your order has been added to My Orders."/>
        <OrderConfirmation order={currentOrder} details={()=>openOrder(currentOrder.id)} shop={()=>go('shop')}/>
      </>}
      {mode==='evaluation'&&<Evaluation rank={(i,w)=>rank(i,w).map(q=>q.product)} available={available} trained={trained}/>}
      {mode==='model'&&<>
        <PageHeading icon="sliders" title="Model Lab" description="Tune the recommendation mix and test how recommendations respond to stock changes."/>
        <div className="grid gap-4 md:grid-cols-2">
          <section className={`${panel} p-5 sm:p-6`}><h2 className="font-display text-xl font-bold">Hybrid model weights</h2><p className="mt-1 text-sm text-[var(--muted)]">Balance similar shoppers’ baskets with matching products and departments.</p>
            <div className="mt-6 flex flex-wrap justify-between gap-2 text-sm font-semibold"><label htmlFor="weight">Collaborative · {weight}%</label><span>Content-based · {100-weight}%</span></div>
            <input id="weight" type="range" min={0} max={100} value={weight} disabled={training} onChange={e=>setWeight(Number(e.target.value))} className="h-11 w-full accent-[#168046]"/>
            <p className="text-sm text-[var(--muted)]">Active mix: {trained}% collaborative / {100-trained}% content-based</p>
            <button className={`${green} mt-5`} disabled={training} onClick={()=>{setTraining(true);window.setTimeout(()=>{setTrained(weight);setTraining(false);setStatus('Retraining complete. Recommendations and evaluation are up to date.')},650)}}><Icon name="refresh" size={17}/>{training?'Retraining…':'Retrain model'}</button>
            {training&&<div role="status" className="mt-4 space-y-2" aria-label="Retraining model"><div className="h-3 w-4/5 animate-pulse rounded-full bg-[var(--add)]"/><div className="h-3 w-3/5 animate-pulse rounded-full bg-[var(--add)]"/></div>}
          </section>
          <section className={`${panel} p-5 sm:p-6`}><h2 className="font-display text-xl font-bold">Stock simulation</h2><p className="mt-1 text-sm text-[var(--muted)]">Mark an item sold out to test substitutes and cart warnings.</p>
            <label className="mt-5 block text-sm font-semibold" htmlFor="product-stock">Product</label><select className="mt-1 min-h-11 w-full rounded-xl border border-[var(--line)] bg-[var(--card)] px-3 text-sm" id="product-stock" value={stockId} onChange={e=>setStockId(Number(e.target.value))}>{products.map(p=><option value={p.id} key={p.id}>{p.name}</option>)}</select>
            <button role="switch" aria-checked={stock(selectedStock)>0} className={`${outline} mt-4`} onClick={()=>{const inStock=stock(selectedStock)>0;setPinStock({...pinStock,[stockKey(selectedStock)]:inStock?0:(localStock(selectedStock)||15)+(sold[stockId]??0)});setStatus(inStock?`${selectedStock.name} is out of stock.`:`${selectedStock.name} is back in stock${watching.includes(stockId)?' (on your watchlist)':''}.`)}}><span className={`relative h-5 w-9 rounded-full ${stock(selectedStock)>0?'bg-[#187b44]':'bg-[#64756b]'}`}><span className={`absolute top-0.5 size-4 rounded-full bg-white ${stock(selectedStock)>0?'right-0.5':'left-0.5'}`}/></span> In stock</button>
            <p className="mt-3 text-sm text-[var(--muted)]">{stock(selectedStock)>0?`${stock(selectedStock)} units available`:'Out of stock'} · {area.area}, {area.pin}</p>
          </section>
        </div>
      </>}
      <footer className="mt-12 flex flex-wrap justify-between gap-2 border-t border-[var(--line)] pt-5 text-sm text-[var(--muted)]"><span>FreshCart · A smarter grocery shop</span><span>Demo catalogue · Changes stay in this browser</span></footer>
    </main>
    <Dialog drawer open={cartOpen} onClose={()=>setCartOpen(false)} title="Your cart">
      <div className="min-h-0 flex-1 overflow-y-auto p-5 sm:p-6">
        {!cart.length&&<div className="py-8 text-center"><span className="mx-auto mb-3 grid size-14 place-items-center rounded-2xl bg-[var(--add)] text-[var(--green)]"><Icon name="bag" size={26}/></span><h3 className="font-display text-xl font-bold">Your basket is empty</h3><p className="mt-1 text-sm text-[var(--muted)]">Add a few fresh favourites to get started.</p><button className={`${green} mt-4`} onClick={()=>{setCartOpen(false);setMode('shop')}}>Keep shopping</button></div>}
        {cart.map(p=><div className="border-b border-[var(--line)] py-3 first:pt-0" key={p.id}><div className="flex items-center gap-3"><Photo p={p} small dim={!canBuy(p)}/><div className="min-w-0 flex-1"><h3 className="text-sm font-bold">{p.name}</h3><p className="text-sm text-[var(--muted)]">{money(p.price)} each</p></div><div className="flex items-center"><button className="grid size-11 place-items-center rounded-xl hover:bg-[var(--soft)]" aria-label={`Remove one ${p.name}`} onClick={()=>change(p,-1)}><Icon name="minus" size={16}/></button><span className="min-w-4 text-center text-sm font-bold">{items[p.id]}</span><button disabled={items[p.id]>=stock(p)} className="grid size-11 place-items-center rounded-xl hover:bg-[var(--soft)] disabled:opacity-45" aria-label={`Add one ${p.name}`} onClick={()=>change(p,1)}><Icon name="plus" size={16}/></button></div></div>{!canBuy(p)&&<p role="alert" className="mt-2 rounded-lg bg-[#fee2e2] px-3 py-2 text-sm text-[#991b1b]">{stock(p)===0?'This item sold out and is excluded from your total.':`Only ${stock(p)} left. Reduce the quantity to include it in your total.`}</p>}</div>)}
        {cart.length>0&&<section className="mt-6"><h3 className="font-display text-xl font-bold">Frequently bought together</h3>{suggestions.length===0&&<p className="mt-2 text-sm text-[var(--muted)]">No additional pairings for this basket yet.</p>}{suggestions.map(({p,rule,substitute})=><div className="mt-3 flex items-center gap-3 rounded-xl border border-[var(--line)] p-2" key={p.id}><Photo p={p} small/><div className="flex-1"><p className="text-sm font-bold">{p.name}</p><p className="text-sm text-[var(--muted)]">{substitute?'In-stock substitute':`${rule.lift.toFixed(1)}× lift · ${rule.confidence}% confidence`} · {money(p.price)}</p>{substitute&&<p className="text-sm text-[var(--muted)]">Original pairing: {rule.lift.toFixed(1)}× lift · {rule.confidence}% confidence</p>}</div><button className={`${iconButton} text-[var(--green)]`} aria-label={`Add ${p.name}`} onClick={()=>change(p,1)}><Icon name="plus" size={17}/></button></div>)}</section>}
      </div>
      <div className="shrink-0 border-t border-[var(--line)] p-5 sm:p-6"><p className="sr-only" role="status">{cartOpen?status:''}</p><dl className="space-y-2 text-sm"><div className="flex justify-between"><dt>Subtotal</dt><dd>{money(subtotal)}</dd></div><div className="flex justify-between"><dt>Delivery</dt><dd>{subtotal>499?'Free':money(delivery)}</dd></div><div className="flex justify-between border-t border-[var(--line)] pt-3 text-lg font-bold"><dt>Total</dt><dd>{money(subtotal+delivery)}</dd></div></dl>{subtotal>0&&subtotal<=499&&<p className="mt-2 text-sm text-[var(--muted)]">Add {money(500-subtotal)} more for free delivery.</p>}
        {!!cart.length&&<><p className="mt-2 flex items-center gap-2 text-sm text-[var(--muted)]"><Icon name="truck" size={17}/> Delivery in {area.eta} mins to {area.area}</p><button className={`${green} mt-3 w-full disabled:opacity-60`} disabled={!!checkoutError} onClick={mode==='checkout'?()=>setCartOpen(false):startCheckout}>{mode==='checkout'?'Return to checkout':'Checkout'}<Icon name="arrow" size={17}/></button>{!!checkoutError&&<p className="mt-2 text-sm text-[var(--muted)]">Adjust unavailable items to continue.</p>}</>}
      </div>
    </Dialog>
    <Dialog open={locationOpen} onClose={()=>setLocationOpen(false)} title="Delivery location">
      <LocationForm addresses={addresses} location={location} onSelect={chooseLocation} onSave={saveAddress} onDelete={deleteAddress}/>
    </Dialog>
    <Dialog open={onboard} onClose={()=>setOnboard(false)} title="Make FreshCart yours">
      <div className="p-5 sm:p-6"><p className="text-[var(--muted)]">Pick at least 3 departments you like. We’ll use them to seed your first recommendations.</p><div className="my-5 flex flex-wrap gap-2">{departments.map((d,i)=><DepartmentButton id={i} key={d.name} selected={draft.includes(i)} onClick={()=>setDraft(draft.includes(i)?draft.filter(id=>id!==i):[...draft,i])}/>)}</div><div className="flex flex-wrap items-center justify-between gap-3"><p className="text-sm font-semibold" aria-live="polite">{draft.length} selected</p><button className={`${green} disabled:opacity-65`} disabled={draft.length<3} onClick={()=>{setNewDeps(draft);setOnboard(false);setMode('shop');setStatus('Preferences saved. Your picks are ready.')}}>Save preferences <Icon name="arrow" size={17}/></button></div></div>
    </Dialog>
    <Dialog open={!!similar} onClose={()=>setSimilar(null)} title="Similar groceries">
      {similar&&<div className="p-5 sm:p-6"><p className="mb-3 text-sm text-[var(--muted)]">In-stock alternatives to {similar.name}, sorted by aisle and closest price.</p>{nearest(similar).slice(0,3).map(p=><div key={p.id} className="mb-2 flex items-center gap-3 rounded-xl border border-[var(--line)] p-2"><Photo p={p} small/><div className="flex-1 text-sm"><strong>{p.name}</strong><p>{money(p.price)}</p></div><button className={green} aria-label={`Add ${p.name}`} onClick={()=>change(p,1)}><Icon name="plus" size={16}/> Add</button></div>)}{!nearest(similar).length&&<p>No alternatives in stock right now.</p>}<p className="min-h-5 text-sm text-[var(--muted)]" role="status">{status}</p></div>}
    </Dialog>
    {status&&<Status key={status} text={status} close={()=>setStatus('')}/>}
  </div>
}

function Status({text,close}:{text:string;close:()=>void}) {
  useEffect(()=>{const id=setTimeout(close,3600);return()=>clearTimeout(id)},[text,close])
  return <div role="status" className="pointer-events-none fixed right-4 bottom-4 z-20 flex max-w-[calc(100%-2rem)] items-center gap-2 rounded-xl bg-[#173625] px-4 py-3 text-sm font-semibold text-white shadow-xl"><Icon name="info" size={17}/>{text}</div>
}
