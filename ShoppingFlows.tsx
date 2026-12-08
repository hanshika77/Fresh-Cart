import { useEffect, useRef, useState } from 'react'
import { rupees } from './catalogue'
import { addressLabels, addressText, areaFor, areaLabel, areas, closestArea, itemTotal, orderDate, payments, slotText, tracking, uniqueId, type Address, type Location, type Order, type OrderItem, type OrderStatus, type Payment, type Slot } from './fulfilment'

const panel='rounded-[22px] border border-[var(--line)] bg-[var(--card)] p-5 sm:p-6'
const button='inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60'
const primary=`${button} bg-linear-to-br from-[#187b44] to-[#116438] text-white hover:brightness-110`
const secondary=`${button} border border-[var(--line)] bg-[var(--card)] hover:bg-[var(--soft)]`
const input='mt-1 min-h-11 w-full min-w-0 rounded-xl border border-[var(--line)] bg-[var(--card)] px-3 text-sm'
const muted='text-sm text-[var(--muted)]'
const sectionTitle='font-display text-xl font-bold'
const money=(n:number)=>rupees.format(n)

export function FlowError({children}:{children:string}) {
  return <p role="alert" className="rounded-xl bg-[#fee2e2] px-4 py-3 text-sm font-semibold text-[#991b1b]">{children}</p>
}

export function LocationForm({addresses,location,onSelect,onSave,onDelete}:{addresses:Address[]; location:Location; onSelect:(location:Location)=>void; onSave:(address:Address)=>void; onDelete:(id:string)=>void}) {
  const [pin,setPin]=useState('')
  const [lookup,setLookup]=useState('')
  const [geo,setGeo]=useState('')
  const [locating,setLocating]=useState(false)
  const [draft,setDraft]=useState<Address|null>(null)
  const [formError,setFormError]=useState('')
  const [removing,setRemoving]=useState<string|null>(null)
  const [message,setMessage]=useState('')
  const addButton=useRef<HTMLButtonElement>(null)
  const deleteButton=useRef<HTMLButtonElement>(null)
  const lineInput=useRef<HTMLInputElement>(null)
  const alive=useRef(true)
  useEffect(()=>{alive.current=true;return()=>{alive.current=false}},[])
  useEffect(()=>{if(draft)lineInput.current?.focus()},[draft?.id])
  function locate() {
    if(!navigator.geolocation){setGeo('Current location is unavailable. Search by PIN instead.');return}
    setGeo('');setLocating(true)
    navigator.geolocation.getCurrentPosition(({coords})=>{
      if(!alive.current)return
      const area=closestArea(coords.latitude,coords.longitude)
      setLocating(false)
      if(!area){setGeo('Not serviceable at your current location. Search for a supported PIN instead.');return}
      onSelect({pin:area.pin})
    },()=>{
      if(alive.current){setLocating(false);setGeo('Could not access your location. Allow location access or search by PIN.')}
    },{timeout:8000,maximumAge:60000})
  }
  function edit(address?:Address) {
    setFormError('');setRemoving(null);setMessage('')
    setDraft(address??{id:uniqueId(),label:'Home',line:'',pin:areaFor(lookup)?.pin??location.pin})
  }
  const result=areaFor(lookup)
  return <div className="space-y-5 p-5 sm:p-6">
    <section className="space-y-3" aria-label="Find a delivery location">
      <button className={`${secondary} w-full text-[var(--green)]`} disabled={locating} onClick={locate}>{locating?'Finding your location…':'Use current location'}</button>
      {locating&&<p className={muted} role="status">Checking nearby demo delivery areas.</p>}
      {geo&&<FlowError>{geo}</FlowError>}
      <form onSubmit={e=>{e.preventDefault();setLookup(pin.trim()||'invalid')}}>
        <label htmlFor="search-pin" className="text-sm font-semibold">Search by PIN code</label>
        <div className="mt-1 flex gap-2"><input className={`${input} mt-0`} id="search-pin" value={pin} onChange={e=>{setPin(e.target.value);setLookup('')}} inputMode="numeric" maxLength={6} placeholder="6-digit PIN code" aria-describedby="pin-help" aria-invalid={!!lookup&&!result}/><button className={primary}>Search</button></div>
        <p id="pin-help" className={`mt-2 ${muted}`}>Try a demo PIN:</p>
        <div className="mt-1 flex flex-wrap gap-1.5">{areas.filter((a,i)=>i%2===0).map(a=><button key={a.pin} type="button" className={`${secondary} px-2.5`} onClick={()=>{setPin(a.pin);setLookup(a.pin)}}>{a.city} {a.pin}</button>)}</div>
      </form>
      {lookup&&!result&&<FlowError>{/^\d{6}$/.test(lookup)?'Not serviceable. Try a supported PIN code.':'Enter a valid 6-digit PIN code.'}</FlowError>}
      {result&&<div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[var(--add)] p-3"><p role="status" className="text-sm font-semibold">{areaLabel(result)}<br/><span className={muted}>Delivery in {result.eta} mins</span></p><button className={primary} onClick={()=>onSelect({pin:result.pin})}>Use this location</button></div>}
    </section>
    <section className="border-t border-[var(--line)] pt-4" aria-label="Saved addresses">
      <div className="flex flex-wrap items-center justify-between gap-2"><h3 className={sectionTitle}>Saved addresses</h3><button ref={addButton} className={secondary} onClick={()=>edit()}>Add address</button></div>
      {draft&&<form className="mt-3 grid gap-3 rounded-2xl border border-[var(--line)] p-4" onSubmit={e=>{
        e.preventDefault()
        if(!draft.line.trim()){setFormError('Enter a house or flat number and street.');lineInput.current?.focus();return}
        if(!areaFor(draft.pin)){setFormError('Not serviceable. Enter a supported 6-digit PIN code.');e.currentTarget.querySelector<HTMLInputElement>('#address-pin')?.focus();return}
        onSave({...draft,line:draft.line.trim()});setMessage(`${draft.label} address saved.`);setDraft(null);addButton.current?.focus()
      }}>
        <h4 className="font-semibold">{addresses.some(a=>a.id===draft.id)?'Edit address':'New address'}</h4>
        <label className="text-sm font-semibold">Address label<select value={draft.label} className={input} onChange={e=>setDraft({...draft,label:e.target.value as Address['label']})}>{addressLabels.map(label=><option key={label}>{label}</option>)}</select></label>
        <label className="text-sm font-semibold">House / flat and street<input ref={lineInput} className={input} value={draft.line} onChange={e=>{setDraft({...draft,line:e.target.value});setFormError('')}} maxLength={120} autoComplete="street-address" required/></label>
        <label className="text-sm font-semibold">Delivery PIN code<input id="address-pin" className={input} value={draft.pin} onChange={e=>{setDraft({...draft,pin:e.target.value});setFormError('')}} inputMode="numeric" maxLength={6} autoComplete="postal-code" required/></label>
        {formError&&<FlowError>{formError}</FlowError>}
        <div className="flex flex-wrap gap-2"><button className={primary}>Save address</button><button type="button" className={secondary} onClick={()=>{setDraft(null);addButton.current?.focus()}}>Cancel</button></div>
      </form>}
      <p role="status" className={message?`mt-2 ${muted}`:'sr-only'}>{message}</p>
      {!addresses.length&&!draft&&<p className={`mt-2 ${muted}`}>No saved addresses. Add one to check out.</p>}
      <ul className="mt-3 space-y-2">{addresses.map(a=><li key={a.id} className="rounded-2xl border border-[var(--line)] p-3">
        <p className="flex flex-wrap items-center gap-2 text-sm font-bold">{a.label}{location.addressId===a.id&&<span className="rounded-full bg-[var(--add)] px-2 py-0.5 text-xs text-[var(--green)]">Selected</span>}</p>
        <p className={`mt-1 wrap-anywhere ${muted}`}>{addressText(a)}</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          <button className={secondary} aria-label={`Deliver to ${a.label}, ${a.line}`} onClick={()=>onSelect({pin:a.pin,addressId:a.id})}>Deliver here</button>
          <button className={secondary} aria-label={`Edit ${a.label}, ${a.line}`} onClick={()=>edit(a)}>Edit</button>
          <button className={secondary} aria-label={`Delete ${a.label}, ${a.line}`} aria-expanded={removing===a.id} onClick={e=>{deleteButton.current=e.currentTarget;setDraft(null);setRemoving(removing===a.id?null:a.id)}}>Delete</button>
        </div>
        {removing===a.id&&<div className="mt-2 rounded-xl bg-[var(--soft)] p-3"><p className={muted}>Remove this saved address? Past orders will keep their original address.</p><div className="mt-2 flex flex-wrap gap-2"><button className={`${button} bg-[#fee2e2] text-[#991b1b]`} onClick={()=>{onDelete(a.id);setRemoving(null);setMessage(`${a.label} address deleted.`);addButton.current?.focus()}}>Confirm delete</button><button className={secondary} onClick={()=>{deleteButton.current?.focus();setRemoving(null)}}>Keep address</button></div></div>}
      </li>)}</ul>
    </section>
  </div>
}

const steps=['Address','Delivery slot','Payment','Review'] as const
export function Checkout({step,setStep,address,editAddress,slots,slot,setSlot,payment,setPayment,items,delivery,error,backToCart,place,eta}:{step:number;setStep:(step:number)=>void;address?:Address;editAddress:()=>void;slots:(Slot&{id:string})[];slot:string;setSlot:(slot:string)=>void;payment:Payment;setPayment:(p:Payment)=>void;items:OrderItem[];delivery:number;error:string;backToCart:()=>void;place:()=>void;eta:number}) {
  const heading=useRef<HTMLHeadingElement>(null)
  useEffect(()=>{
    const frame=requestAnimationFrame(()=>heading.current?.focus({preventScroll:true}))
    return ()=>cancelAnimationFrame(frame)
  },[step])
  return <>
    <ol aria-label="Checkout progress" className="mb-5 grid grid-cols-2 gap-2 sm:grid-cols-4">{steps.map((label,i)=><li key={label} aria-current={step===i?'step':undefined} className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-sm font-semibold ${step===i?'border-[var(--green)] bg-[var(--add)] text-[var(--green)]':'border-[var(--line)] bg-[var(--card)] text-[var(--muted)]'}`}><span className="grid size-6 shrink-0 place-items-center rounded-full bg-[var(--soft)] text-xs" aria-hidden="true">{i<step?'✓':i+1}</span>{label}</li>)}</ol>
    <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(320px,.55fr)]">
      <section className={panel}>
        <h2 ref={heading} tabIndex={-1} className={sectionTitle}>{['Delivery address','Choose a delivery slot','Choose a payment method','Review your order'][step]}</h2>
        {step===0&&<div className="mt-4 rounded-xl bg-[var(--soft)] p-4"><p className="font-semibold">{address?.label??'Choose a saved address'}</p><p className={`mt-1 wrap-anywhere ${muted}`}>{address?addressText(address):'Add or select an address to continue.'}</p><button className={`${secondary} mt-3`} onClick={editAddress}>{address?'Change address':'Choose or add address'}</button></div>}
        {step===1&&<fieldset className="mt-3 grid gap-2"><legend className="mb-2 text-sm text-[var(--muted)]">Available delivery windows</legend>{slots.map(s=><Choice key={s.id} name="delivery-slot" checked={s.id===slot} onChange={()=>setSlot(s.id)} label={s.label} detail={orderDate(s.when)}/>)}</fieldset>}
        {step===2&&<fieldset className="mt-3 grid gap-2"><legend className="mb-2 text-sm text-[var(--muted)]">Demo checkout. No payment details are collected and nothing is charged.</legend>{payments.map(p=><Choice key={p} name="payment-method" checked={payment===p} onChange={()=>setPayment(p)} label={p}/>)}</fieldset>}
        {step===3&&<dl className="mt-4 space-y-3 text-sm"><div><dt className="font-bold">Deliver to</dt><dd className="wrap-anywhere">{address&&addressText(address)}</dd></div><div><dt className="font-bold">Delivery slot</dt><dd>{slots.find(s=>s.id===slot)?.label}</dd></div><div><dt className="font-bold">Payment</dt><dd>{payment} · Demo only</dd></div></dl>}
        {error&&<div className="mt-4"><FlowError>{error}</FlowError></div>}
        <div className="mt-5 flex flex-wrap gap-2"><button className={secondary} onClick={step===0?backToCart:()=>setStep(step-1)}>{step===0?'Back to cart':'Back'}</button>{step===3?<button className={primary} disabled={!address||!!error} onClick={place}>Place demo order</button>:<button className={primary} disabled={!!error||(step===0&&!address)} onClick={()=>setStep(step+1)}>Continue</button>}</div>
      </section>
      <section className={panel}><h2 className={sectionTitle}>Order summary</h2><p className={`mt-1 ${muted}`}>Delivery in {eta} mins with Express</p><Bill items={items} delivery={delivery}/></section>
    </div>
  </>
}
function Choice({name,checked,onChange,label,detail}:{name:string;checked:boolean;onChange:()=>void;label:string;detail?:string}) {
  return <label className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border px-3 py-2 text-sm ${checked?'border-[var(--green)] bg-[var(--add)]':'border-[var(--line)]'}`}><input type="radio" name={name} checked={checked} onChange={onChange} className="size-4 shrink-0 accent-[#168046]"/><span><strong>{label}</strong>{detail&&<span className={`block ${muted}`}>{detail}</span>}</span></label>
}
function Bill({items,delivery}:{items:OrderItem[];delivery:number}) {
  const subtotal=itemTotal(items)
  return <>
    <ul className="my-4 space-y-2 border-b border-[var(--line)] pb-4 text-sm">{items.map(i=><li key={i.id} className="flex justify-between gap-3"><span>{i.quantity} × {i.name} <span className={muted}>({money(i.price)} each)</span></span><strong className="shrink-0">{money(i.price*i.quantity)}</strong></li>)}</ul>
    <dl className="space-y-2 text-sm"><div className="flex justify-between gap-2"><dt>Subtotal</dt><dd>{money(subtotal)}</dd></div><div className="flex justify-between gap-2"><dt>Delivery</dt><dd>{subtotal>499?'Free':money(delivery)}</dd></div><div className="flex justify-between gap-2 border-t border-[var(--line)] pt-3 text-lg font-bold"><dt>Total</dt><dd>{money(subtotal+delivery)}</dd></div></dl>
  </>
}

const statusColor:Record<OrderStatus,string>={'Placed':'bg-[#e0f2fe] text-[#075985]','Packed':'bg-[#fef3c7] text-[#854d0e]','Out for delivery':'bg-[#ffedd5] text-[#9a3412]','Delivered':'bg-[#dcfce7] text-[#166534]','Cancelled':'bg-[#fee2e2] text-[#991b1b]'}
function Badge({status}:{status:OrderStatus}) {
  return <span className={`inline-block rounded-full px-2.5 py-1 text-xs font-bold ${statusColor[status]}`}>{status}</span>
}
export function OrdersList({orders,loading,open,shop}:{orders:Order[];loading:boolean;open:(id:string)=>void;shop:()=>void}) {
  if(loading)return <div role="status" aria-label="Loading orders" className="grid gap-4 md:grid-cols-2">{[1,2,3,4].map(i=><div key={i} aria-hidden="true" className={`${panel} motion-safe:animate-pulse`}><div className="mb-4 h-5 w-1/2 rounded-full bg-[var(--soft)]"/><div className="h-4 w-3/4 rounded-full bg-[var(--soft)]"/><div className="mt-4 h-11 w-32 rounded-xl bg-[var(--soft)]"/></div>)}</div>
  if(!orders.length)return <div className={`${panel} text-center`}><h2 className={sectionTitle}>No orders yet</h2><p className={`mt-1 ${muted}`}>Your grocery orders will appear here after checkout.</p><button className={`${primary} mt-4`} onClick={shop}>Start shopping</button></div>
  return <ul className="grid gap-4 md:grid-cols-2">{orders.map(o=><li key={o.id} className={`${panel} flex flex-col`}>
    <div className="flex flex-wrap items-start justify-between gap-2"><div><h2 className={`${sectionTitle} wrap-anywhere`}>{o.id}</h2><time className={muted} dateTime={o.placed}>{orderDate(o.placed)}</time></div><Badge status={o.status}/></div>
    <p className={`mt-3 mb-4 ${muted}`}>{o.items.map(i=>`${i.quantity} × ${i.name}`).join(', ')}</p>
    <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-[var(--line)] pt-3"><strong>{money(itemTotal(o.items)+o.delivery)}</strong><button className={secondary} aria-label={`View order ${o.id}`} onClick={()=>open(o.id)}>View order</button></div>
  </li>)}</ul>
}
export function OrderDetail({order,back,cancel,reorder,feedback}:{order?:Order;back:()=>void;cancel:()=>void;reorder:()=>void;feedback:string}) {
  const [confirm,setConfirm]=useState(false)
  const cancelButton=useRef<HTMLButtonElement>(null)
  const statusHeading=useRef<HTMLHeadingElement>(null)
  if(!order)return <div className={panel}><FlowError>This order could not be found for the current shopper.</FlowError><button className={`${secondary} mt-4`} onClick={back}>Back to My Orders</button></div>
  const progress=tracking.findIndex(s=>s===order.status)
  const timeline=order.status==='Cancelled'?['Placed','Cancelled']:tracking
  return <>
    <div className="mb-4 flex flex-wrap items-center justify-between gap-2"><button className={secondary} onClick={back}>← Back to My Orders</button><Badge status={order.status}/></div>
    <div className="grid items-start gap-4 lg:grid-cols-2">
      <div className="grid gap-4">
        <section className={panel}><h2 ref={statusHeading} tabIndex={-1} className={sectionTitle}>Order tracking</h2><p className={`mt-1 ${muted}`}>Placed on {orderDate(order.placed)}</p>
          <ol className="mt-4 space-y-2">{timeline.map((label,i)=>{
            const current=label===order.status, done=order.status==='Cancelled'?i===0:i<progress
            return <li key={label} aria-current={current?'step':undefined} className="flex items-center gap-3 rounded-xl bg-[var(--soft)] p-2 text-sm"><span aria-hidden="true" className={`grid size-8 shrink-0 place-items-center rounded-full font-bold ${current||done?'bg-[var(--add)] text-[var(--green)]':'bg-[var(--card)] text-[var(--muted)]'}`}>{done?'✓':i+1}</span><strong>{label}</strong><span className={`ml-auto ${muted}`}>{current?'Current':done?'Complete':'Pending'}</span></li>
          })}</ol>
        </section>
        <section className={panel}><h2 className={sectionTitle}>Delivery details</h2><p className="mt-3 text-sm font-bold">{order.address.label}</p><p className={`wrap-anywhere ${muted}`}>{addressText(order.address)}</p><p className={`mt-3 ${muted}`}>{order.status==='Cancelled'?'Original slot':'Delivery slot'}: {slotText(order.slot)}</p><p className={`mt-1 ${muted}`}>Payment: {order.payment} · Demo</p></section>
      </div>
      <section className={panel}><h2 className={sectionTitle}>Itemised bill</h2><Bill items={order.items} delivery={order.delivery}/>
        <div className="mt-5 flex flex-wrap gap-2"><button className={primary} onClick={reorder}>Reorder</button>{order.status==='Placed'&&<button ref={cancelButton} className={secondary} aria-expanded={confirm} onClick={()=>setConfirm(!confirm)}>Cancel order</button>}</div>
        <p className={`mt-2 ${muted}`}>Reorder uses stock and prices at your current delivery location.</p>
        {feedback&&<p role="status" className="mt-3 rounded-xl bg-[var(--soft)] p-3 text-sm">{feedback}</p>}
        {confirm&&order.status==='Placed'&&<div className="mt-3 rounded-xl bg-[var(--soft)] p-3"><p className="text-sm font-semibold">Cancel this order? This can’t be undone.</p><div className="mt-2 flex flex-wrap gap-2"><button className={`${button} bg-[#fee2e2] text-[#991b1b]`} onClick={()=>{setConfirm(false);cancel();statusHeading.current?.focus()}}>Confirm cancellation</button><button className={secondary} onClick={()=>{setConfirm(false);cancelButton.current?.focus()}}>Keep order</button></div></div>}
      </section>
    </div>
  </>
}
export function OrderConfirmation({order,details,shop}:{order:Order;details:()=>void;shop:()=>void}) {
  return <div className={`${panel} mx-auto max-w-xl text-center`}><div className="mx-auto mb-4 grid size-14 place-items-center rounded-2xl bg-[#dcfce7] text-2xl font-bold text-[#166534]" aria-hidden="true">✓</div><h2 className="font-display text-2xl font-bold">Thanks for shopping with FreshCart!</h2><p className={`mt-2 ${muted}`}>Order ID <strong className="wrap-anywhere">{order.id}</strong></p><p className={`mt-2 ${muted}`}>{slotText(order.slot)} · {money(itemTotal(order.items)+order.delivery)}</p><p className={`mt-2 ${muted}`}>This is a demo order. No payment was collected.</p><div className="mt-5 flex flex-wrap justify-center gap-2"><button className={primary} onClick={details}>Track order</button><button className={secondary} onClick={shop}>Continue shopping</button></div></div>
}
