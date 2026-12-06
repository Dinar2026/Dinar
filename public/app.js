import { calculatePayroll } from "./payroll.js";
const $=id=>document.getElementById(id);
const money=n=>new Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR'}).format(n);
const numericValue=value=>{const normalized=String(value??'').trim().replace(',', '.');const parsed=Number.parseFloat(normalized);return Number.isFinite(parsed)?parsed:0;};
// Los campos del desglose son type=number y requieren punto decimal en su value.
// No usar formato es-ES aquí: una coma invalida el input y rompe el cálculo.
const inputAmount=n=>{const value=Number(n);return Number.isFinite(value)?String(Number(value.toFixed(2))):'0';};
const ids=['fixed','variable','bonus','inKind','payments','contract','group','family','children','age','year'];
let lock=false,timer;
function showTab(t){$('mainPanel').classList.toggle('hidden',t!=='main');$('advancedPanel').classList.toggle('hidden',t!=='advanced');document.querySelectorAll('.tab').forEach(b=>b.classList.toggle('active',b.dataset.tab===t));}
function payload(){return Object.fromEntries(ids.map(id=>[id,$(id).value]));}
function calculate(){
 const p=payload();
 try{
  const d=calculatePayroll(p);
  $('headerYear').textContent=`ESPAÑA · ${d.year}`;$('grossYear').textContent=String(d.year);
  $('netAnnual').textContent=money(d.estimatedNetCashAnnual);$('netMonthly').textContent=money(d.estimatedNetCashMonthlyAverage);
  $('ordinaryPaymentRow').classList.toggle('hidden',Number(p.payments)!==14);
  $('grossOut').textContent=money(d.grossAnnual);$('ssOut').textContent='− '+money(d.ssAnnual);
  $('taxOut').textContent='− '+money(d.withholdingAnnual);$('netOut').textContent=money(d.estimatedNetCashAnnual);
  $('rateOut').textContent=`(${d.withholdingRate.toLocaleString('es-ES',{maximumFractionDigits:2})} %)`;
  $('perPayment').textContent=money(d.estimatedNetCashPerOrdinaryPayment);
  $('status').textContent='IRPF estimado automáticamente. No es un resultado oficial AEAT.';
 }catch(e){$('netAnnual').textContent='—';$('netMonthly').textContent='—';$('status').textContent=e.message;}
}
function schedule(){clearTimeout(timer);timer=setTimeout(calculate,120);}
function syncBreakdown(){if(lock)return;lock=true;const total=['fixed','variable','bonus','inKind'].reduce((s,id)=>s+Math.max(0,numericValue($(id).value)),0);$('gross').value=inputAmount(total);lock=false;schedule();}
function normalizeGrossSeparator(){const field=$('gross');const start=field.selectionStart;const end=field.selectionEnd;const before=field.value;const after=before.replace(/\./g,',');if(after!==before){const delta=after.length-before.length;field.value=after;field.setSelectionRange(start+delta,end+delta);}}
function syncGross(){if(lock)return;lock=true;const rest=['variable','bonus','inKind'].reduce((s,id)=>s+Math.max(0,numericValue($(id).value)),0);const g=Math.max(0,numericValue($('gross').value));$('fixed').value=inputAmount(Math.max(0,g-rest));if(g<rest)$('gross').value=inputAmount(rest).replace('.',',');lock=false;schedule();}
['fixed','variable','bonus','inKind'].forEach(id=>$(id).addEventListener('input',syncBreakdown));
$('gross').addEventListener('input',()=>{normalizeGrossSeparator();syncGross();});
['payments','contract','group','family','children','age','year'].forEach(id=>$(id).addEventListener('change',schedule));
document.querySelectorAll('.tab').forEach(b=>b.addEventListener('click',()=>showTab(b.dataset.tab)));
$('settingsBtn').addEventListener('click',()=>showTab('advanced'));$('backBtn').addEventListener('click',()=>showTab('main'));
calculate();
