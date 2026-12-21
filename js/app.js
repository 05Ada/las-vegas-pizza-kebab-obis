(function(){
'use strict';
const {SHOP,MENU,PIZZA_IMAGES}=window.LAS_VEGAS;
const ALL=MENU.flatMap(c=>c.items);
const byId=Object.fromEntries(ALL.map(i=>[i.id,i]));
const euro=n=>n.toLocaleString('it-IT',{style:'currency',currency:'EUR'});
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');

const ICON_PATHS={
 phone:'<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>',
 bag:'<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>',
 home:'<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>',
 utensils:'<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/>',
 clock:'<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
 message:'<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
 send:'<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
 x:'<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
 minus:'<path d="M5 12h14"/>',
 plus:'<path d="M5 12h14"/><path d="M12 5v14"/>'
};
const icon=(name,size=16)=>`<svg class="icon-svg" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true">${ICON_PATHS[name]}</svg>`;

let cart={};
try{const parsed=JSON.parse(localStorage.getItem('las-vegas-cart')||'{}')||{};cart={};for(const [id,q] of Object.entries(parsed)){const n=Math.floor(Number(q));if(byId[id]&&n>0)cart[id]=Math.min(n,20)}}catch(e){cart={}}
const saveCart=()=>localStorage.setItem('las-vegas-cart',JSON.stringify(cart));
const cartLines=()=>Object.entries(cart).filter(([id,q])=>byId[id]&&q>0).map(([id,qty])=>({item:byId[id],qty}));
const cartCount=()=>cartLines().reduce((n,l)=>n+l.qty,0);
const cartTotal=()=>cartLines().reduce((n,l)=>n+l.qty*l.item.price,0);
function setQty(id,qty){qty=Math.max(0,Math.min(20,Math.floor(qty)));if(qty<=0)delete cart[id];else cart[id]=qty;saveCart();renderChrome();if(document.body.dataset.page==='menu')renderMenu(false);if(document.body.dataset.page==='ordina')renderOrder();}
function renderChrome(){
  const page=document.body.dataset.page;
  const count=cartCount();
  document.querySelectorAll('[data-cart-count]').forEach(el=>{el.textContent=count;el.style.display=count?'flex':'none'});
  document.querySelectorAll('[data-nav]').forEach(a=>a.classList.toggle('active',a.dataset.nav===page));
}
function chrome(){
  const page=document.body.dataset.page;
  document.body.insertAdjacentHTML('afterbegin',`
  <header class="site-header"><div class="header-inner">
    <a class="logo" href="index.html" aria-label="Las Vegas, torna all'inizio"><strong>Las Vegas</strong><span>Pizza · Kebab</span></a>
    <nav class="desktop-nav" aria-label="Principale"><ul><li><a href="menu.html">Menu</a></li><li><a href="ordina.html">Ordina</a></li><li><a href="contatti.html">Orari</a></li></ul></nav>
    <div class="header-actions"><a class="phone-link" href="${SHOP.phoneHref}">${icon('phone',16)} ${SHOP.phone}</a>
    <a class="order-link" href="ordina.html">${icon('bag',16)} Ordina <span class="cart-count" data-cart-count style="display:none"></span></a></div>
  </div></header>`);
  document.body.insertAdjacentHTML('beforeend',`<footer class="site-powered"><img class="powered-logo" src="immagini/powered-by-obis.png?v=20261221d" alt="powered by OBIS"></footer>`+`
  <nav class="mobile-nav" aria-label="Navigazione mobile">
    <a data-nav="home" href="index.html">${icon('home',20)}Home</a>
    <a data-nav="menu" href="menu.html">${icon('utensils',20)}Menu</a>
    <a data-nav="ordina" href="ordina.html">${icon('bag',20)}Ordina<span class="cart-count" data-cart-count style="display:none"></span></a>
    <a data-nav="contatti" href="contatti.html">${icon('clock',20)}Orari</a>
  </nav>
  <button class="back-top" id="globalBackTop" aria-label="Torna su">↑</button>
  <button class="chat-toggle" id="chatToggle" aria-expanded="false" aria-controls="obisChat">${icon('message',20)} Chatbot</button>
  <section class="chat-panel" id="obisChat" aria-label="Chatbot Las Vegas">
    <header class="chat-head"><h2>Chatbot</h2><p>Menu, allergeni, orari e consigli</p></header>
    <div class="chat-messages" id="chatMessages" aria-live="polite"></div>
    <form class="chat-form" id="chatForm"><label class="sr-only" for="chatInput">Scrivi un messaggio</label><input id="chatInput" maxlength="500" placeholder="Scrivi qui…"><button type="submit" aria-label="Invia">${icon('send',16)}</button></form><img class="powered-logo chat-powered" src="immagini/powered-by-obis.png?v=20261221d" alt="powered by OBIS">
  </section>`);
  renderChrome(); initChat(); const bt=document.getElementById('globalBackTop'); const btToggle=()=>bt.classList.toggle('show',scrollY>500); addEventListener('scroll',btToggle,{passive:true}); btToggle(); bt.onclick=()=>scrollTo({top:0,behavior:'smooth'});
}
function romeMinutes(date=new Date()){
  const parts=new Intl.DateTimeFormat('it-IT',{timeZone:'Europe/Rome',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false}).formatToParts(date);
  const get=t=>+parts.find(p=>p.type===t).value;
  return {minutes:(get('hour')%24)*60+get('minute'),seconds:get('second')};
}
function isOpenNow(date=new Date()){
  const {minutes}=romeMinutes(date);
  return SHOP.hours.some(h=>(h.ranges||[]).some(([from,to])=>minutes>=from&&minutes<to));
}
function openStatus(){
  const el=document.getElementById('openStatus'); if(!el)return;
  const update=()=>{
    const open=isOpenNow();
    el.innerHTML=`<span class="status-dot ${open?'open':''}"></span>${open?'Aperto adesso':'Chiuso adesso'}`;
    el.setAttribute('aria-label',open?'Aperto adesso, vai agli orari':'Chiuso adesso, vai agli orari');
  };
  update();
  const align=()=>setTimeout(()=>{update();setInterval(update,60000)},(60-romeMinutes().seconds)*1000);
  align();
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)update()});
}
let activeCategory=MENU[0].id, query='';
function dishCard(item,index=0){
  const img=PIZZA_IMAGES[item.name], qty=cart[item.id]||0;
  return `<li class="menu-card ${img?'':'no-photo'}" style="animation-delay:${Math.min(index,8)*40}ms">
    ${img?`<div class="dish-photo"><img src="${esc(img)}" alt="Pizza ${esc(item.name)}" loading="lazy"></div>`:''}
    <div class="dish-main"><div class="dish-name"><h4>${esc(item.name)}</h4>${item.tag?`<span class="tag ${item.tag==='18+'?'age':''}">${esc(item.tag)}</span>`:''}</div>
    ${item.desc?`<p class="dish-desc">${esc(item.desc)}</p>`:''}
    ${item.allergens.length?`<p class="allergens">Allergeni: ${esc(item.allergens.join(', '))}</p>`:''}</div>
    <div class="dish-buy"><span class="price">${item.priceFrom?'<small>da</small>':''}${euro(item.price)}</span>
    ${qty===0?`<button class="add-btn" data-add="${item.id}">Aggiungi</button>`:`<div class="qty"><button data-remove="${item.id}" aria-label="Togli un ${esc(item.name)}">${icon('minus',16)}</button><strong>${qty}</strong><button data-add="${item.id}" aria-label="Aggiungi un altro ${esc(item.name)}">${icon('plus',16)}</button></div>`}
    </div></li>`;
}
function renderMenu(resetScroll=true){
  const root=document.getElementById('menuRoot');if(!root)return;
  const q=norm(query.trim());
  const category=MENU.find(c=>c.id===activeCategory)||MENU[0];
  let sections,resultCount=0;
  if(q){
    sections=MENU.flatMap(c=>c.groups.map(g=>({key:c.id+'-'+g.label,label:g.label,note:g.note,items:c.items.filter(i=>i.group===g.label&&norm(i.name+' '+i.desc).includes(q))}))).filter(s=>s.items.length);
  }else{
    sections=category.groups.map(g=>({key:category.id+'-'+g.label,label:g.label,note:g.note,items:category.items.filter(i=>i.group===g.label)})).filter(s=>s.items.length);
  }
  resultCount=sections.reduce((n,s)=>n+s.items.length,0);
  root.innerHTML=`
    <div class="category-tabs" role="tablist" aria-label="Categorie del menu">${MENU.map(c=>`<button role="tab" aria-selected="${c.id===activeCategory&&!q}" class="${c.id===activeCategory&&!q?'active':''}" data-category="${c.id}">${esc(c.label)}</button>`).join('')}</div>
    ${!q&&category.image?`<div class="category-banner"><img src="${esc(category.image)}" alt="Foto: ${esc(category.label)} di Las Vegas"><div class="banner-shade"><h3>${esc(category.label)}</h3>${sections.length>1?`<nav class="banner-links" aria-label="Sezioni di ${esc(category.label)}">${sections.map(s=>`<a href="#sez-${esc(s.key)}">${esc(s.label)} <span>${s.items.length}</span></a>`).join('')}</nav>`:''}</div></div>`:''}
    ${q?`<p class="result-count" aria-live="polite">${resultCount===0?`Nessun risultato per “${esc(query)}”. Prova un altro nome o usa il chatbot.`:`${resultCount} risultati per “${esc(query)}”`}</p>`:''}
    <div class="menu-groups">${sections.map(s=>`<section class="menu-group" id="sez-${esc(s.key)}">${(sections.length>1||q)?`<div class="group-title"><h3>${esc(s.label)}</h3>${s.note?`<span>${esc(s.note)}</span>`:''}</div>`:''}<ul class="menu-list">${s.items.map((item,i)=>dishCard(item,i)).join('')}</ul></section>`).join('')}</div>`;
  root.querySelectorAll('[data-category]').forEach(b=>b.onclick=()=>{activeCategory=b.dataset.category;query='';document.getElementById('menuSearch').value='';const c=document.getElementById('searchClear');if(c)c.hidden=true;renderMenu();});
  root.querySelectorAll('[data-add]').forEach(b=>b.onclick=()=>setQty(b.dataset.add,(cart[b.dataset.add]||0)+1));
  root.querySelectorAll('[data-remove]').forEach(b=>b.onclick=()=>setQty(b.dataset.remove,(cart[b.dataset.remove]||0)-1));
}
function initMenu(){
  const search=document.getElementById('menuSearch');if(!search)return;
  const clear=document.getElementById('searchClear');
  const syncClear=()=>{if(clear)clear.hidden=!search.value;};
  search.addEventListener('input',()=>{query=search.value;syncClear();renderMenu(false)});
  if(clear)clear.onclick=()=>{search.value='';query='';syncClear();renderMenu(false);search.focus();};
  syncClear();
  const top=document.getElementById('backTop');
  const onScroll=()=>top.classList.toggle('show',window.scrollY>500);
  window.addEventListener('scroll',onScroll,{passive:true});onScroll();
  top.onclick=()=>window.scrollTo({top:0,behavior:'smooth'});
  renderMenu();
}
let orderMode='ritiro';
function renderOrder(){
  const root=document.getElementById('orderSummary');if(!root)return;
  const lines=cartLines(),total=cartTotal(),fee=orderMode==='consegna'?2:0;
  root.innerHTML=lines.length===0?`<p class="empty-cart">Nessun prodotto. <a href="menu.html">Vai al menu</a></p>`:
  `<ul class="cart-list">${lines.map(l=>`<li class="cart-line"><span class="cart-name"><b>${l.qty}×</b> ${esc(l.item.name)}</span><span class="qty"><button type="button" data-order-remove="${l.item.id}" aria-label="Togli un ${esc(l.item.name)}">${icon('minus',16)}</button><strong>${l.qty}</strong><button type="button" data-order-add="${l.item.id}" aria-label="Aggiungi un altro ${esc(l.item.name)}">${icon('plus',16)}</button></span><span><b>${euro(l.qty*l.item.price)}</b></span></li>`).join('')}
  ${fee?`<li><span>Consegna</span><span>${euro(fee)}</span></li>`:''}
  <li class="cart-total"><span>Totale</span><span>${euro(total+fee)}</span></li></ul>
  <button class="clear-cart" id="clearCart" type="button">Svuota carrello</button>`;
  const clear=document.getElementById('clearCart');if(clear)clear.onclick=()=>{cart={};saveCart();renderChrome();renderOrder();};root.querySelectorAll('[data-order-add]').forEach(b=>b.onclick=()=>setQty(b.dataset.orderAdd,(cart[b.dataset.orderAdd]||0)+1));root.querySelectorAll('[data-order-remove]').forEach(b=>b.onclick=()=>setQty(b.dataset.orderRemove,(cart[b.dataset.orderRemove]||0)-1));
  document.getElementById('addressField').style.display=orderMode==='consegna'?'flex':'none';
  document.querySelectorAll('[data-mode-label]').forEach(l=>l.classList.toggle('active',l.dataset.modeLabel===orderMode));
}
function initOrder(){
  const form=document.getElementById('orderForm');if(!form)return;
  form.querySelectorAll('input[name="mode"]').forEach(r=>r.onchange=()=>{orderMode=r.value;renderOrder();});
  form.onsubmit=e=>{
    e.preventDefault();
    const data=new FormData(form),name=String(data.get('name')||'').trim(),address=String(data.get('address')||'').trim(),time=String(data.get('time')||'').trim(),notes=String(data.get('notes')||'').trim();
    const lines=cartLines(),total=cartTotal(),error=document.getElementById('orderError');
    const fail=t=>{error.textContent=t};
    if(!lines.length)return fail('Il carrello è vuoto: aggiungi qualcosa dal menu.');
    if(name.length<2)return fail('Scrivi il tuo nome.');if(time&&!/^([01]\d|2[0-3]):[0-5]\d$/.test(time))return fail('Orario non valido: scrivilo come 20:15.');
    if(orderMode==='consegna'&&total<15)return fail('Per la consegna il minimo è '+euro(15)+': ti mancano '+euro(15-total)+' di prodotti, oppure scegli ritiro.');
    if(orderMode==='consegna'&&address.length<8)return fail('Scrivi indirizzo completo e citofono per la consegna.');
    error.textContent='';
    const text=[`Ciao Las Vegas! Ordine da ${name}`,'',...lines.map(l=>`${l.qty}x ${l.item.name} – ${euro(l.qty*l.item.price)}`),orderMode==='consegna'?`Consegna – ${euro(2)}`:'','',`Totale: ${euro(total+(orderMode==='consegna'?2:0))}`,orderMode==='consegna'?`Consegna a: ${address}`:'Passo a ritirare',time?`Orario: ${time}`:'',notes?`Note: ${notes}`:''].filter((l,i,a)=>l!==''||a[i-1]!=='').join('\n');
    const url=`https://wa.me/${SHOP.whatsapp}?text=${encodeURIComponent(text)}`;let link=document.getElementById('whatsappFallback');if(!link){link=document.createElement('a');link.id='whatsappFallback';link.className='btn whatsapp-fallback';link.target='_blank';link.rel='noopener noreferrer';link.textContent='Apri WhatsApp con l’ordine';error.after(link);}link.href=url;link.hidden=false;const opened=window.open(url,'_blank','noopener');if(!opened)fail('WhatsApp non si è aperto automaticamente: tocca il pulsante verde qui sotto per inviare l’ordine.');
  };
  renderOrder();
}
const ALL_ITEMS=ALL; const formatEuro=euro;

const chatNorm = (s) =>
  s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim()

const chatList = (items,max=8) =>
  items.slice(0, max).map((i) => `${i.name} (${i.priceFrom ? 'da ' : ''}${formatEuro(i.price)})`).join(', ')

function chatFindItem(q) {
  return [...ALL_ITEMS]
    .sort((a, b) => b.name.length - a.name.length)
    .find((i) => q.includes(chatNorm(i.name)))
}

function chatOpenNowText() {
  const parts = new Intl.DateTimeFormat('it-IT', {
    timeZone: 'Europe/Rome', hour: '2-digit', minute: '2-digit', hour12: false,
  }).formatToParts(new Date())
  const now = ((+parts.find((p) => p.type === 'hour').value) % 24) * 60 + +parts.find((p) => p.type === 'minute').value
  const open = (now >= 630 && now < 870) || (now >= 1050 && now < 1410)
  return open ? 'Sì, adesso siamo aperti.' : 'Adesso siamo chiusi.'
}

function chatAnswer(raw) {
  const q = chatNorm(raw)
  if (!q) return 'Scrivimi pure: posso aiutarti con menu, prezzi, allergeni, orari e consegna.'
  if (/^(ciao|buongiorno|buonasera|hey|salve)\b/.test(q))
    return 'Ciao! Sono il chatbot di Las Vegas. Pizza o kebab stasera? Posso consigliarti dal menu o dirti prezzi, ingredienti e allergeni.'

  if (/(orari|aperto|aperti|chiude|chiudete|apre|aprite|a che ora)/.test(q))
    return `${isOpenNow()?'Aperto adesso.':'Chiuso adesso.'} Orari tutti i giorni: ${SHOP.hours[0].time}.`
  if (/(consegna|domicilio|portate a casa|spedite)/.test(q))
    return 'Sì, facciamo consegna a domicilio in zona: ordine minimo 15,00 €, consegna 2,00 €. Aggiungi i prodotti dal Menu, poi vai su Ordina, scegli “consegna” e invia su WhatsApp.'
  if (/(ritiro|ritirare|asporto|passo a prendere)/.test(q))
    return 'Sì, puoi ritirare in negozio senza minimo d’ordine. Da Ordina scegli “ritiro”, scrivi nome e orario preferito, poi invia su WhatsApp.'
  if (/(dove siete|indirizzo|dove si trova|come arrivo|maps)/.test(q))
    return `Siamo in ${SHOP.address}. Telefono ${SHOP.phone}, cellulare/WhatsApp ${SHOP.mobile}.`
  if (/(telefono|chiam|contatt|whatsapp|numero)/.test(q))
    return `Puoi chiamarci al ${SHOP.phone} oppure al cellulare/WhatsApp ${SHOP.mobile}. Siamo in ${SHOP.address}.`
  if (/(ordina|ordinare|come ordino|carrello)/.test(q) && !chatFindItem(q))
    return 'Per ordinare: vai su Menu, tocca “Aggiungi” sui prodotti, poi apri Ordina, scegli ritiro o consegna e premi “Invia ordine su WhatsApp”. Il carrello resta salvato anche cambiando pagina.'

  const item = chatFindItem(q)
  if (item) {
    if (/(lattosio|latte|allerg|glutine|uova|pesce|frutta a guscio|sesamo|solfiti)/.test(q))
      return `${item.name}: ingredienti ${item.desc || 'non specificati'}. Allergeni dichiarati: ${item.allergens.join(', ') || 'nessuno dichiarato'}. Per allergie gravi o celiachia conferma sempre al telefono (${SHOP.phone}), perché possono esserci contaminazioni.`
    return `${item.name} costa ${item.priceFrom ? 'da ' : ''}${formatEuro(item.price)}. Ingredienti: ${item.desc || 'non specificati'}. Allergeni dichiarati: ${item.allergens.join(', ') || 'nessuno dichiarato'}.`
  }

  if (/(senza glutine|celiach|gluten free)/.test(q))
    return 'Nel menu non risultano pizze senza glutine dichiarate e in pizzeria ci possono essere contaminazioni. Per celiachia chiama il locale prima di ordinare: 02 9318 0189.'
  if (/(senza latte|senza lattosio|intolleranza al latte)/.test(q)) {
    const items = ALL_ITEMS.filter((i) => !i.allergens.includes('latte') && i.group !== 'Bibite')
    return `Tra le opzioni senza latte dichiarato trovi: ${chatList(items)}. Per intolleranze/allergie conferma sempre al banco o al telefono.`
  }
  if (/(vegetarian|veg|senza carne)/.test(q)) {
    const items = ALL_ITEMS.filter((i) => i.tag === 'Veg')
    return `Opzioni vegetariane: ${chatList(items, 10)}. Se vuoi, chiedimi anche “pizza leggera” o “pizza con funghi”.`
  }
  if (/(piccante|piccanti|diavola|nduja|spicy)/.test(q)) {
    const items = ALL_ITEMS.filter((i) => i.tag === 'Piccante' || /piccante|nduja/i.test(i.desc))
    return `Se vuoi piccante: ${chatList(items)}. La più diretta è la Diavola con salame piccante.`
  }
  if (/(leggera|leggero|dieta|poche calorie)/.test(q))
    return 'Per qualcosa di più leggero ti consiglio Marinara (4,00 €, senza mozzarella), Ortolana (7,00 €, verdure alla griglia) o Bufalina (7,00 €, bufala e pomodorini).'
  if (/(consigli|stasera|cosa prendo|cosa mangio|indeciso|indecisa|specialita|specialità|piu ordinat|più ordinat)/.test(q))
    return 'Stasera ti consiglio Pizza Kebab (7,00 €) se vuoi qualcosa di deciso, Las Vegas (7,00 €) con crudo, rucola e grana, Margherita (5,00 €) classica, oppure Panino Kebab (5,00 €).'
  if (/(kebab)/.test(q)) {
    const items = ALL_ITEMS.filter((i) => /kebab/i.test(i.name))
    return `Kebab nel menu: ${chatList(items)}. Il Panino Kebab costa 5,00 € ed è tra i più ordinati.`
  }
  if (/(famigliar|famiglia|per 4|quattro persone|grande)/.test(q)) {
    const items = ALL_ITEMS.filter((i) => i.group === 'Pizze famigliari')
    return `Pizze famigliari per 4 persone: ${chatList(items)}.`
  }
  if (/(econom|spendere poco|prezzo basso|meno caro|offerta|menu conveniente|menù conveniente)/.test(q))
    return 'Per spendere poco: Marinara 4,00 €, Margherita 5,00 €, Panino Kebab 5,00 €, oppure Menù Margherita 7,50 € con pizza, patatine e bibita.'
  if (/(birra|vino|bibita|bevande|da bere|coca|fanta|acqua)/.test(q)) {
    const items = ALL_ITEMS.filter((i) => ['Bibite', 'Birre', 'Vini'].includes(i.group))
    return `Bevande: ${chatList(items, 12)}. Birra e vino solo per maggiorenni.`
  }

  // Ricerca per ingrediente/parole utili, es. "pizza con funghi", "avete speck?"
  const stop = new Set(['avete','pizza','pizze','con','senza','vorrei','voglio','una','uno','un','il','la','lo','le','gli','di','da','per','che','costa','prezzo','ingredienti','allergeni','dimmi','sulla','sul','nel','nella','mi','ti','si','e','a','o'])
  const words = q.split(' ').filter((w) => w.length > 2 && !stop.has(w))
  if (words.length) {
    const scored = ALL_ITEMS.map((i) => {
      const hay = chatNorm(`${i.name} ${i.desc} ${i.group} ${i.tag ?? ''}`)
      return { i, score: words.filter((w) => hay.includes(w)).length }
    }).filter((x) => x.score > 0).sort((a, b) => b.score - a.score)
    if (scored.length) return `Nel menu trovi: ${chatList(scored.map((x) => x.i), 8)}. Vuoi ingredienti o allergeni di una di queste?`
  }

  return 'Posso aiutarti con menu, prezzi, ingredienti, allergeni, orari, ritiro e consegna. Prova: “pizza con funghi”, “quanto costa la Margherita?”, “avete piatti vegetariani?” o “fate consegna?”.'
}

function initChat(){
  const toggle=document.getElementById('chatToggle'),panel=document.getElementById('obisChat'),messages=document.getElementById('chatMessages'),form=document.getElementById('chatForm'),input=document.getElementById('chatInput');
  const add=(role,text)=>{const d=document.createElement('div');d.className='bubble '+role;d.textContent=text;messages.appendChild(d);messages.scrollTop=messages.scrollHeight;};
  add('assistant','Ciao! Sono il chatbot di Las Vegas. Pizza o kebab stasera? Chiedimi pure di ingredienti e allergeni.');
  const sug=document.createElement('div');sug.className='suggestions';
  ['Cosa mi consigli stasera?','Avete piatti vegetariani?','La pizza Kebab ha lattosio?','Fate consegna?'].forEach(t=>{const b=document.createElement('button');b.type='button';b.textContent=t;b.onclick=()=>send(t);sug.appendChild(b);});
  messages.appendChild(sug);
  function send(text){const t=text.trim().slice(0,500);if(!t)return;sug.remove();add('user',t);input.value='';setTimeout(()=>add('assistant',chatAnswer(t)),250);}
  toggle.onclick=()=>{const open=panel.classList.toggle('open');toggle.setAttribute('aria-expanded',open);toggle.innerHTML=open?icon('x',20)+' Chiudi':icon('message',20)+' Chatbot';if(open)input.focus();};
  form.onsubmit=e=>{e.preventDefault();send(input.value);};
}
let __lvInit=false;function initAll(){if(__lvInit)return;__lvInit=true;chrome();openStatus();initMenu();initOrder();}document.addEventListener('DOMContentLoaded',initAll);if(document.readyState!=='loading')initAll();
})();
