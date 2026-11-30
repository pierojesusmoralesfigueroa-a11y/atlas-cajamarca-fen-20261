/* Atlas geográfico interactivo de Cajamarca · UNMSM · 2026
   Leaflet + GeoJSON derivados de los archivos GPKG originales.
   Susceptibilidad: visualización ráster WGS84 (180 m) de clases validadas en GDB.
   No es un modelo de riesgo ni sustituye capas SIG originales. */
(() => {
'use strict';
window.addEventListener('error', e => {
  const m=document.getElementById('map-status');
  if(m) m.textContent='Error de inicialización: '+(e.message||'Error desconocido')+'. Verifica el código del visor.';
});
const $$=(s)=>document.querySelector(s);
const esc=(s)=>String(s??'—').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const fmt=(v,d=0)=>Number.isFinite(Number(v))?Number(v).toLocaleString('es-PE',{minimumFractionDigits:d,maximumFractionDigits:d}):'—';
const modes={
  m01:{number:'01',title:'Ubicación y distribución poblacional',short:'Densidad de población',subtitle:'13 provincias · centros poblados y densidad territorial',source:'Datos provinciales del GeoPackage MAPA_01. Los años y la metodología de cada variable deben consultarse en los atributos de origen.',story:'La densidad no es uniforme en Cajamarca. Selecciona una provincia para consultar población, densidad y pobreza estimada. Los puntos corresponden a centros poblados del GeoPackage.',method:'Clasificación coroplética por densidad de habitantes por km². Límites provinciales en WGS 84 / UTM 17S, reproyectados a WGS84 para la visualización web.',metrics:[['13','Provincias'],['127','Capitales distritales disponibles'],['5','Clases de densidad'],['SIG','Atributos consultables']],sheet:'m01'},
  m02a:{number:'02A',title:'Superficie agrícola y conectividad',short:'Agricultura y vías',subtitle:'Superficie agrícola 2024 y red vial jerarquizada',source:'MIDAGRI (2024), MTC (2018) y GeoPackage Mapa2_Economia_Conectividad.gpkg, según la lámina temática suministrada.',story:'Observa la distribución de la superficie agrícola y su relación espacial con los ejes viales. Activa las vías vecinales para explorar la conectividad local.',method:'Superficies agrícolas filtradas por hectáreas positivas en la capa procesada; se conservaron atributos de provincia, distrito y fuente. Red vial por jerarquía de la fuente.',metrics:[['2024','Referencia agrícola'],['3','Jerarquías viales'],['127','Distritos en la base'],['SIG','Capas reales']],sheet:'m02'},
  m02b:{number:'02B',title:'Catastro minero y conectividad',short:'Minería y vías',subtitle:'Derechos mineros, canteras y ejes de transporte',source:'INGEMMET / GEOCATMIN y MTC, según el GeoPackage procesado y la lámina Mapa 2B. Estados de derechos conservados del campo D_ESTADO.',story:'Las áreas coloreadas representan derechos o registros mineros según su estado administrativo, no producción minera en actividad. Los ejes viales ayudan a interpretar accesibilidad territorial.',method:'Simbología categórica derivada del estado administrativo D_ESTADO; no implica operación activa ni impactos ambientales verificados.',metrics:[['2435','Polígonos catastrales'],['3','Jerarquías viales'],['2026','Referencia de la lámina'],['SIG','Consulta por concesión']],sheet:'m02'},
  m03:{number:'03',title:'Vulnerabilidad socioeconómica',short:'Vulnerabilidad distrital',subtitle:'127 distritos y dimensiones de vivienda, servicios y demografía',source:'GeoPackage Mapa3_Vulnerabilidad_127_Distritos.gpkg; fuente declarada en atributos: INEI. El índice IVSE es un indicador procesado, no una categoría oficial de riesgo de CENEPRED.',story:'La capa integra indicadores de estructura de vivienda, servicios y composición demográfica. Los colores reflejan la clasificación de vulnerabilidad contenida en el GeoPackage.',method:'IVSE_SCORE y VULN_CLASE ya calculados en la fuente procesada. La clasificación no debe interpretarse como riesgo natural ni como daño esperado.',metrics:[['127','Distritos analizados'],['4','Niveles de vulnerabilidad'],['5','Campos de fragilidad'],['IVSE','Indicador disponible']],sheet:'m03'},
  m04:{number:'04',title:'Precipitación acumulada e isoyetas',short:'Isoyetas enero–abril',subtitle:'SENAMHI PISCOp v3.0 · Enero–abril de 2017',source:'SENAMHI PISCOp v3.0. Capa cartográfica producida con PPT_CAJ_2017_FINAL.tif, PPT_CAJ_2017_UTM.tif e ISOYETAS_CAJ_2017_FINAL.shp, presentes en Drive. NetCDF mensual también verificado.',story:'Explora la distribución de la precipitación acumulada entre enero y abril de 2017. Haz clic para consultar el valor estimado y activa las isoyetas de 200 mm para interpretar el patrón espacial.',method:'Suma de los cuatro meses de 2017 mediante PISCOp v3.0; reproyección UTM 17S, curvas de 200 mm y visualización web en WGS84. La resolución original es 0,1° (aprox. 10–11 km); el remuestreo visual no genera datos de mayor detalle.',metrics:[['165,26','Mínimo (mm)'],['2004,55','Máximo (mm)'],['200','Intervalo isoyetas (mm)'],['0,1°','Resolución de origen']],sheet:'m04'},
  m04b:{number:'04B',title:'Anomalías de precipitación 2017',short:'Anomalías de lluvia',subtitle:'Enero–abril de 2017 frente a 1991–2020',source:'SENAMHI PISCOp v3.0. Capa derivada de ANOMALIA_CAJ_ESTADISTICAS.tif y ANOMALIA_2017_UTM.tif, con climatología CLIMA_ENE_ABR_1991_2020.tif en Drive.',story:'Consulta en el mapa cuánto superó la precipitación acumulada de enero–abril de 2017 a la climatología del mismo periodo entre 1991 y 2020. Los valores son porcentajes, no milímetros.',method:'Anomalía (%) = [(P2017 / Pclimatológica) − 1] × 100. Resolución fuente 0,1°; el remuestreo web es cartográfico, no aumenta la precisión. El promedio informado es simple por celdas válidas.',metrics:[['+2,66 %','Mínima'],['+284,18 %','Máxima'],['+60,57 %','Promedio simple'],['1991–2020','Climatología']],sheet:'m04b'},
  m05a:{number:'05A',title:'Susceptibilidad a inundación fluvial',short:'Inundaciones',subtitle:'INGEMMET / GEOCATMIN · Clases validadas en ArcGIS Pro',source:'Capa original CAJ_INUNDACION_DEPURADA en Default.gdb de Drive. El visor representa sus clases en una cuadrícula de 180 m para mejorar el rendimiento; el polígono de origen es la fuente precisa.',story:'Predomina la categoría muy baja o nula (87,47 %). Las zonas de susceptibilidad alta son localizadas y no indican inundaciones observadas durante 2017.',method:'118 473 entidades depuradas, sin superposiciones residuales detectadas; la capa web fue rasterizada a 180 m. El código −1 corresponde a conflicto QA y no a una categoría oficial.',metrics:[['87,47 %','Muy baja o nula'],['1,27 %','Alta'],['99,87 %','Cobertura'],['0','Superposiciones finales']],sheet:'m05'},
  m05b:{number:'05B',title:'Susceptibilidad a movimientos en masa',short:'Movimientos en masa',subtitle:'INGEMMET / GEOCATMIN · Análisis de susceptibilidad física',source:'Capa original CAJ_MOV_MASA_DEPURADA en Default.gdb de Drive. Representación web rasterizada a 180 m. Muestra susceptibilidad general, no exclusivamente huaicos.',story:'Las categorías alta y muy alta representan conjuntamente 51,68 % de Cajamarca (17 007,23 km²). Las mayores proporciones provinciales corresponden a Cajabamba, San Marcos y Contumazá.',method:'141 272 entidades depuradas y cero superposiciones finales detectadas. GRIDCODE 0 carece de un nivel oficial definido; −1 identifica conflictos QA.',metrics:[['51,68 %','Alta + muy alta'],['17 007 km²','Superficie alta + muy alta'],['99,9976 %','Cobertura'],['0','Superposiciones finales']],sheet:'m05'}
};
const navGroups=[['CONTEXTO TERRITORIAL',['m01','m02a','m02b','m03']],['CLIMA Y PELIGROS',['m04','m04b','m05a','m05b']]];
const densityColors=['#fffbb2','#ffcd61','#ff8b37','#fa3d26','#cb0b35'];
const vulnColors={'Bajo':'#fffca7','Medio':'#ffdaa4','Alto':'#f58a1e','Muy alto':'#c90036'};
const hazColors={m05a:{'-1':'#975fa6','1':'#e2e8e6','2':'#afe29f','3':'#ffef83','4':'#f46d68'},m05b:{'-1':'#975fa6','0':'#acb2b6','1':'#41ba49','2':'#b1e995','3':'#f4e065','4':'#f7a640','5':'#d9613c'}};
const hazardNames={m05a:{'-1':'Conflicto de clasificación (QA)','1':'Muy baja o nula','2':'Baja','3':'Media','4':'Alta'},m05b:{'-1':'Conflicto de clasificación (QA)','0':'Sin nivel definido','1':'Muy baja','2':'Baja','3':'Media','4':'Alta','5':'Muy alta'}};
const sheetAssets={m01:{img:'assets/laminas/m01.png',pdf:null,title:'Mapa 1 · Ubicación y densidad'},m02:{img:'assets/laminas/m02.webp',pdf:'assets/laminas/m02.pdf',title:'Mapa 2 · Economía y conectividad'},m03:{img:'assets/laminas/m03.webp',pdf:'assets/laminas/m03.pdf',title:'Mapa 3 · Vulnerabilidad'},m04:{img:'assets/laminas/m04.webp',pdf:'assets/laminas/m04.pdf',title:'Mapa 4 · Isoyetas'},m04b:{img:'assets/laminas/m04b.webp',pdf:'assets/laminas/m04b.pdf',title:'Mapa complementario · Anomalías'},m05:{img:'data/movimientos.png',pdf:'assets/laminas/m05.pdf',title:'Mapa 5 · Susceptibilidad (previsualización web)'}};
const selectedRaw=new URLSearchParams(location.search).get('map');
let current=modes[selectedRaw]?selectedRaw:'m01',switchId=0,baseVisible=null,currentLayers=[],boundaryLayer=null,baseProvince=null,activeHazard=null,activeHazMeta=null,activeHazCanvas=null,activeClimateOverlay=null,activeClimateGrid=null,capitalLayer=null,searchIndex=[],overlayVis={},selection=null,readCache={};
const cache={};
const fetchData=(name)=>cache[name]||(cache[name]=fetch(`data/${name}.geojson`).then(r=>{if(!r.ok)throw Error(`No se pudo leer ${name}`);return r.json()}));
const fetchHaz=(name)=>Promise.all([fetch(`data/${name}.json`).then(r=>r.json()),new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>reject(Error('No se cargó capa ráster'));img.src=`data/${name}.png`;})]);
// Inicializar la interfaz ANTES de las capas: un fallo cartográfico no debe ocultar el menú.
nav();setToggleOptions(current);updateHeader(current);metrics(current);setLegend(current);
const map=L.map('map',{preferCanvas:true,zoomControl:false,scrollWheelZoom:true,attributionControl:true}).setView([-7.12,-78.68],8);
const tiles={
 local:L.layerGroup(),
 light:L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png',{subdomains:'abcd',attribution:'© OpenStreetMap © CARTO',maxZoom:19}),
 osm:L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'© OpenStreetMap contributors',maxZoom:19}),
 sat:L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',{attribution:'Tiles © Esri',maxZoom:18})
};
// Fondo CARTO claro predeterminado, con cartografía local de respaldo cuando fallen las teselas.
baseVisible=tiles.light.addTo(map);
// Evita que el navegador restaure la selección OSM fallida de una sesión anterior.
document.getElementById('basemap-select').value='light';
map.createPane('rasterPane');
map.getPane('rasterPane').style.zIndex = 350;
map.getPane('rasterPane').style.pointerEvents = 'none';
let basemapErrors=0;
for (const name of ['light','osm','sat']) {
  tiles[name].on('tileerror',()=>{
    if (baseVisible!==tiles[name])return;
    if(++basemapErrors>=8){
      map.removeLayer(baseVisible);
      baseVisible=tiles.local.addTo(map);
      document.getElementById('basemap-select').value='local';
      document.getElementById('map-status').textContent='Fondo externo no disponible. Se activó la base local; los datos SIG siguen visibles.';
    }
  });
}

// Escala gráfica métrica para consultas cartográficas.
L.control.scale({position:'bottomleft',metric:true,imperial:false,maxWidth:100}).addTo(map);
// Leaflet elige el renderer compatible con cada navegador; no forzar SVG/Canvas.
const renderer=undefined;
const outlineRenderer=undefined;
let departmentBounds=L.latLngBounds([[-8.86,-79.90],[-5.02,-77.43]]);
const addLayer=(layer)=>{if(layer){layer.addTo(map);currentLayers.push(layer);}return layer;};
const clearLayers=()=>{currentLayers.forEach(l=>{try{if(l instanceof L.Control)map.removeControl(l);else map.removeLayer(l)}catch(e){console.warn('No se retiró capa',e)}});currentLayers=[];activeHazard=null;activeHazMeta=null;activeHazCanvas=null;activeClimateOverlay=null;activeClimateGrid=null;capitalLayer=null;selection=null;};
const getDensity=(p)=>Number(p.densidad_hab_km2||0);
function densityColor(v){return densityColors[v<=17.8?0:v<=32?1:v<=40.2?2:v<=102.9?3:4]}
function row(label,value){return `<div class="poprow"><strong>${esc(label)}:</strong> ${esc(value)}</div>`}
function popup(title,rows){return `<div class="popup-name">${esc(title)}</div>`+rows.map(x=>row(...x)).join('')}
function labelFor(f,key){return f.properties?.[key]||'Sin nombre'}
function nav(){const n=$$('#mapnav');n.innerHTML=navGroups.map(([header,arr])=>`<div class="nav-title" style="margin-top:13px">${header}</div>`+arr.map(id=>`<button class="nav-item ${id===current?'active':''}" data-mode="${id}"><span class="nav-number">${modes[id].number}</span><span><span class="nav-label">${modes[id].short}</span><div class="nav-kicker">${id.startsWith('m02')?'Actividades productivas':id.startsWith('m05')?'Susceptibilidad temática':id==='m04b'?'Comparación climática':'Mapa interactivo'}</div></span></button>`).join('')).join('');n.querySelectorAll('[data-mode]').forEach(b=>b.addEventListener('click',()=>showMode(b.dataset.mode)));}
function metrics(mode){$$('#metrics').innerHTML=modes[mode].metrics.map(([v,t])=>`<div class="metric"><strong>${esc(v)}</strong><label>${esc(t)}</label></div>`).join('')}
function legend(items,footer=''){const html=items.map(i=>i.type==='line'?`<div class="legend-item"><span class="legend-line" style="border-color:${i.color}"></span><span>${i.label}</span></div>`:`<div class="legend-item"><span class="legend-color" style="background:${i.color}"></span><span>${i.label}</span></div>`).join('');$$('#legend').innerHTML='<div class="legend-title">Categorías representadas</div>'+html+(footer?`<p class="legend-footer">${footer}</p>`:'')}
function setLegend(mode){if(mode==='m01')legend([['13,4–17,8',0],['17,9–32',1],['32,1–40,2',2],['40,3–102,9',3],['103–128,4',4]].map(([label,i])=>({color:densityColors[i],label:`${label} hab/km²`})).concat([{type:'line',color:'#006fbc',label:'Ríos principales (opcional)'}]),'Intervalos de la lámina 01; valores por provincia.');
else if(mode==='m02a')legend([{color:'#8bda56',label:'Superficie agrícola (2024)'},{type:'line',color:'#d33d48',label:'Red vial nacional'},{type:'line',color:'#e99835',label:'Red vial departamental'},{type:'line',color:'#b6c5cb',label:'Red vial vecinal'},{color:'#1e77c5',label:'Capitales (puntos)'}],'La superficie agrícola procede del GeoPackage; las vías se consultan por jerarquía.');
else if(mode==='m02b')legend([{color:'#efcc6b',label:'Canteras'},{color:'#b8d681',label:'Derechos mineros en trámite'},{color:'#766eb6',label:'Derechos mineros titulados'},{color:'#d43173',label:'Beneficio / relaves'},{color:'#bdc6ce',label:'Otros estados'},{type:'line',color:'#d33d48',label:'Red vial nacional'},{type:'line',color:'#e99835',label:'Red vial departamental'}],'Catastro de derechos, no minas necesariamente operativas.');
else if(mode==='m03')legend(Object.entries(vulnColors).map(([label,color])=>({color,label})).concat([{type:'line',color:'#254b5e',label:'Límite departamental'}]),'IVSE procesado con indicadores socioeconómicos; no representa riesgo físico.');
else if(mode==='m04')legend([{color:'#e4f3f9',label:'165–400 mm'},{color:'#bddceb',label:'>400–800 mm'},{color:'#8abed8',label:'>800–1200 mm'},{color:'#5795bc',label:'>1200–1600 mm'},{color:'#2a6b9b',label:'>1600–2004,55 mm'},{type:'line',color:'#28577b',label:'Isoyetas: intervalo de 200 mm'}],'Datos de PISCOp v3.0, resolución original 0,1°. La presentación web interpola visualmente las celdas; no constituye medición puntual.');
else if(mode==='m04b')legend(['0–25 %','>25–50 %','>50–100 %','>100–150 %','>150–200 %','>200–300 %'].map((label,i)=>({label,color:['#e4f2f8','#b8dced','#81bedd','#4195c6','#206ca6','#143f72'][i]})),'Anomalía respecto de 1991–2020. Capa georreferenciada de los TIFF en Drive; resolución de origen 0,1°.');
else legend(Object.entries(hazardNames[mode]).map(([code,label])=>({color:hazColors[mode][code],label})).concat([{type:'line',color:'#157fc2',label:'Red hidrográfica (opcional)'}]),'Vista de clases rasterizadas a 180 m; los polígonos originales en la geodatabase son la referencia precisa.');}
function setToggleOptions(mode){const options=mode==='m01'?[['capitales','Capitales y centros principales',true],['centros','Otros centros poblados (zoom 10+)',false],['rios','Ríos principales',false]]:mode==='m02a'||mode==='m02b'?[['nacional','Red vial nacional',true],['departamental','Red vial departamental',true],['vecinal','Red vial vecinal',false],['capitales','Capitales distritales',true]]:mode==='m03'?[['provincias','Límites provinciales',true],['capitales','Capitales principales',false]]:mode==='m05a'||mode==='m05b'?[['rios','Ríos principales',mode==='m05a'],['provincias','Límites provinciales',true],['vuln','Vulnerabilidad distrital (solo contraste)',false]]:mode.startsWith('m04')?[['isoyetas','Isoyetas de precipitación (mm)',mode==='m04'],['provincias','Límites provinciales',true],['rios','Ríos principales',false],['capitales','Capitales principales',false]]:[['provincias','Límites provinciales',true],['capitales','Capitales principales',false]];
overlayVis={};$$('#toggles').innerHTML=options.map(([key,label,on])=>{overlayVis[key]=on;return `<label class="layer-toggle"><input type="checkbox" data-toggle="${key}" ${on?'checked':''}/><span>${esc(label)}</span></label>`}).join('');$$('#toggles').querySelectorAll('[data-toggle]').forEach(el=>el.addEventListener('change',()=>{overlayVis[el.dataset.toggle]=el.checked;showMode(current,false)}));$$('#opacity-wrap').classList.toggle('active',mode.startsWith('m05')||mode.startsWith('m04'));}
function updateHeader(mode){const cfg=modes[mode];$$('#viewtitle').textContent=cfg.title;$$('#viewsubtitle').textContent=cfg.subtitle;$$('#story').textContent=cfg.story;$$('#method-text').textContent=cfg.method;$$('#sources').textContent=cfg.source;$$('#map-chip').textContent=`Mapa ${cfg.number} · ${cfg.short}`;$$('#download-btn').innerHTML=mode.startsWith('m05')?'<span class="glyph">↓</span><span class="hide-mobile">Descargar vista PNG</span>':mode.startsWith('m04')?'<span class="glyph">↓</span><span class="hide-mobile">Descargar GeoTIFF</span>':'<span class="glyph">↓</span><span class="hide-mobile">Descargar capa</span>';$$('#map-status').textContent=mode.startsWith('m05')?'Haz clic sobre Cajamarca para consultar la categoría de susceptibilidad.':mode.startsWith('m04')?'Haz clic sobre Cajamarca para consultar precipitación o anomalía. También puedes abrir la lámina A3.':'Haz clic en una geometría para consultar sus atributos.';}
function sourceSheet(){const sheet=sheetAssets[modes[current].sheet];$$('#modal-title').textContent=sheet.title;$$('#modal-img').src=sheet.img;const p=$$('#pdf-link');p.style.display=sheet.pdf?'inline-block':'none';p.href=sheet.pdf||'#';$$('#modal').classList.add('open');$$('#modal').setAttribute('aria-hidden','false');}
function closeSheet(){$$('#modal').classList.remove('open');$$('#modal').setAttribute('aria-hidden','true');}
function applyProvinceLabels(layer){layer.eachLayer(l=>{const name=l.feature?.properties?.PROVINCIA_SIG||'';if(name){l.bindTooltip(name,{permanent:true,direction:'center',className:'region-label',opacity:.9});}})}
async function makeProvince(mode){const d=await fetchData('provincias');let fill=mode==='m01';const layer=L.geoJSON(d,{renderer:outlineRenderer,style:(feature)=>({color:'#415c6b',weight:fill?.9:1,opacity:fill?.55:.6,fillColor:fill?densityColor(getDensity(feature.properties)):'#ffffff',fillOpacity:fill?.84:0,interactive:fill}),onEachFeature:(feature,l)=>{if(fill){const p=feature.properties;l.bindPopup(popup(p.PROVINCIA_SIG,[['Población',fmt(p.pob_total)],['Densidad',`${fmt(p.densidad_hab_km2,2)} hab/km²`],['Pobreza estimada',`${fmt(p.pobreza_est_2022,2)} %`],['Área',`${fmt(p.area_km2,2)} km²`]]));l.on('mouseover',()=>l.setStyle({weight:2.2,color:'#063f67'}));l.on('mouseout',()=>l.setStyle({weight:.9,color:'#415c6b'}));}}}); // Las provincias también deben identificarse en los mapas climáticos y de peligros.
applyProvinceLabels(layer);return layer;}
async function makeVuln(emphasis=true){const d=await fetchData('vulnerabilidad');return L.geoJSON(d,{renderer,style:(f)=>({color:emphasis?'#806c56':'#6b315d',weight:emphasis?.5:1.2,opacity:emphasis?.7:.95,fillColor:vulnColors[f.properties.VULN_CLASE]||'#ccc',fillOpacity:emphasis?.8:.07}),onEachFeature:(f,l)=>{const p=f.properties;l.bindPopup(popup(p.DISTRITO,[['Provincia',p.PROVINCIA],['Vulnerabilidad',p.VULN_CLASE],['Índice IVSE',fmt(p.IVSE_SCORE,3)],['Paredes precarias',`${fmt(p.PCT_PARED_PREC,1)} %`],['Sin agua',`${fmt(p.PCT_SIN_AGUA,1)} %`],['Sin desagüe',`${fmt(p.PCT_SIN_DESAGUE,1)} %`]]));}});}
function miningClass(p){let s=String(p.D_ESTADO||'').toLowerCase();return s.includes('cantera')?'cantera':s.includes('trámite')?'tramite':s.includes('titulado')||s.includes('titulada')?'titulado':s.includes('relaves')||s.includes('beneficio')?'beneficio':'otro'}
const miningColor={cantera:'#efcc6b',tramite:'#b8d681',titulado:'#766eb6',beneficio:'#d43173',otro:'#bdc6ce'};
async function makeMining(){const d=await fetchData('mineria');return L.geoJSON(d,{renderer,style:f=>({color:miningColor[miningClass(f.properties)],weight:.45,fillColor:miningColor[miningClass(f.properties)],fillOpacity:.64,opacity:.7}),onEachFeature:(f,l)=>{let p=f.properties;l.bindPopup(popup(p.CONCESION||'Derecho minero',[['Estado',p.D_ESTADO],['Superficie registrada',`${fmt(p.HASDATUM,1)} ha`],['Provincia',p.PROVI],['Distrito',p.DISTRI]]));}});}
async function makeAgriculture(){const d=await fetchData('agricultura');return L.geoJSON(d,{renderer,style:{weight:0,fillColor:'#83cb56',fillOpacity:.74},onEachFeature:(f,l)=>{const p=f.properties;l.bindPopup(popup('Superficie agrícola',[['Provincia',p.NOMBPROV],['Distrito',p.NOMBDIST],['Área del registro',`${fmt(p.HA,2)} ha`],['Categoría',p.CATEGORIA]]));}});}
async function makeRoads(which){const opts={nacional:['vias_nacionales','#ce303d',2.6],departamental:['vias_departamentales','#e99732',1.9],vecinal:['vias_vecinales','#b9ccd0',.9]};let [name,color,width]=opts[which];const d=await fetchData(name);return L.geoJSON(d,{renderer,style:{color,weight:width,opacity:.88},onEachFeature:(f,l)=>{const p=f.properties;l.bindPopup(popup(p.CODRUTA||'Red vial',[['Trayecto',p.TRAYECTO],['Longitud registrada',`${fmt(p.KM,2)} km`],['Jerarquía',which]]));}})}
async function makeRivers(){const d=await fetchData('rios');return L.geoJSON(d,{renderer,style:{color:'#188bd1',weight:1.55,opacity:.93},onEachFeature:(f,l)=>{let p=f.properties;l.bindPopup(popup(p.NOMBRE||'Río o cauce',[['Longitud fuente',p.Long_Km?`${fmt(p.Long_Km,2)} km`:'Sin dato']]));}})}
async function makeCapitals(provOnly=false){const d=await fetchData('capitales');return L.geoJSON(d,{renderer,filter:f=>!provOnly||String(f.properties.Capital||'').toLowerCase()!=='distrital',pointToLayer:(f,ll)=>L.circleMarker(ll,{renderer,radius:provOnly?5:3,color:'#194b66',weight:1.5,fillColor:'#ffffff',fillOpacity:1}),onEachFeature:(f,l)=>{let p=f.properties;l.bindPopup(popup(p['Nombre Centro Poblado'],[['Jerarquía',p.Capital],['Provincia',p.Provincia],['Distrito',p.Distrito],['Altitud',`${fmt(p.Altitud)} m s. n. m.`]]));}})}
async function makeCenters(){const d=await fetchData('centros_poblados');return L.geoJSON(d,{renderer,pointToLayer:(f,ll)=>L.circleMarker(ll,{renderer,radius:2,color:'#576f77',weight:0,fillColor:'#5b6f75',fillOpacity:.55}),onEachFeature:(f,l)=>{l.bindPopup(popup(f.properties['Nombre Centro Poblado'],[['Distrito',f.properties.Distrito],['Provincia',f.properties.Provincia]]));}})}
let centersLayer=null;
function fitCajamarca(){map.invalidateSize();map.fitBounds(departmentBounds.pad(.05),{animate:false,padding:[36,36],maxZoom:9})}
async function prepareBoundaries(){const [dep,prov,dist]=await Promise.all(['departamento','provincias','vulnerabilidad'].map(fetchData));const b=L.geoJSON(dep,{renderer:outlineRenderer,style:{color:'#0c344c',weight:2,fill:false,opacity:.95},interactive:false});departmentBounds=b.getBounds();searchIndex=[...prov.features.map(f=>({name:f.properties.PROVINCIA_SIG,type:'Provincia',bounds:L.geoJSON(f).getBounds()})),...dist.features.map(f=>({name:f.properties.DISTRITO,sub:f.properties.PROVINCIA,type:'Distrito',bounds:L.geoJSON(f).getBounds()}))];return b;}
async function setHazard(mode){const name=mode==='m05a'?'inundacion':'movimientos';const [metadata,img]=await fetchHaz(name);activeHazMeta={...metadata,img};const canvas=document.createElement('canvas');canvas.width=img.naturalWidth;canvas.height=img.naturalHeight;const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,0,0);activeHazCanvas=ctx;activeHazard=addLayer(L.imageOverlay(`data/${name}.png`,metadata.bounds,{opacity:Number($$('#opacity').value)/100,interactive:false,pane:'rasterPane'}));}
function sampleHazard(latlng){if(!activeHazCanvas||!activeHazMeta)return;const b=activeHazMeta.bounds;const x=Math.floor((latlng.lng-b[0][1])/(b[1][1]-b[0][1])*activeHazCanvas.canvas.width);const y=Math.floor((b[1][0]-latlng.lat)/(b[1][0]-b[0][0])*activeHazCanvas.canvas.height);if(x<0||y<0||x>=activeHazCanvas.canvas.width||y>=activeHazCanvas.canvas.height)return;const pix=activeHazCanvas.getImageData(x,y,1,1).data;if(pix[3]===0)return;let found=null;for(const [code,rgb] of Object.entries(activeHazMeta.classes)){if(rgb[0]===pix[0]&&rgb[1]===pix[1]&&rgb[2]===pix[2]){found=code;break;}}if(found===null)return;const title=hazardNames[current]?.[found]||'Sin clasificación';L.popup({maxWidth:275}).setLatLng(latlng).setContent(popup(`Susceptibilidad: ${title}`,[['Clase de origen','GRIDCODE '+found],['Coordenadas',`${latlng.lat.toFixed(5)}, ${latlng.lng.toFixed(5)}`],['Resolución web','180 m aprox.'],['Precisión','Consultar polígono original para decisiones locales']])).openOn(map);}
async function setClimate(mode){
  const name=mode==='m04'?'precipitacion':'anomalias';
  const [r,image] = await Promise.all([
    fetch(`data/${name}-grid.json`),
    new Promise((resolve,reject)=>{
      const img=new Image();
      img.onload=()=>resolve(img);
      img.onerror=()=>reject(new Error(`La imagen geográfica ${name}.png no se pudo cargar`));
      img.src=`data/${name}.png`;
    })
  ]);
  if(!r.ok)throw new Error(`No se pudo cargar el ráster climático ${name}`);
  const grid=await r.json();
  if(!Array.isArray(grid.bounds)||image.naturalWidth===0)throw new Error('Metadatos climáticos incompletos');
  activeClimateGrid=grid;
  activeClimateOverlay=addLayer(L.imageOverlay(image.src,grid.bounds,{
    opacity:Number($$('#opacity').value)/100,
    interactive:false,
    pane:'rasterPane'
  }));
}
async function makeIsohyets(){
 const d=await fetchData('isoyetas');
 return L.geoJSON(d,{renderer:outlineRenderer,style:{color:'#1e5278',weight:1.55,opacity:.85,fill:false},onEachFeature:(f,l)=>{
  l.bindPopup(popup(`Isoyeta de ${fmt(f.properties.mm)} mm`,[['Variable','Precipitación acumulada enero–abril de 2017'],['Fuente','SENAMHI · PISCOp v3.0'],['Intervalo','200 mm']]));
 }});
}
function sampleClimate(latlng){
  if(!activeClimateGrid)return;
  const g=activeClimateGrid,b=g.bounds;
  const x=Math.floor((latlng.lng-b[0][1])/(b[1][1]-b[0][1])*g.width);
  const y=Math.floor((b[1][0]-latlng.lat)/(b[1][0]-b[0][0])*g.height);
  if(x<0||y<0||x>=g.width||y>=g.height)return;
  const value=g.values[y*g.width+x];if(value===null||value===undefined)return;
  const title=current==='m04'?'Precipitación acumulada':'Anomalía porcentual';
  const unit=current==='m04'?'mm':'%';
  L.popup({maxWidth:290}).setLatLng(latlng).setContent(popup(`${title}: ${fmt(value,1)} ${unit}`, [
     ['Periodo','Enero–abril de 2017'],
     ['Referencia',current==='m04'?'Precipitación total':'Climatología 1991–2020'],
     ['Resolución de origen','0,1° (aprox. 10–11 km)'],
     ['Advertencia','Valor grillado con remuestreo de visualización; no es una medición en campo']
  ])).openOn(map);
}
map.on('click',e=>{if(current.startsWith('m05'))sampleHazard(e.latlng);else if(current.startsWith('m04'))sampleClimate(e.latlng)});
function addReferenceLink(mode){if(!mode.startsWith('m04'))return;const sheet=sheetAssets[modes[mode].sheet];const note=L.control({position:'bottomright'});note.onAdd=()=>{let div=L.DomUtil.create('div');div.style.cssText='background:#ffffffed;border-radius:9px;padding:11px;width:268px;box-shadow:0 4px 17px #0003;font-size:11px;color:#34576c;line-height:1.5';div.innerHTML=`<b>Referencia cartográfica A3</b><div style="color:#6d8491;margin:4px 0">Lámina original A3 para contrastar con la capa SIG interactiva.</div><img src="${sheet.img}" alt="Previsualización de lámina" style="width:100%;height:145px;object-fit:contain;background:#eef3f5;border-radius:5px"/><button id="refsheet" style="margin-top:7px;background:#0e6e96;color:white;border:0;padding:8px 11px;border-radius:5px;width:100%;font-weight:700">Ampliar lámina A3 ↗</button>`;L.DomEvent.disableClickPropagation(div);return div;};note.addTo(map);currentLayers.push(note);document.getElementById('refsheet')?.addEventListener('click',sourceSheet)}
async function showMode(mode,rebuildToggles=true){if(!modes[mode])return;const id=++switchId;current=mode;history.replaceState(null,'',location.pathname+`?map=${mode}`);clearLayers();nav();updateHeader(mode);metrics(mode);setLegend(mode);if(rebuildToggles)setToggleOptions(mode);$$('#sidebar').classList.remove('open');$$('#map-status').classList.add('loading');$$('#map-status').textContent='Cargando datos territoriales…';try{
 if(!boundaryLayer)boundaryLayer=await prepareBoundaries();if(id!==switchId)return;
 const opts=[];
 if(mode==='m01'){addLayer(await makeProvince('m01'));if(overlayVis.capitales)addLayer(await makeCapitals(true));if(overlayVis.centros){if(map.getZoom()<10)$$('#map-status').textContent='Acerca el mapa al nivel 10 para distinguir los centros poblados.';addLayer(await makeCenters())}if(overlayVis.rios)addLayer(await makeRivers());}
 if(mode==='m02a'||mode==='m02b'){if(mode==='m02a')addLayer(await makeAgriculture());else addLayer(await makeMining());for(const type of ['vecinal','departamental','nacional'])if(overlayVis[type])addLayer(await makeRoads(type));if(overlayVis.capitales)addLayer(await makeCapitals(false));}
 if(mode==='m03'){addLayer(await makeVuln(true));if(overlayVis.provincias)addLayer(await makeProvince('ref'));if(overlayVis.capitales)addLayer(await makeCapitals(true));}
 if(mode.startsWith('m04')){await setClimate(mode);if(overlayVis.provincias)addLayer(await makeProvince('ref'));if(overlayVis.isoyetas)addLayer(await makeIsohyets());if(overlayVis.rios)addLayer(await makeRivers());if(overlayVis.capitales)addLayer(await makeCapitals(true));}
 if(mode.startsWith('m05')){await setHazard(mode);if(overlayVis.rios)addLayer(await makeRivers());if(overlayVis.vuln)addLayer(await makeVuln(false));if(overlayVis.provincias)addLayer(await makeProvince('ref'));}
 addLayer(boundaryLayer);if(id!==switchId){clearLayers();return;}
// La antigua miniatura A3 flotante ocultaba una gran parte de Cajamarca.
// La lámina se abre desde los botones visibles fuera del área cartográfica.
 $$ ('#map-status').classList.remove('loading');$$('#map-status').textContent=mode.startsWith('m05')?'Haz clic sobre una zona coloreada para consultar su categoría de susceptibilidad.':mode.startsWith('m04')?'Haz clic sobre Cajamarca para consultar el valor climático estimado en esa ubicación.':'Haz clic sobre las entidades para consultar sus atributos.';
 map.invalidateSize();
 requestAnimationFrame(()=>{if(id===switchId)fitCajamarca()});
 }catch(error){console.error(error);$$('#map-status').classList.remove('loading');$$('#map-status').textContent='Error de capa SIG: '+(error?.message||'No se pudo cargar el archivo')+'. Prueba con Ver lámina.';}
}
$$('#mapnav').addEventListener('click',()=>{});
$$('#basemap-select').addEventListener('change',e=>{basemapErrors=0;map.removeLayer(baseVisible);baseVisible=tiles[e.target.value]||tiles.local;baseVisible.addTo(map);if(baseVisible!==tiles.local)baseVisible.bringToBack();});
$$('#opacity').addEventListener('input',e=>{$$('#opacity-number').textContent=`${e.target.value} %`;if(activeHazard)activeHazard.setOpacity(e.target.value/100);if(activeClimateOverlay)activeClimateOverlay.setOpacity(e.target.value/100);});
$$('#reset-btn').addEventListener('click',fitCajamarca);
$$('#zoomplus').addEventListener('click',()=>map.zoomIn());$$('#zoomminus').addEventListener('click',()=>map.zoomOut());
$$('#full-btn').addEventListener('click',()=>{const el=$$('.map-wrap');if(!document.fullscreenElement)el.requestFullscreen?.();else document.exitFullscreen?.();});
$$('#menu-toggle').addEventListener('click',()=>$$('#sidebar').classList.toggle('open'));
$$('#source-btn').addEventListener('click',sourceSheet);$$('#open-sheet').addEventListener('click',sourceSheet);
$$('#modal-close').addEventListener('click',closeSheet);$$('#modal-backdrop').addEventListener('click',closeSheet);
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeSheet()});
$$('#clear-selection').addEventListener('click',()=>map.closePopup());
$$('#download-btn').addEventListener('click',()=>{const datasets={m01:'provincias',m02a:'agricultura',m02b:'mineria',m03:'vulnerabilidad',m05a:null,m05b:null,m04:null,m04b:null};const n=datasets[current];if(n){const a=document.createElement('a');a.href=`data/${n}.geojson`;a.download=`cajamarca_${n}.geojson`;a.click()}else if(current.startsWith('m05')){const a=document.createElement('a');a.href=`data/${current==='m05a'?'inundacion':'movimientos'}.png`;a.download=`cajamarca_susceptibilidad_${current}.png`;a.click()}else if(current.startsWith('m04')){const file=current==='m04'?'PPT_CAJ_2017_FINAL.tif':'ANOMALIA_CAJ_ESTADISTICAS.tif';const a=document.createElement('a');a.href=`assets/sig/${file}`;a.download=file;a.click();}else sourceSheet();});
$$('#search').addEventListener('input',e=>{const q=e.target.value.trim().toLocaleLowerCase('es-PE');const matches=q.length>=2?searchIndex.filter(x=>`${x.name} ${x.sub||''}`.toLowerCase().includes(q)).slice(0,8):[];$$('#search-results').innerHTML=matches.map((x,i)=>`<div class="search-result" data-search="${i}"><strong>${esc(x.name)}</strong><small>${esc(x.type)}${x.sub?' · '+esc(x.sub):''}</small></div>`).join('');$$('#search-results').querySelectorAll('[data-search]').forEach(el=>el.addEventListener('click',()=>{let x=matches[Number(el.dataset.search)];map.fitBounds(x.bounds.pad(.15),{maxZoom:11});$$('#search').value=x.name;$$('#search-results').innerHTML='';}));});
showMode(current,false);
})();
