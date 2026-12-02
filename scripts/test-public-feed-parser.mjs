// Dependency-free smoke checks for the CSV format used by Tuwün v17.
import assert from "node:assert/strict";
const csv = 'codigo_externo,nombre,codigo_estado,fecha_cierre,estimacion,visibilidad_monto,monto_estimado,moneda\r\n'
  + '"100-1-LE26","Licencias, soporte y mantención",5,2026-12-18T15:00:00,1,1,1200000,CLP\r\n'
  + '"200-2-LP26","Texto con ""comillas""",5,2026-12-20T16:00:00,3,0,,\r\n';
function parse(input) {
  const rows=[]; let row=[], field="", quoted=false;
  const pushField=()=>{row.push(field);field=""};
  const pushRow=()=>{pushField();rows.push(row);row=[]};
  for(let i=0;i<input.length;i++) { const c=input[i]; if(quoted){if(c==='"'&&input[i+1]==='"'){field+='"';i++}else if(c==='"')quoted=false;else field+=c;continue;} if(c==='"'&&field.length===0)quoted=true;else if(c===',')pushField();else if(c==='\n')pushRow();else if(c!=='\r')field+=c; }
  if(field.length||row.length)pushRow();
  const [headers,...data]=rows; return data.map(cells=>Object.fromEntries(headers.map((h,i)=>[h,cells[i]??""])));
}
const records=parse(csv);
assert.equal(records.length,2);
assert.equal(records[0].nombre,"Licencias, soporte y mantención");
assert.equal(records[1].nombre,'Texto con "comillas"');
assert.equal(records[0].codigo_estado,"5");
assert.equal(records[0].visibilidad_monto,"1");
assert.equal(records[1].estimacion,"3");

// Check the source catalog's localized publication-date format.
const sample = "ChileCompra · 3 recursos · v17 · 30 nov 2026 · CC-BY-4.0";
const match = sample.match(new RegExp(String.raw`v17\s*[·|–-]\s*(\d{1,2})\s+(ene|feb|mar|abr|may|jun|jul|ago|sep|oct|nov|dic)\w*\s+(\d{4})`, "i"));
assert.ok(match);
assert.deepEqual([match[3], match[2], match[1]], ["2026", "nov", "30"]);
console.log("Tuwün v17 CSV/date smoke checks passed.");
