import test from 'node:test';import assert from 'node:assert/strict';import {calculatePayroll} from '../src/payroll.js';
test('bruto anual genera IRPF automático por defecto',()=>{const r=calculatePayroll({fixed:36000});assert.ok(r.withholdingRate>0);assert.ok(r.withholdingAnnual>0);assert.equal(r.grossAnnual,36000);});
test('12 y 14 pagas distribuyen bruto',()=>{const a=calculatePayroll({fixed:36000,payments:12}),b=calculatePayroll({fixed:36000,payments:14});assert.equal(a.ordinaryGross,3000);assert.equal(b.ordinaryGross,2571.43);});
test('contrato temporal aplica tipo de desempleo superior',()=>{const a=calculatePayroll({fixed:36000}),b=calculatePayroll({fixed:36000,contract:'temporary'});assert.ok(b.ssAnnual>a.ssAnnual);});
test('más descendientes reduce o mantiene retención',()=>{const a=calculatePayroll({fixed:40000}),b=calculatePayroll({fixed:40000,children:2});assert.ok(b.withholdingAnnual<=a.withholdingAnnual);});
test('especie no se cuenta como efectivo neto',()=>{const a=calculatePayroll({fixed:30000}),b=calculatePayroll({fixed:30000,inKind:3000});assert.ok(b.estimatedNetCashAnnual<a.estimatedNetCashAnnual+3000);});
test('rechaza salario cero y pagas incorrectas',()=>{assert.throws(()=>calculatePayroll({fixed:0}));assert.throws(()=>calculatePayroll({fixed:10000,payments:13}));});

test('neto mensual mostrado cambia con 14 pagas y equivale a una paga',()=>{const a=calculatePayroll({fixed:42000,payments:12}),b=calculatePayroll({fixed:42000,payments:14});assert.equal(a.estimatedNetCashMonthlyAverage,Math.round(a.estimatedNetCashAnnual/12*100)/100);assert.equal(b.estimatedNetCashMonthlyAverage,Math.round(b.estimatedNetCashAnnual/14*100)/100);assert.notEqual(a.estimatedNetCashMonthlyAverage,b.estimatedNetCashMonthlyAverage);});

test('el motor estático del navegador calcula igual que el motor local',async()=>{const {calculatePayroll:browser}=await import('../public/payroll.js');const input={fixed:'35000.50',payments:14};assert.deepEqual(browser(input),calculatePayroll(input));});

test('el ejercicio 2026 está disponible y queda identificado en el resultado',()=>{const r=calculatePayroll({fixed:30000,year:2026});assert.equal(r.year,2026);});
test('no permite seleccionar 2027 hasta validar sus parámetros',()=>{assert.throws(()=>calculatePayroll({fixed:30000,year:2027}),/parámetros oficiales validados/);});
