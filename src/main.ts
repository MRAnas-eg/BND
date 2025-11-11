
const DEFAULT_RANKS = [
  { id: 'r1', name: 'Member', price: '$2', perks: ['Custom chat color', 'Small tag'] },
  { id: 'r2', name: 'VIP', price: '$5', perks: ['Priority queue', 'Extra cosmetics'] },
  { id: 'r3', name: 'MVP', price: '$12', perks: ['Pets', 'Extra homes'] },
  { id: 'r4', name: 'Legend', price: '$25', perks: ['Unique effects', 'Exclusive role'] },
];
const STORAGE_KEY = 'bn_shop_v3_items';
const PAYMENT_KEY = 'bn_shop_v3_payment';
const RECEIVER_KEY = 'bn_shop_v3_receiver';
const ADMIN_PASS = 'roundowner10@';

function el(sel: string): HTMLElement | null { return document.querySelector(sel); }
function genId(): string { return 'r' + Math.random().toString(36).slice(2,9); }

function loadShop() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if(!raw) { localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_RANKS)); return JSON.parse(JSON.stringify(DEFAULT_RANKS)); }
  try { return JSON.parse(raw); } catch { localStorage.removeItem(STORAGE_KEY); return JSON.parse(JSON.stringify(DEFAULT_RANKS)); }
}
function saveShop(items: any[]) { localStorage.setItem(STORAGE_KEY, JSON.stringify(items)); }
function getPayment() { return localStorage.getItem(PAYMENT_KEY) === 'real' ? 'real' : 'credits'; }
function setPayment(m: 'real' | 'credits') { localStorage.setItem(PAYMENT_KEY,m); const cp = el('#currentPayment'); if(cp) cp.textContent = m === 'real' ? 'Real Money' : 'Credits'; }
function getReceiver() { return localStorage.getItem(RECEIVER_KEY) || 'Not set'; }
function setReceiver(name: string) { localStorage.setItem(RECEIVER_KEY,name); const r = el('#receiverUser'); if(r) r.textContent = name; }

// render shop on shop.html
function renderShopPage() {
  const container = el('#shopCards') as HTMLElement;
  if(!container) return;
  const items = loadShop();
  container.innerHTML = '';
  if(items.length === 0) { container.innerHTML = '<div class="muted">No items in shop.</div>'; return; }
  const payment = getPayment();
  items.forEach((it: any) => {
    const card = document.createElement('div');
    card.className = 'card';
    const buyLabel = payment === 'real' ? 'Buy (Real Money)' : 'Buy with Credits';
    card.innerHTML = `<h4>${it.name} <span style="float:right;font-weight:600">${it.price}</span></h4><p>${it.perks.join(' · ')}</p><div class="buy-row"><button data-info='${it.id}' class='btn'>Info</button> <button data-buy='${it.id}' class='btn primary'>${buyLabel}</button></div>`;
    container.appendChild(card);
  });
}

// owner.html logic
function setupOwnerPage() {
  const ownerPass = el('#ownerPass') as HTMLInputElement;
  if(!ownerPass) return;
  const ownerMsg = el('#ownerMsg') as HTMLElement;
  const ownerLoginBlock = el('#ownerLoginBlock') as HTMLElement;
  const ownerPanelBlock = el('#ownerPanelBlock') as HTMLElement;
  const paymentMode = el('#paymentMode') as HTMLSelectElement;
  const receiverInput = el('#receiverInput') as HTMLInputElement;
  const adminList = el('#adminList') as HTMLElement;
  const adminForm = el('#adminForm') as HTMLFormElement;
  const adminClear = el('#adminClear') as HTMLButtonElement;

  paymentMode.value = getPayment();
  receiverInput.value = getReceiver() === 'Not set' ? '' : getReceiver();

  function refreshAdmin() {
    adminList.innerHTML = '';
    const items = loadShop();
    if(items.length === 0) { adminList.innerHTML = '<div class="muted">(no items)</div>'; return; }
    items.forEach((it: any) => {
      const row = document.createElement('div');
      row.className = 'admin-item';
      row.innerHTML = `<div><strong>${it.name}</strong> — ${it.price}<div class='muted' style='font-size:12px'>${it.perks.join(', ')}</div></div>
        <div style='display:flex;gap:6px;align-items:center'><button data-edit='${it.id}'>Edit</button> <button data-delete='${it.id}'>Delete</button></div>`;
      adminList.appendChild(row);
    });
    adminList.querySelectorAll('button').forEach(b => {
      const edit = b.getAttribute('data-edit');
      const del = b.getAttribute('data-delete');
      if(edit) b.addEventListener('click', () => {
        const items = loadShop(); const item = items.find((x:any)=>x.id===edit); if(!item) return;
        (el('input[name="name"]') as HTMLInputElement).value = item.name;
        (el('input[name="price"]') as HTMLInputElement).value = item.price;
        (el('input[name="perks"]') as HTMLInputElement).value = item.perks.join(', ');
        saveShop(items.filter((x:any)=>x.id!==edit));
        refreshAdmin(); renderShopPage();
      });
      if(del) b.addEventListener('click', () => {
        const items = loadShop(); saveShop(items.filter((x:any)=>x.id!==del)); refreshAdmin(); renderShopPage();
      });
    });
  }
  refreshAdmin();

  el('#ownerLoginBtn')!.addEventListener('click', ()=> {
    if(ownerPass.value === ADMIN_PASS) { ownerLoginBlock.style.display='none'; ownerPanelBlock.style.display='block'; ownerMsg.textContent=''; }
    else ownerMsg.textContent = 'Incorrect password.';
  });

  paymentMode.addEventListener('change', ()=>{ setPayment(paymentMode.value as any); renderShopPage(); });
  receiverInput.addEventListener('change', ()=>{ setReceiver(receiverInput.value.trim()||'Not set'); });

  adminForm.addEventListener('submit', (e)=>{
    e.preventDefault();
    const fd = new FormData(adminForm);
    const name = (fd.get('name')||'').toString().trim();
    const price = (fd.get('price')||'').toString().trim();
    const perks = (fd.get('perks')||'').toString().split(',').map(s=>s.trim()).filter(Boolean);
    if(!name) return;
    const items = loadShop(); items.push({ id: genId(), name, price, perks }); saveShop(items); adminForm.reset(); refreshAdmin(); renderShopPage();
  });

  adminClear.addEventListener('click', ()=>{ adminForm.reset(); });
}

// buy/info actions for shop page
document.addEventListener('click', (e) => {
  const target = e.target as HTMLElement;
  if(!target) return;
  const buy = target.getAttribute && target.getAttribute('data-buy');
  const info = target.getAttribute && target.getAttribute('data-info');
  if(info){ const it = loadShop().find((x:any)=>x.id===info); if(it) alert(it.name + ' perks:\n- ' + it.perks.join('\n- ')); }
  if(buy){ const it = loadShop().find((x:any)=>x.id===buy); if(!it) return; if(getPayment() === 'real') alert(`To purchase ${it.name} (${it.price}) — use PayPal/Discord (demo).`); else alert(`To purchase ${it.name} with credits — contact staff. Receiver: ${getReceiver()}`); }
});

// dev form
function setupDevPage() {
  const form = el('#devForm') as HTMLFormElement; if(!form) return;
  const msg = el('#devMsg') as HTMLElement;
  const dl = el('#downloadJson') as HTMLButtonElement;
  form.addEventListener('submit', (e)=>{ e.preventDefault(); msg.textContent = 'Application submitted — staff will contact you on Discord if selected.'; });
  if(dl) dl.addEventListener('click', ()=>{ const fd = new FormData(form); const data = { name: fd.get('name')?.toString()||'', role: fd.get('role')?.toString()||'', experience: fd.get('experience')?.toString()||'', savedAt: new Date().toISOString() }; const blob = new Blob([JSON.stringify(data,null,2)],{type:'application/json'}); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = 'bn-dev-application.json'; a.click(); URL.revokeObjectURL(url); });
}

// init per page
document.addEventListener('DOMContentLoaded', ()=>{
  renderShopPage();
  setupOwnerPage();
  setupDevPage();
  const pay = document.querySelector('#currentPayment') as HTMLElement; if(pay) pay.textContent = getPayment() === 'real' ? 'Real Money' : 'Credits';
  const recv = document.querySelector('#receiverUser') as HTMLElement; if(recv) recv.textContent = getReceiver();
});
