# DINAR 0.4.6 — Calculadora salarial web

## Ejecutar en Mac
Requiere Node.js 18 o superior (Node 22 recomendado).

```bash
npm test
npm run check
npm start
```
Abre http://localhost:4173 y detén el servidor con Ctrl+C.

## Publicar en GitHub Pages
Esta versión es estática: el cálculo se ejecuta íntegramente en el navegador mediante `public/payroll.js`. No necesita servidor Node.js ni envía el salario ni los datos personales a un backend.

1. Crea un repositorio público llamado `dinar` en GitHub.
2. Desde esta carpeta ejecuta:

```bash
git init
git add .
git commit -m "DINAR 0.4.6"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/dinar.git
git push -u origin main
```

3. En GitHub abre **Settings → Pages** y selecciona **GitHub Actions** como método de publicación.
4. El workflow `.github/workflows/deploy.yml` publicará automáticamente el contenido de `public/` al hacer push a `main`.
5. La web estará disponible en `https://TU_USUARIO.github.io/dinar/` cuando termine el workflow.

## Qué hace
- Calcula automáticamente el neto estimado a partir del bruto anual.
- Acepta coma o punto decimal en el salario bruto.
- Desglosa fijo, variable, bonus y especie.
- Distingue contrato indefinido/temporal y 12/14 pagas.
- Permite ajustar situación familiar básica, edad y descendientes.

## Privacidad
Los cálculos se realizan localmente en el navegador del visitante. No se envían salarios ni datos personales a servidores de DINAR. GitHub Pages recibe las solicitudes normales de carga de archivos estáticos y GitHub puede registrar datos técnicos de acceso.

## Limitaciones importantes
El IRPF NO es el algoritmo oficial de retenciones AEAT 2026 ni reproduce íntegramente el Modelo 145. Utiliza una escala progresiva simplificada y supuestos por defecto. No debe utilizarse para fijar retenciones de nómina ni sustituir un cálculo de empresa/AEAT.
La cotización a Seguridad Social es orientativa y no cubre todos los regímenes, bases diarias, tiempo parcial, pluriempleo, horas extra, altas/bajas, IT, bonificaciones o regularizaciones TGSS.
La retribución en especie se resta del efectivo bruto; el ingreso a cuenta no repercutido requiere tratamiento adicional.

## Fuentes normativas de referencia
- AEAT, Retenciones 2026: https://sede.agenciatributaria.gob.es/Sede/Retenciones.shtml
- BOE, Orden PJC/297/2026: https://www.boe.es/eli/es/o/2026/03/30/pjc297


## Gestión de ejercicios fiscales

Los parámetros de cada ejercicio se mantienen separados en `YEAR_CONFIGS` dentro de `src/payroll.js` (y su copia estática `public/payroll.js`). Solo se habilitan ejercicios con parámetros incorporados y validados. En esta versión, 2026 está disponible como estimación orientativa; 2027 aparece deshabilitado hasta que se incorporen y validen sus parámetros oficiales. El motor de IRPF sigue siendo simplificado y no debe presentarse como algoritmo oficial AEAT.
