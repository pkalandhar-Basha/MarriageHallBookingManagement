const API='/api/v1/hall-bookings';
const $=id=>document.getElementById(id);
const form=$('bookingFormElement');
let allRows=[];
function showAlert(message,type='success'){const b=$('alertBox');b.className=`alert alert-${type}`;b.textContent=message;}
function clearAlert(){const b=$('alertBox');b.className='alert d-none';b.textContent='';}
function esc(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
async function api(url,options={}){const r=await fetch(url,{...options,headers:{'Content-Type':'application/json',...(options.headers||{})}});if(r.status===204)return null;const data=await r.json().catch(()=>({}));if(!r.ok)throw new Error(data.message||data.detail||`Request failed (${r.status})`);return data;}
function statusBadge(s){const c=s==='CONFIRMED'?'success':s==='PENDING'?'warning':'secondary';return `<span class="badge text-bg-${c} status-badge">${esc(s)}</span>`;}
function money(v){return '₹'+Number(v||0).toLocaleString('en-IN',{minimumFractionDigits:0,maximumFractionDigits:2});}
function render(rows){
 allRows=rows;
 $('totalBookings').textContent=rows.length;
 $('confirmedBookings').textContent=rows.filter(x=>x.bookingStatus==='CONFIRMED').length;
 $('pendingBookings').textContent=rows.filter(x=>x.bookingStatus==='PENDING').length;
 const q=$('searchInput').value.trim().toLowerCase();
 const shown=rows.filter(x=>!q||String(x.customerName||'').toLowerCase().includes(q)||String(x.hallName||'').toLowerCase().includes(q));
 $('recordCount').textContent=`${shown.length} record${shown.length===1?'':'s'}`;
 $('bookingRows').innerHTML=shown.length?shown.map(b=>`<tr>
 <td>${b.bookingId}</td><td>${esc(b.customerName)}</td><td>${esc(b.hallName)}</td><td>${esc(b.eventDate)}</td>
 <td>${b.hallCapacity}</td><td>${money(b.rentAmount)}</td><td>${statusBadge(b.bookingStatus)}</td>
 <td class="text-nowrap"><button class="btn btn-sm btn-outline-secondary me-1" data-edit="${b.bookingId}">Edit</button><button class="btn btn-sm btn-outline-danger" data-delete="${b.bookingId}">Delete</button></td></tr>`).join(''):'<tr><td colspan="8" class="text-center text-muted py-4">No bookings found.</td></tr>';
}
async function loadAll(){clearAlert();try{render(await api(API));}catch(e){showAlert(e.message,'danger');$('bookingRows').innerHTML='<tr><td colspan="8" class="text-center text-muted py-4">Could not load bookings. Check that the Spring Boot server is running.</td></tr>';}}
function resetForm(){form.reset();$('bookingId').value='';$('formHeading').textContent='Create a new booking';$('bookingStatus').value='PENDING';}
if(form){
 form.addEventListener('submit',async e=>{
  e.preventDefault();clearAlert();
  const payload={customerName:$('customerName').value.trim(),hallName:$('hallName').value.trim(),eventDate:$('eventDate').value,hallCapacity:Number($('hallCapacity').value),rentAmount:Number($('rentAmount').value),bookingStatus:$('bookingStatus').value};
  if(!payload.customerName||!payload.hallName||!payload.eventDate||payload.hallCapacity<51||payload.rentAmount<=0){showAlert('Complete all required fields. Capacity must be at least 51 and rent must be greater than zero.','warning');return;}
  const id=$('bookingId').value;
  try{await api(id?`${API}/${id}`:API,{method:id?'PUT':'POST',body:JSON.stringify(payload)});showAlert(id?'Booking updated successfully.':'Booking created successfully.');resetForm();await loadAll();}
  catch(err){showAlert(err.message,'danger');}
 });
 $('bookingRows').addEventListener('click',async e=>{
  const edit=e.target.dataset.edit,del=e.target.dataset.delete;
  if(edit){try{const b=await api(`${API}/${edit}`);$('bookingId').value=b.bookingId;$('customerName').value=b.customerName;$('hallName').value=b.hallName;$('eventDate').value=b.eventDate;$('hallCapacity').value=b.hallCapacity;$('rentAmount').value=b.rentAmount;$('bookingStatus').value=b.bookingStatus;$('formHeading').textContent=`Edit booking #${b.bookingId}`;document.querySelector('#bookingForm').scrollIntoView({behavior:'smooth'});}catch(err){showAlert(err.message,'danger');}}
  if(del&&confirm(`Delete booking #${del}? This cannot be undone.`)){try{await api(`${API}/${del}`,{method:'DELETE'});showAlert('Booking deleted.');await loadAll();}catch(err){showAlert(err.message,'danger');}}
 });
 $('resetBtn').addEventListener('click',resetForm);
 $('allBtn').addEventListener('click',()=>{ $('startDate').value='';$('endDate').value='';$('minCapacity').value='51';$('statusFilter').value='';$('searchInput').value='';loadAll();});
 $('refreshBtn')?.addEventListener('click',loadAll);
 $('searchInput').addEventListener('input',()=>render(allRows));
 $('dateReportBtn').addEventListener('click',async()=>{const s=$('startDate').value,e=$('endDate').value;if(!s||!e||e<s){showAlert('Choose a valid start date and end date.','warning');return;}try{render(await api(`${API}/reports/dates?start=${encodeURIComponent(s)}&end=${encodeURIComponent(e)}`));clearAlert();}catch(x){showAlert(x.message,'danger');}});
 $('capacityReportBtn').addEventListener('click',async()=>{const n=Number($('minCapacity').value);if(!n||n<51){showAlert('Minimum capacity must be at least 51.','warning');return;}try{render(await api(`${API}/reports/capacity?minCapacity=${n}`));clearAlert();}catch(x){showAlert(x.message,'danger');}});
 $('statusReportBtn').addEventListener('click',async()=>{const s=$('statusFilter').value;if(!s){showAlert('Choose a booking status.','warning');return;}try{render(await api(`${API}/reports/status?status=${s}`));clearAlert();}catch(x){showAlert(x.message,'danger');}});
 const localToday=new Date();localToday.setMinutes(localToday.getMinutes()-localToday.getTimezoneOffset());$('eventDate').min=localToday.toISOString().slice(0,10);
 loadAll();
}
