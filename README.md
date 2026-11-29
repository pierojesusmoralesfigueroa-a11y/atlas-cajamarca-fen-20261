# Atlas geográfico interactivo de Cajamarca — UNMSM, 2026

Visor web estático basado en **Leaflet** y datos SIG procedentes de la [carpeta Google Drive entregada](https://drive.google.com/drive/u/0/folders/13sYZJj0jdl2fPU_W8MTx77-pNhJ4Q66P). Preparado para **GitHub Pages**, sin backend ni API key.

## Secciones del visor

| Sección | Datos / comportamiento |
|---|---|
| **01. Población** | 13 provincias, coropleta de densidad de población, capitales, atributos y búsqueda |
| **02A. Agricultura y vías** | Áreas agrícolas, red nacional, departamental y vecinal, capitales |
| **02B. Catastro minero y vías** | Derechos mineros según estado, red vial y popups con atributos |
| **03. Vulnerabilidad** | 127 distritos, categorías `VULN_CLASE`, indicadores `IVSE_SCORE` y fragilidad |
| **04. Isoyetas** | **Capa raster interactiva** de precipitación enero–abril 2017 y **31 isoyetas vectoriales**; clic para consultar mm; lámina A3 disponible |
| **04B. Anomalías** | **Capa raster interactiva** de anomalías 2017 frente a 1991–2020; clic para consultar %; lámina A3 disponible |
| **05A. Inundación** | Vista georreferenciada derivada de `CAJ_INUNDACION_DEPURADA` |
| **05B. Movimientos en masa** | Vista georreferenciada derivada de `CAJ_MOV_MASA_DEPURADA` |

### Controles interactivos

- Activar/desactivar vías, ríos, capitales y vulnerabilidad distrital para un contraste **visual** (no un mapa de riesgo calculado).
- Buscar provincias o distritos, ajustar opacidad y seleccionar tres tipos de mapa base.
- Consultar atributos al hacer clic sobre provincias, distritos, vías, derechos mineros y centros poblados.
- Consultar la **categoría** de susceptibilidad mediante un clic sobre la representación de 180 m.
- Descargar capas GeoJSON y abrir los PDFs originales de las láminas proporcionadas.
- Vista adaptativa para equipos de escritorio y pantallas pequeñas.

## Organización

- `index.html`: interfaz de usuario.
- `styles.css`: diseño y presentación responsiva.
- `app.js`: estados, leyendas, capas y consultas.
- `data/*.geojson`: datos vectoriales simplificados para el navegador y reproyectados a EPSG:4326, incluidas 31 isoyetas de 200 mm.
- `data/precipitacion.png`, `data/anomalias.png`: superficies climáticas georreferenciadas de visualización WGS84.
- `data/precipitacion-grid.json`, `data/anomalias-grid.json`: valores de consulta en rejilla WGS84; no equivalen a la resolución nativa.
- `assets/sig/*.tif`: GeoTIFF originales descargables, en EPSG:32717.
- `data/inundacion.png`, `data/movimientos.png`: cuadrículas georreferenciadas de susceptibilidad para visualización web.
- `data/*.json`: límites en WGS84, tamaño de píxel, códigos y colores de las cuadrículas.
- `assets/laminas/*`: mapas aportados, en PDF y vistas previas ligeras.
- `.nojekyll`: compatibilidad de GitHub Pages.

## Fuentes de datos

**Carpeta MAPA_01:** `Cajamarca_Provincias_Base_Int1.gpkg`, 13 polígonos provinciales y atributos de población, densidad y pobreza.

**Carpeta MAPA_02_03 / PROCESADOS:** `Mapa2_Economia_Conectividad.gpkg`, con 401 tramos de red nacional, 90 departamentales, 7 544 vecinales, 152 polígonos de agricultura con hectáreas positivas, 2 435 registros catastrales, 127 capitales y 8 948 centros poblados no capitales. `Mapa3_Vulnerabilidad_127_Distritos.gpkg`, con 127 distritos y atributos socioeconómicos.

**Carpeta MAPA_4_5 / Default.gdb:** `CAJ_INUNDACION_DEPURADA` (118 473 entidades) y `CAJ_MOV_MASA_DEPURADA` (141 272 entidades), ambas con códigos de clase y control de superposiciones. Se extrajeron de la geodatabase enlazada por el autor.

**Mapas recibidos en PDF:** `MAPA_02_ACTIV_PRODUCTIVAS_CONECTIVIDAD_VIAL`, `MAPA_03_VULNERABILIDAD_SOCIOECONOMICA`, `MAPA_04_PRECIPITACIONES_CAJAMARCA`, `LAYOUT_ANOMALIAS_2017` y `MAPA_05_SUSCEPTIBILIDAD`.

Se conservan los créditos institucionales mostrados en las láminas proporcionadas (INEI, MIDAGRI, MTC, INGEMMET, SENAMHI, ANA y UNMSM según corresponda). Antes de difusión pública definitiva, verificar licencias y condiciones de reproducción de cada fuente.

## Precisiones metodológicas

1. Los vectores web se simplificaron geométricamente y reproyectaron de WGS 84 / UTM 17S (EPSG:32717) a WGS84 geográfico (EPSG:4326); Leaflet los representa en un mapa Web Mercator.
2. **Inundación y movimientos en masa** usan cuadrículas de ~180 m generadas directamente de las capas depuradas. Esta generalización solo sirve para navegación y consulta aproximada: para análisis detallado se debe emplear la geodatabase original de ArcGIS Pro.
3. Las clases `GRIDCODE = -1` son **conflictos de clasificación QA**, no una clase oficial; para movimientos en masa `GRIDCODE = 0` no tiene nivel definido en la leyenda oficial consultada.
4. **Movimientos en masa** no equivale exclusivamente a **huaicos** (flujos de detritos); la cartografía es de susceptibilidad general.
5. **Vulnerabilidad socioeconómica** no equivale a riesgo territorial. La interfaz permite superponer información visualmente, pero no calcula niveles de riesgo ni daños esperados.
6. La carpeta Drive fue actualizada y ahora incluye `PISCOp_m.nc`, GeoTIFF de precipitación acumulada y anomalía de 2017, además de `ISOYETAS_CAJ_2017_FINAL.shp`. Las imágenes web de los mapas 4 y 4B están georreferenciadas y los valores son consultables por clic. **El remuestreo bilineal y el relleno de los bordes de visualización no aumentan la resolución original de 0,1° ni equivalen a una medición puntual**. Los archivos originales se incluyen en `assets/sig` y conservan EPSG:32717. El NetCDF de 56,5 MB está verificado en Drive, pero no se redistribuye dentro del visor para evitar duplicación y peso.
7. La referencia geográfica utilizada para geolocalización de los mapas se deriva de los datos SIG originales, no de coordenadas inferidas a partir de las imágenes.

## Probarlo localmente

No abras `index.html` directamente como archivo `file://`, porque los navegadores pueden bloquear `fetch()` de archivos locales. Abre una terminal en la carpeta descomprimida y ejecuta:

```bash
python -m http.server 8000
```

Luego abre `http://localhost:8000`. Necesitas conexión a Internet para la biblioteca Leaflet y los mapas base, pero **las capas temáticas están almacenadas dentro del proyecto**.

## Publicar en GitHub Pages

1. Desde tu cuenta GitHub **`pierojesusmoralesfigueroa-a11y`**, crea un repositorio público nuevo llamado, por ejemplo, **`atlas-cajamarca-fen-2026`**, vacío (sin README inicial).
2. **Descomprime** el archivo ZIP. Debes subir su contenido, no el ZIP cerrado. Conserva la estructura: `index.html`, `styles.css`, `app.js`, `data/`, `assets/`, `.nojekyll`, `README.md`.
3. Con Git instalado, ejecuta estos comandos dentro de la carpeta que contiene `index.html`:

   ```bash
   git init
   git add .
   git commit -m "Publicar visor geográfico Cajamarca 2026"
   git branch -M main
   git remote add origin https://github.com/pierojesusmoralesfigueroa-a11y/atlas-cajamarca-fen-2026.git
   git push -u origin main
   ```

4. En GitHub abre **Settings → Pages → Build and deployment → Deploy from a branch**, elige `main` y `/(root)`, y guarda.
5. La URL pública **esperada, una vez habilitada la publicación**, será `https://pierojesusmoralesfigueroa-a11y.github.io/atlas-cajamarca-fen-2026/`. No debe considerarse publicada hasta que GitHub confirme el sitio.

Si utilizas GitHub Desktop, puedes publicar estos archivos desde allí sin usar comandos.

## Verificaciones para el docente

Las láminas originales ya incluyen leyendas, orientación, grillas, escalas y localización nacional. Para el **visor**, verifica en navegación: cambios de tema, símbolos de categorías, popups, imágenes, filtros y carga desde GitHub Pages. El panel de susceptibilidad muestra los resultados obtenidos en ArcGIS Pro, no un escenario nuevo de riesgo.

**Elaboración:** atlas de trabajo de Geografía Humana, Escuela Profesional de Ingeniería Geográfica, Universidad Nacional Mayor de San Marcos. Noviembre de 2026.

## Actualización 1.1 — Datos climáticos originales incorporados

Revisión de Google Drive: `MAPA_4_5/FEN_CAJAMARCA/03_RESULTADOS_SIG` contiene `PPT_CAJ_2017_FINAL.tif`, `PPT_CAJ_2017_UTM.tif`, `ANOMALIA_CAJ_ESTADISTICAS.tif`, `ANOMALIA_2017_UTM.tif`, `CLIMA_ENE_ABR_1991_2020.tif` y `ISOYETAS_CAJ_2017_FINAL.shp`. En `01_ORIGINALES/PRECIPITACION_PISCO` está `PISCOp_m.nc`. Los mapas 4 y 4B usan valores de GeoTIFF originales y un remuestreo de visualización, con recorte al departamento y leyenda; se puede hacer clic para consulta.
