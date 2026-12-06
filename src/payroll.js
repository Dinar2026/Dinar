// DINAR 2026 — simulador orientativo. No es el algoritmo oficial AEAT.
const round2 = n => Math.round((n + Number.EPSILON) * 100) / 100;
const nval = (v, name, fallback=0) => {
  const n = v === undefined || v === '' ? fallback : Number(v);
  if (!Number.isFinite(n) || n < 0) throw new Error(`${name}: introduce un importe válido igual o superior a cero.`);
  return n;
};
const SS = {
  max:5101.20,
  min:{1:1989.30,2:1649.70,3:1435.20,4:1424.40,5:1424.40,6:1424.40,7:1424.40,8:1424.40,9:1424.40,10:1424.40,11:1424.40},
  cc:.047, mei:.0015, unemploymentIndef:.0155, unemploymentTemp:.016, training:.001
};
// Escala conjunta orientativa utilizada para estimar la retención. No sustituye
// las tablas, mínimos, reducciones y validaciones del algoritmo AEAT completo.
const BANDS = [
  {limit:12450, rate:.19},
  {limit:20200, rate:.24},
  {limit:35200, rate:.30},
  {limit:60000, rate:.37},
  {limit:300000, rate:.45},
  {limit:Infinity, rate:.47}
];
function progressiveTax(base) {
  let prev=0, tax=0;
  for (const b of BANDS) {
    const part=Math.max(0,Math.min(base,b.limit)-prev);
    tax+=part*b.rate;
    if(base<=b.limit) break;
    prev=b.limit;
  }
  return tax;
}
function solidarity(monthly) {
  let total=0;
  for (const t of [{a:5101.20,b:5611.32,r:.0019},{a:5611.32,b:7651.80,r:.0021},{a:7651.80,b:Infinity,r:.0024}]) {
    const low=Math.max(t.a,5101.20), high=Math.min(monthly,t.b);
    if(high>low) total+=(high-low)*t.r;
  }
  return round2(total);
}
export function calculatePayroll(input={}) {
  const fixed=nval(input.fixed,'Salario fijo');
  const variable=nval(input.variable,'Variable');
  const bonus=nval(input.bonus,'Bonus');
  const inKind=nval(input.inKind,'Retribución en especie');
  const gross=round2(fixed+variable+bonus+inKind);
  if(gross<=0) throw new Error('Introduce un salario bruto anual superior a cero.');
  const payments=Number(input.payments??12);
  if(![12,14].includes(payments)) throw new Error('Elige 12 o 14 pagas.');
  const contract=input.contract==='temporary'?'temporary':'indefinite';
  const group=Number(input.group||4);
  if(!Number.isInteger(group)||group<1||group>11) throw new Error('Grupo de cotización no válido.');
  const rawBase=gross/12;
  const base=round2(Math.min(SS.max,Math.max(SS.min[group],rawBase)));
  const unemp=contract==='temporary'?SS.unemploymentTemp:SS.unemploymentIndef;
  const rate=SS.cc+SS.mei+unemp+SS.training;
  const ssParts={
    contingenciasComunes:round2(base*SS.cc),
    mei:round2(base*SS.mei),
    desempleo:round2(base*unemp),
    formacion:round2(base*SS.training),
    solidaridad:solidarity(rawBase)
  };
  const ssMonthly=round2(Object.values(ssParts).reduce((a,b)=>a+b,0));
  const ssAnnual=round2(ssMonthly*12);

  // Estimación de retención con supuesto general: trabajador activo,
  // situación familiar 3, menor de 65 años, sin discapacidad ni descendientes.
  // Se calcula una cuota orientativa y se anualiza; no es el algoritmo AEAT.
  const family=String(input.family||'3');
  const children=Math.max(0,Math.min(10,Math.floor(nval(input.children,'Número de descendientes'))));
  const age=Number(input.age||36);
  const personalMinimum=5550 + (age>=75?2550:age>=65?1150:0);
  const childMinimums=[2400,2700,4000,4500];
  let childMinimum=0;
  for(let i=0;i<children;i++) childMinimum+=childMinimums[Math.min(i,3)];
  // Reducción general por obtención de rendimientos del trabajo (art. 20 LIRPF)
  // según el algoritmo AEAT 2026 desde 10/09/2026. Se aplica al rendimiento
  // neto (retribución menos cotizaciones), no directamente al bruto.
  const socialDeductible=ssAnnual;
  const netEmployment=Math.max(0,gross-socialDeductible);
  let workIncomeReduction=0;
  if(netEmployment<=14852) workIncomeReduction=7302;
  else if(netEmployment<=17673.52) workIncomeReduction=7302-1.75*(netEmployment-14852);
  else if(netEmployment<19747.50) workIncomeReduction=2364.34-1.14*(netEmployment-17673.52);
  workIncomeReduction=round2(Math.max(0,workIncomeReduction));
  // Otros gastos generales deducibles: 2.000 €, limitados al rendimiento disponible.
  const workExpenses=round2(Math.min(2000,Math.max(0,gross-socialDeductible)));
  const taxableBase=Math.max(0,netEmployment-workExpenses-workIncomeReduction);
  const personalFamilyMinimum=personalMinimum+childMinimum;
  const quota=Math.max(0,progressiveTax(taxableBase)-progressiveTax(personalFamilyMinimum));
  // Umbral básico de no retención orientativo para evitar retenciones negativas
  // en salarios bajos; los límites exactos dependen de situación familiar AEAT.
  const noWithholdingThreshold=family==='1'?(children?18694:17644):family==='2'?(children?18130:17197):(children?16342:15876);
  const estimatedRate=gross<noWithholdingThreshold?0:Math.min(47,quota/gross*100);
  const withholding=round2(gross*estimatedRate/100);
  const cashGross=round2(fixed+variable+bonus);
  const net=round2(cashGross-ssAnnual-withholding);
  const ordinary=round2(gross/payments);
  return {
    year:2026,grossAnnual:gross,cashGrossAnnual:cashGross,inKindAnnual:inKind,payments,
    ordinaryGross:ordinary,extraGross:payments===14?ordinary:0,
    socialSecurity:{group,monthlyBase:base,annual:ssAnnual,monthly:ssMonthly,components:ssParts,workerRatePercent:round2(rate*100)},
    ssAnnual,ssMonthly,
    incomeTax:{status:'ESTIMATED_NOT_AEAT',method:'Escala de retención 2026 y reducción general por rendimientos del trabajo; cobertura parcial del algoritmo AEAT',family,children,taxableBase:round2(taxableBase),netEmploymentIncome:round2(netEmployment),workExpenses,workIncomeReduction,personalFamilyMinimum,estimatedRate:round2(estimatedRate),annualWithholding:withholding},
    withholdingRate:round2(estimatedRate),withholdingAnnual:withholding,
    estimatedNetCashAnnual:net,
    // En 12 pagas: neto mensual ordinario. En 14 pagas: importe neto estimado de cada una de las 14 pagas.
    estimatedNetCashMonthlyAverage:round2(net/payments),
    estimatedNetCashPerOrdinaryPayment:round2(net/14),
    caveats:[
      'El IRPF incorpora la reducción general por rendimientos del trabajo del algoritmo AEAT 2026, pero sigue siendo una implementación parcial, no el algoritmo oficial completo ni un cálculo completo del Modelo 145.',
      'Supuesto inicial: trabajador activo menor de 65 años, sin discapacidad, sin descendientes y situación familiar 3, salvo cambios en parámetros.',
      'La cotización se aproxima con base mensual anualizada; no cubre todas las particularidades TGSS.',
      'La retribución en especie se incluye en el bruto y no se suma al efectivo neto; el ingreso a cuenta puede modificar el resultado.'
    ]
  };
}
