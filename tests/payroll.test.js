import test from 'node:test';import assert from 'node:assert/strict';import {calculatePayroll} from '../src/payroll.js';
test('bruto anual genera IRPF automático por defecto',()=>{const r=calculatePayroll({fixed:36000});assert.ok(r.withholdingRate>0);assert.ok(r.withholdingAnnual>0);assert.equal(r.grossAnnual,36000);});
test('12 y 14 pagas distribuyen bruto',()=>{const a=calculatePayroll({fixed:36000,payments:12}),b=calculatePayroll({fixed:36000,payments:14});assert.equal(a.ordinaryGross,3000);assert.equal(b.ordinaryGross,2571.43);});
test('contrato temporal aplica tipo de desempleo superior',()=>{const a=calculatePayroll({fixed:36000}),b=calculatePayroll({fixed:36000,contract:'temporary'});assert.ok(b.ssAnnual>a.ssAnnual);});
test('más descendientes reduce o mantiene retención',()=>{const a=calculatePayroll({fixed:40000}),b=calculatePayroll({fixed:40000,children:2});assert.ok(b.withholdingAnnual<=a.withholdingAnnual);});
test('especie no se cuenta como efectivo neto',()=>{const a=calculatePayroll({fixed:30000}),b=calculatePayroll({fixed:30000,inKind:3000});assert.ok(b.estimatedNetCashAnnual<a.estimatedNetCashAnnual+3000);});
test('rechaza salario cero y pagas incorrectas',()=>{assert.throws(()=>calculatePayroll({fixed:0}));assert.throws(()=>calculatePayroll({fixed:10000,payments:13}));});

test('neto mensual mostrado cambia con 14 pagas y equivale a una paga',()=>{const a=calculatePayroll({fixed:42000,payments:12}),b=calculatePayroll({fixed:42000,payments:14});assert.equal(a.estimatedNetCashMonthlyAverage,Math.round(a.estimatedNetCashAnnual/12*100)/100);assert.equal(b.estimatedNetCashMonthlyAverage,Math.round(b.estimatedNetCashAnnual/14*100)/100);assert.notEqual(a.estimatedNetCashMonthlyAverage,b.estimatedNetCashMonthlyAverage);});

test('el motor estático del navegador calcula igual que el motor local',async()=>{const {calculatePayroll:browser}=await import('../public/payroll.js');const input={fixed:'35000.50',payments:14};assert.deepEqual(browser(input),calculatePayroll(input));});

test('aplica la reducción general AEAT por rendimientos del trabajo en salario bajo',()=>{
 const r=calculatePayroll({fixed:18000,contract:'indefinite',group:4,family:'3',children:0,age:36,payments:12});
 assert.ok(r.incomeTax.workIncomeReduction>0);
 assert.equal(r.incomeTax.workIncomeReduction,3840.50);
 assert.ok(r.withholdingAnnual<1200);
});
test('la reducción general desaparece en salario alto',()=>{
 const r=calculatePayroll({fixed:80000,contract:'indefinite',group:4,family:'3',children:0,age:36,payments:12});
 assert.equal(r.incomeTax.workIncomeReduction,0);
 assert.ok(r.withholdingRate>25 && r.withholdingRate<32);
});
