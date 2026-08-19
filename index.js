
const LS_KEY_R = 'ganpati_receipts_v1';
const LS_KEY_E = 'ganpati_expenses_v1';
const LS_KEY_NAME = 'ganpati_mandal_name_v1';

function loadData(key){
  try{
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : [];
  }catch(e){ return []; }
}
function saveData(key, data){
  localStorage.setItem(key, JSON.stringify(data));
}

let receipts = loadData(LS_KEY_R);
let expenses = loadData(LS_KEY_E);

// ---- Mandal name persistence ----
const mandalNameInput = document.getElementById('mandalName');
const savedName = localStorage.getItem(LS_KEY_NAME);
//if(savedName) mandalNameInput.value = savedName;//
mandalNameInput.addEventListener('input', () => {
  localStorage.setItem(LS_KEY_NAME, mandalNameInput.value);
});

// ---- Tabs ----
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('tab-receipts').style.display = btn.dataset.tab === 'receipts' ? '' : 'none';
    document.getElementById('tab-expenses').style.display = btn.dataset.tab === 'expenses' ? '' : 'none';
  });
});

function todayStr(){
  const d = new Date();
  return d.toISOString().slice(0,10);
}
function fmtDate(iso){
  if(!iso) return '';
  const [y,m,d] = iso.split('-');
  return `${d}/${m}/${y}`;
}
function fmtMoney(n){
  return '₹' + Number(n).toLocaleString('en-IN');
}
function nextReceiptNo(){
  return String(receipts.length + 1).padStart(4, '0');
}

// ---- init date fields ----
document.getElementById('r_date').value = todayStr();
document.getElementById('e_date').value = todayStr();
document.getElementById('r_no').value = nextReceiptNo();

// =========== RECEIPTS ===========
function resetReceiptForm(){
  document.getElementById('r_date').value = todayStr();
  document.getElementById('r_no').value = nextReceiptNo();
  document.getElementById('r_name').value = '';
  document.getElementById('r_phone').value = '';
  document.getElementById('r_address').value = '';
  document.getElementById('r_amount').value = '';
  document.getElementById('r_mode').value = 'रोख (Cash)';
  document.getElementById('r_note').value = '';
}


function saveReceipt(){
  const name = document.getElementById('r_name').value.trim();
  const amount = parseFloat(document.getElementById('r_amount').value);
  if(!name){ alert('कृपया देणगीदाराचे नाव टाका.'); return; }
  if(!amount || amount <= 0){ alert('कृपया योग्य रक्कम टाका.'); return; }

  const entry = {
    id: Date.now(),
    no: document.getElementById('r_no').value,
    date: document.getElementById('r_date').value || todayStr(),
    name: name,
    phone: document.getElementById('r_phone').value.trim(),
    address: document.getElementById('r_address').value.trim(),
    amount: amount,
    mode: document.getElementById('r_mode').value,
    note: document.getElementById('r_note').value.trim()
  };
  receipts.push(entry);
  saveData(LS_KEY_R, receipts);
  renderReceipts();
  renderSummary();
  showReceiptPreview(entry);
  resetReceiptForm();
}

function deleteReceipt(id){
  if(!confirm('ही पावती नोंद काढून टाकायची आहे का?')) return;
  receipts = receipts.filter(r => r.id !== id);
  saveData(LS_KEY_R, receipts);
  renderReceipts();
  renderSummary();
}

function renderReceipts(){
  const body = document.getElementById('receiptsBody');
  const q = (document.getElementById('searchIn').value || '').toLowerCase();
  const filtered = receipts.filter(r =>
    r.name.toLowerCase().includes(q) || r.no.includes(q)
  ).slice().reverse();

  if(filtered.length === 0){
    body.innerHTML = `<tr class="empty-row"><td colspan="6">अजून कोणतीही पावती नोंदवलेली नाही 🙏</td></tr>`;
    return;
  }

  body.innerHTML = filtered.map(r => `
    <tr>
      <td>#${r.no}</td>
      <td>${fmtDate(r.date)}</td>
      <td>${escapeHtml(r.name)}${r.phone ? '<br><span style="color:var(--ink-soft);font-size:11.5px;">'+escapeHtml(r.phone)+'</span>' : ''}</td>
      <td>${r.mode}</td>
      <td class="amt-in">${fmtMoney(r.amount)}</td>
      <td>
        <button class="del-btn" title="प्रिंट पहा" onclick='showReceiptPreview(${JSON.stringify(r)})' style="color:var(--vermilion-dark);">🧾</button>
        <button class="del-btn" title="काढून टाका" onclick="deleteReceipt(${r.id})">🗑️</button>
      </td>
    </tr>
  `).join('');
}

function showReceiptPreview(entry){
  const html = `
    <div class="receipt-head">
      <div>
        <div class="receipt-title">${escapeHtml(mandalNameInput.value || 'गणेश मंडळ')}</div>
        <div style="font-size:11px; color:var(--ink-soft);">वर्गणी पावती</div>
      </div>
      <div class="receipt-no">क्र. #${entry.no}</div>
    </div>
    <div class="receipt-row"><span class="k">दिनांक</span><span>${fmtDate(entry.date)}</span></div>
    <div class="receipt-row"><span class="k">देणगीदाराचे नाव</span><span>${escapeHtml(entry.name)}</span></div>
    ${entry.phone ? `<div class="receipt-row"><span class="k">मोबाईल</span><span>${escapeHtml(entry.phone)}</span></div>` : ''}
    ${entry.address ? `<div class="receipt-row"><span class="k">पत्ता</span><span>${escapeHtml(entry.address)}</span></div>` : ''}
    <div class="receipt-row"><span class="k">पद्धत</span><span>${entry.mode}</span></div>
    ${entry.note ? `<div class="receipt-row"><span class="k">शेरा</span><span>${escapeHtml(entry.note)}</span></div>` : ''}
    <div class="receipt-amt">${fmtMoney(entry.amount)}</div>
    <div class="receipt-perforation">✂ - - - - - - - - - - - - - - - - - - - - - - - - - - - - ✂</div>
    <div style="text-align:center; font-size:13px; color:var(--ink-soft);">गणपती बाप्पा मोरया 🙏<br>आपल्या योगदानाबद्दल धन्यवाद!</div>
  `;
  document.getElementById('receiptPreview').innerHTML = html;
  document.getElementById('receiptModal').classList.add('show');
}
function closeReceiptModal(){
  document.getElementById('receiptModal').classList.remove('show');
}

// =========== EXPENSES ===========
function resetExpenseForm(){
  document.getElementById('e_date').value = todayStr();
  document.getElementById('e_category').value = 'सजावट / डेकोरेशन';
  document.getElementById('e_desc').value = '';
  document.getElementById('e_amount').value = '';
  document.getElementById('e_paidby').value = '';
}

function saveExpense(){
  const desc = document.getElementById('e_desc').value.trim();
  const amount = parseFloat(document.getElementById('e_amount').value);
  if(!desc){ alert('कृपया तपशील टाका.'); return; }
  if(!amount || amount <= 0){ alert('कृपया योग्य रक्कम टाका.'); return; }

  const entry = {
    id: Date.now(),
    date: document.getElementById('e_date').value || todayStr(),
    category: document.getElementById('e_category').value,
    desc: desc,
    amount: amount,
    paidby: document.getElementById('e_paidby').value.trim()
  };
  expenses.push(entry);
  saveData(LS_KEY_E, expenses);
  renderExpenses();
  renderSummary();
  resetExpenseForm();
}

function deleteExpense(id){
  if(!confirm('हा खर्च नोंद काढून टाकायचा आहे का?')) return;
  expenses = expenses.filter(e => e.id !== id);
  saveData(LS_KEY_E, expenses);
  renderExpenses();
  renderSummary();
}

function renderExpenses(){
  const body = document.getElementById('expensesBody');
  const q = (document.getElementById('searchOut').value || '').toLowerCase();
  const filtered = expenses.filter(e =>
    e.desc.toLowerCase().includes(q) || e.category.toLowerCase().includes(q)
  ).slice().reverse();

  if(filtered.length === 0){
    body.innerHTML = `<tr class="empty-row"><td colspan="5">अजून कोणताही खर्च नोंदवलेला नाही</td></tr>`;
    return;
  }

  body.innerHTML = filtered.map(e => `
    <tr>
      <td>${fmtDate(e.date)}</td>
      <td>${escapeHtml(e.category)}</td>
      <td>${escapeHtml(e.desc)}${e.paidby ? '<br><span style="color:var(--ink-soft);font-size:11.5px;">दिले: '+escapeHtml(e.paidby)+'</span>' : ''}</td>
      <td class="amt-out">${fmtMoney(e.amount)}</td>
      <td><button class="del-btn" title="काढून टाका" onclick="deleteExpense(${e.id})">🗑️</button></td>
    </tr>
  `).join('');
}

// =========== SUMMARY ===========
function renderSummary(){
  const totalIn = receipts.reduce((s,r) => s + Number(r.amount), 0);
  const totalOut = expenses.reduce((s,e) => s + Number(e.amount), 0);
  const today = todayStr();
  const todayIn = receipts.filter(r => r.date === today).reduce((s,r) => s + Number(r.amount), 0);
  const todayOut = expenses.filter(e => e.date === today).reduce((s,e) => s + Number(e.amount), 0);

  document.getElementById('totalIn').textContent = fmtMoney(totalIn);
  document.getElementById('countIn').textContent = receipts.length;
  document.getElementById('todayIn').textContent = fmtMoney(todayIn);

  document.getElementById('totalOut').textContent = fmtMoney(totalOut);
  document.getElementById('netBalance').textContent = fmtMoney(totalIn - totalOut);
  document.getElementById('todayOut').textContent = fmtMoney(todayOut);
}

function escapeHtml(str){
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

// close modal on backdrop click
document.getElementById('receiptModal').addEventListener('click', (e) => {
  if(e.target.id === 'receiptModal') closeReceiptModal();
});

// initial render
renderReceipts();
renderExpenses();
renderSummary();