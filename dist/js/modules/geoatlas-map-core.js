/* ============================================================
   GeoAtlas – GeoMap (module bản đồ dùng chung, dựa trên Leaflet)
   - Nạp provinces.geojson (34 tỉnh/thành sau sáp nhập 2025) và tô màu theo vùng
   - Chế độ tô màu: 'region' | 'terrain' | 'climate' | 'population' | 'economy'
   - Nhãn vùng, vòng tròn biển đảo, ghim địa danh, popup, chọn vùng, flyTo
   - Tự nạp Leaflet nếu trang chưa có (assets/vendor/leaflet)
   ============================================================ */
(function () {
  const PROVINCE_REGION = {
    // Trung du và miền núi Bắc Bộ
    cao_bang: 'tdmnbb', tuyen_quang: 'tdmnbb', dien_bien: 'tdmnbb', lai_chau: 'tdmnbb', son_la: 'tdmnbb',
    lao_cai: 'tdmnbb', thai_nguyen: 'tdmnbb', lang_son: 'tdmnbb', quang_ninh: 'tdmnbb', bac_ninh: 'tdmnbb', phu_tho: 'tdmnbb',
    // Đồng bằng sông Hồng
    ha_noi: 'dbsh', hai_phong: 'dbsh', hung_yen: 'dbsh', ninh_binh: 'dbsh',
    // Bắc Trung Bộ
    thanh_hoa: 'btb', nghe_an: 'btb', ha_tinh: 'btb', quang_tri: 'btb', hue: 'btb',
    // Duyên hải Nam Trung Bộ
    da_nang: 'dhntb', quang_ngai: 'dhntb', khanh_hoa: 'dhntb',
    // Tây Nguyên
    gia_lai: 'tn', dak_lak: 'tn', lam_dong: 'tn',
    // Đông Nam Bộ
    dong_nai: 'dnb', ho_chi_minh: 'dnb', tay_ninh: 'dnb',
    // Đồng bằng sông Cửu Long
    dong_thap: 'dbscl', vinh_long: 'dbscl', an_giang: 'dbscl', can_tho: 'dbscl', ca_mau: 'dbscl'
  };
  const ELEV_BANDS = [200, 500, 1000, 2000];
  const TEMP_BINS = [20, 23.5, 25.5];
  const FALLBACK = {
    terrain: { palette: ['#D9F2C9', '#F4EEA8', '#E8C27A', '#B9783F', '#8A3B26'], labels: ['0–200 m', '200–500 m', '500–1.000 m', '1.000–2.000 m', 'Trên 2.000 m'] },
    climate: { palette: ['#8ECAE6', '#FFD166', '#F4A259', '#E76F51'], labels: ['Dưới 20°C', '20–23,5°C', '23,5–25,5°C', 'Trên 25,5°C'] },
    population: { palette: ['#3f5b55', '#6f9a8a', '#e9c77a', '#d9735a'], labels: ['Dưới 150 người/km²', '150–400 người/km²', '400–800 người/km²', 'Trên 800 người/km²'] },
    economy: { palette: ['#5b6f8a', '#4f9d9a', '#e9c77a', '#f08a5d'], labels: ['Kinh tế biển – đảo', 'Nông – lâm – thủy sản', 'Công nghiệp – dịch vụ năng động', 'Trung tâm kinh tế lớn'] }
  };
  const esc = (s) => String(s === undefined || s === null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  let geoCache = null;
  function loadGeo() {
    if (geoCache) return Promise.resolve(geoCache);
    return fetch('assets/data/provinces.geojson').then((r) => { if (!r.ok) throw new Error('Không tải được provinces.geojson'); return r.json(); }).then((g) => { geoCache = g; return g; });
  }
  function loadLeaflet() {
    if (window.L) return Promise.resolve(window.L);
    return new Promise((resolve, reject) => {
      if (!document.querySelector('link[href*="leaflet.css"]')) {
        const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'assets/vendor/leaflet/leaflet.css'; document.head.appendChild(l);
      }
      const s = document.createElement('script');
      s.src = 'assets/vendor/leaflet/leaflet.js';
      s.onload = () => window.L ? resolve(window.L) : reject(new Error('Leaflet không khả dụng'));
      s.onerror = () => reject(new Error('Không tải được thư viện bản đồ (Leaflet).'));
      document.head.appendChild(s);
    });
  }
  const bandOfElev = (m) => { let i = 0; while (i < ELEV_BANDS.length && m >= ELEV_BANDS[i]) i++; return i; };
  const binOfTemp = (t) => { let i = 0; while (i < TEMP_BINS.length && t >= TEMP_BINS[i]) i++; return i; };

  function layerByCode(layers, code) {
    return (layers || []).find((l) => l.code === code) || null;
  }
  function paletteOf(layers, code) {
    const l = layerByCode(layers, code);
    const fb = FALLBACK[code] || FALLBACK.terrain;
    return { palette: (l && l.palette && l.palette.length) ? l.palette : fb.palette, labels: (l && l.labels && l.labels.length) ? l.labels : fb.labels, layer: l };
  }

  /**
   * Tạo bản đồ trong phần tử `el`.
   * opts: { regions, layers, layerData, places, mode, layerId, selectedId, doneIds, pulseId,
   *         onRegionClick(id), onPlaceClick(place), placePopup(place) -> html, mini, scrollWheelZoom, center, zoom }
   */
  async function create(el, opts) {
    opts = opts || {};
    if (!el) throw new Error('Thiếu phần tử bản đồ');
    const L = await loadLeaflet();
    const [geo, dbRegions, dbLayers, dbPlaces, dbLayerData] = await Promise.all([
      loadGeo(),
      opts.regions ? Promise.resolve(opts.regions) : GeoDB.list('regions'),
      opts.layers ? Promise.resolve(opts.layers) : GeoDB.list('mapLayers'),
      opts.places ? Promise.resolve(opts.places) : GeoDB.list('places'),
      opts.layerData ? Promise.resolve(opts.layerData) : GeoDB.list('layerData')
    ]);

    const state = {
      regions: dbRegions || [], layers: (dbLayers || []).slice().sort((a, b) => (a.order || 0) - (b.order || 0)), layerData: dbLayerData || [],
      places: dbPlaces || [], mode: opts.mode || 'region', layerId: opts.layerId || null,
      selectedId: opts.selectedId || null, doneIds: new Set(opts.doneIds || []), pulseId: opts.pulseId || null,
      onRegionClick: opts.onRegionClick || null, onPlaceClick: opts.onPlaceClick || null,
      placePopup: opts.placePopup || null, mini: !!opts.mini,
      showPlaces: opts.showPlaces !== false, showLabels: opts.showLabels !== false, showSea: opts.showSea !== false
    };
    const regionById = {}; state.regions.forEach((r) => { regionById[r.id] = r; });
    state.regionById = regionById;

    const map = L.map(el, {
      zoomControl: opts.mini ? false : true, attributionControl: !opts.mini,
      minZoom: opts.mini ? 5 : 4, maxZoom: opts.mini ? 8 : 10,
      maxBounds: [[3, 94], [27.5, 122]], maxBoundsViscosity: 0.8,
      scrollWheelZoom: opts.scrollWheelZoom === true, dragging: !opts.mini || opts.dragging === true, doubleClickZoom: !opts.mini,
      tap: true
    });
    if (opts.center) map.setView(opts.center, opts.zoom || 6); else map.fitBounds([[8.5, 102.8], [22.8, 116]]);

    // Lớp nền OSM + phát hiện mất kết nối
    let tileErr = 0, offline = false;
    const tiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'
    });
    tiles.on('tileerror', () => {
      tileErr++;
      if (tileErr >= 3 && !offline) {
        offline = true; el.classList.add('offline');
        if (typeof opts.onTileError === 'function') opts.onTileError();
      }
    });
    tiles.addTo(map);

    /* ---- Tô màu theo chế độ ---- */
    function colorFor(rid) {
      const r = regionById[rid];
      if (!r) return { color: '#5c6f6a', label: '' };
      if (state.mode === 'region') return { color: r.color, label: '' };
      if (state.mode === 'terrain') {
        const p = paletteOf(state.layers, 'terrain'); const i = bandOfElev(r.elev);
        return { color: p.palette[Math.min(i, p.palette.length - 1)], label: p.labels[Math.min(i, p.labels.length - 1)] || '' };
      }
      if (state.mode === 'climate') {
        const p = paletteOf(state.layers, 'climate'); const i = binOfTemp(r.temp);
        return { color: p.palette[Math.min(i, p.palette.length - 1)], label: p.labels[Math.min(i, p.labels.length - 1)] || '' };
      }
      // population | economy | layerId trực tiếp
      let lid = state.layerId;
      if (!lid) { const l = layerByCode(state.layers, state.mode); lid = l ? l.id : null; }
      const layer = state.layers.find((l) => l.id === lid) || layerByCode(state.layers, state.mode);
      const pal = (layer && layer.palette && layer.palette.length) ? layer.palette : ['#5b6f8a', '#4f9d9a', '#e9c77a', '#f08a5d'];
      const ld = state.layerData.find((d) => d.layerId === (layer ? layer.id : lid) && d.regionId === rid);
      if (!ld) return { color: '#5c6f6a', label: '' };
      const i = Math.max(0, Math.min((ld.level || 1) - 1, pal.length - 1));
      return { color: pal[i], label: (layer && layer.labels && layer.labels[i]) || '' };
    }

    function styleFor(feature) {
      const rid = PROVINCE_REGION[feature.properties.codeName];
      if (!rid) return { fillColor: '#5c6f6a', fillOpacity: 0.5, color: '#1b2927', weight: 0.8 };
      const c = colorFor(rid).color;
      const dim = state.selectedId && state.selectedId !== rid;
      const isSel = state.selectedId && state.selectedId === rid;
      return {
        fillColor: c, fillOpacity: dim ? 0.28 : (isSel ? 0.88 : 0.66),
        color: isSel ? '#ffffff' : '#163836', weight: isSel ? 2.6 : 1, opacity: dim ? 0.5 : 1
      };
    }

    const geoLayer = L.geoJSON(geo, {
      style: styleFor,
      onEachFeature(feature, layer) {
        const rid = PROVINCE_REGION[feature.properties.codeName];
        layer.bindTooltip(esc(feature.properties.name), { sticky: true, direction: 'top', className: 'maptip', opacity: 0.95 });
        layer.on('click', () => {
          if (rid && opts.onProvinceClick) opts.onProvinceClick(feature.properties, rid, layer.getBounds());
          else if (rid && state.onRegionClick) state.onRegionClick(rid);
        });
        layer.on('mouseover', () => { if (!state.mini) layer.setStyle({ weight: 2.4, color: '#e9c77a', fillOpacity: 0.85 }); });
        layer.on('mouseout', () => geoLayer.resetStyle(layer));
      }
    }).addTo(map);

    /* ---- Vùng biển đảo (vòng tròn) + nhãn + ghim ---- */
    const seaLayers = {}, labelMarkers = {}, boundsByRegion = {};
    // Tính bounds cho từng vùng từ polygon tỉnh
    geo.features.forEach((f) => {
      const rid = PROVINCE_REGION[f.properties.codeName]; if (!rid) return;
      const b = L.geoJSON(f).getBounds();
      if (!boundsByRegion[rid]) boundsByRegion[rid] = L.latLngBounds(b.getSouthWest(), b.getNorthEast());
      else boundsByRegion[rid].extend(b);
    });

    const seaGroup = L.layerGroup().addTo(map);
    state.regions.filter((r) => r.sea).forEach((r) => {
      const circle = L.circle(r.center, {
        radius: r.radius || 100000, color: r.color, weight: 2.5, dashArray: '8 8',
        fillColor: r.color, fillOpacity: state.selectedId === r.id ? 0.45 : 0.24, interactive: true
      });
      circle.on('click', () => { if (state.onRegionClick) state.onRegionClick(r.id); });
      circle.on('mouseover', () => circle.setStyle({ fillOpacity: 0.42 }));
      circle.on('mouseout', () => circle.setStyle({ fillOpacity: state.selectedId === r.id ? 0.45 : 0.24 }));
      circle.bindTooltip(esc(r.name), { sticky: true, direction: 'top', className: 'maptip', opacity: 0.95 });
      circle.addTo(seaGroup);
      seaLayers[r.id] = circle;
      boundsByRegion[r.id] = circle.getBounds();
    });

    const labelGroup = L.layerGroup().addTo(map);
    function renderLabels() {
      labelGroup.clearLayers();
      if (!state.showLabels) return;
      state.regions.filter((r) => r.visible !== false && !r.archived && !r.sea).forEach((r) => {
        const html = '<div class="zlabel" style="background:' + esc(r.color) + ';color:#fff">' + esc(r.short || r.name) + '</div>';
        const m = L.marker(r.center, { icon: L.divIcon({ className: '', html, iconSize: null, iconAnchor: [0, 0] }), keyboard: false, zIndexOffset: 400 });
        m.on('click', () => { if (state.onRegionClick) state.onRegionClick(r.id); });
        m.addTo(labelGroup);
        labelMarkers[r.id] = m;
      });
    }

    const placeGroup = L.layerGroup().addTo(map);
    function renderPlaces() {
      placeGroup.clearLayers();
      if (!state.showPlaces) return;
      state.places.filter((p) => p.status !== 'archived' && p.status !== 'hidden' && p.status !== 'draft' && regionById[p.regionId] && regionById[p.regionId].visible !== false).forEach((p) => {
        const done = state.doneIds.has(p.id), pulse = state.pulseId === p.id;
        const html = '<div class="pin' + (done ? ' done' : '') + (pulse ? ' pulse' : '') + '" title="' + esc(p.name) + '">' +
          '<svg viewBox="0 0 24 30" aria-hidden="true"><path class="mast" d="M5 2.5V28"/><path class="flag" d="M5 3h15l-3.8 5 3.8 5H5z"/>' + (done ? '<text class="star" x="12.4" y="11.6">★</text>' : '') + '</svg></div>';
        const m = L.marker([p.lat, p.lon], {
          icon: L.divIcon({ className: '', html, iconSize: [24, 30], iconAnchor: [5, 29], popupAnchor: [6, -22] }),
          riseOnHover: true, zIndexOffset: 600
        });
        if (state.placePopup) m.bindPopup(state.placePopup(p), { maxWidth: 270, minWidth: 200 });
        m.on('click', () => { if (state.onPlaceClick) state.onPlaceClick(p); });
        m.addTo(placeGroup);
      });
    }

    function applySelection() {
      geoLayer.setStyle(styleFor);
      Object.keys(seaLayers).forEach((rid) => {
        const r = regionById[rid];
        seaLayers[rid].setStyle({ color: r.color, fillColor: r.color, fillOpacity: state.selectedId === rid ? 0.46 : (state.selectedId ? 0.14 : 0.24), weight: state.selectedId === rid ? 3.5 : 2.5 });
      });
    }

    renderLabels(); renderPlaces();

    function openCard(card, latlng) {
      const popup = L.popup({ className: 'province-map-popup', maxWidth: Math.min(320, map.getSize().x - 72), minWidth: 140, maxHeight: Math.max(120, map.getSize().y - 76) })
        .setLatLng(latlng).setContent(card).openOn(map);
      card.addEventListener('toggle', () => popup.update(), true);
      card.addEventListener('error', () => requestAnimationFrame(() => { if (map.hasLayer(popup)) popup.update(); }), true);
      return popup;
    }

    const api = {
      L, map, el, geo, state,
      get regions() { return state.regions; },
      get layers() { return state.layers; },
      get layerData() { return state.layerData; },
      get places() { return state.places; },
      colorFor(rid) { return colorFor(rid); },
      paletteOf(code) { return paletteOf(state.layers, code); },
      /** Đổi chế độ tô màu. mode: 'region' | 'terrain' | 'climate' | 'population' | 'economy' | 'layerId tuỳ ý' */
      setMode(mode, layerId) {
        state.mode = mode || 'region'; state.layerId = layerId || null;
        applySelection();
        return api;
      },
      /** Cập nhật dữ liệu lớp (sau khi giáo viên sửa palettes/nhãn/level). */
      refreshData(layers, layerData) {
        if (layers) state.layers = layers.slice().sort((a, b) => (a.order || 0) - (b.order || 0));
        if (layerData) state.layerData = layerData;
        applySelection();
        return api;
      },
      refreshRegions(regions) {
        if (!regions) return api;
        state.regions.length = 0; regions.forEach((r) => state.regions.push(r));
        Object.keys(regionById).forEach((k) => delete regionById[k]);
        state.regions.forEach((r) => { regionById[r.id] = r; });
        renderLabels(); applySelection();
        return api;
      },
      select(rid) { state.selectedId = rid || null; applySelection(); return api; },
      setPlaces(places, opts2) {
        if (places) state.places = places;
        if (opts2 && opts2.doneIds) state.doneIds = new Set(opts2.doneIds);
        if (opts2 && 'pulseId' in opts2) state.pulseId = opts2.pulseId;
        renderPlaces();
        return api;
      },
      showPlaces(v) { state.showPlaces = !!v; renderPlaces(); return api; },
      showLabels(v) { state.showLabels = !!v; renderLabels(); return api; },
      showSea(v) { state.showSea = !!v; if (v) seaGroup.addTo(map); else map.removeLayer(seaGroup); return api; },
      showProvince(code, content) {
        const layer = geoLayer.getLayers().find((item) => item.feature.properties.codeName === code);
        if (!layer) return api;
        const bounds = layer.getBounds();
        const geometry = layer.feature.geometry;
        const polygons = geometry.type === 'MultiPolygon' ? geometry.coordinates : [geometry.coordinates];
        const width = bounds.getEast() - bounds.getWest();
        const height = bounds.getNorth() - bounds.getSouth();
        const lonScale = Math.cos(bounds.getCenter().lat * Math.PI / 180);
        const scale = Math.min(116 / (width * lonScale), 66 / height);
        const center = bounds.getCenter();
        const outline = polygons.flatMap((rings) => rings.map((ring) => 'M' + ring.map(([lon, lat]) =>
          (64 + (lon - center.lng) * lonScale * scale).toFixed(1) + ',' + (39 - (lat - center.lat) * scale).toFixed(1)
        ).join('L') + 'Z')).join('');
        map.stop().fitBounds(bounds, { padding: [24, 24], maxZoom: 8, animate: false });
        const card = content('<svg class="province-outline" viewBox="0 0 128 78" role="img" aria-label="Đường viền tỉnh trên bản đồ"><path d="' + outline + '" fill-rule="evenodd"/></svg>');
        openCard(card, center);
        return api;
      },
      showSeaRegion(rid, content) {
        const r = regionById[rid];
        const bounds = boundsByRegion[rid];
        if (!r || !bounds) return api;
        map.stop().fitBounds(bounds, { padding: [24, 24], maxZoom: 6, animate: false });
        openCard(content(), r.center);
        return api;
      },
      closePopup() { map.closePopup(); return api; },
      boundsOf(rid) { return boundsByRegion[rid] || null; },
      focusRegion(rid, o) {
        o = o || {};
        const b = boundsByRegion[rid];
        if (rid && regionById[rid] && regionById[rid].sea && seaLayers[rid]) {
          const r = regionById[rid];
          map.flyTo(r.center, o.zoom || 6, { duration: 0.6, animate: o.animate });
        } else if (b) {
          map.flyToBounds(b, { padding: [30, 30], maxZoom: o.maxZoom || 7, duration: 0.6, animate: o.animate });
        }
        state.selectedId = rid || null; applySelection();
        return api;
      },
      focusPlace(place, zoom) {
        if (!place) return api;
        map.flyTo([place.lat, place.lon], zoom || Math.max(map.getZoom(), 7), { duration: 0.6 });
        return api;
      },
      openPlace(placeId) {
        placeGroup.eachLayer((m) => { const ll = m.getLatLng(); const p = state.places.find((x) => Math.abs(x.lat - ll.lat) < 1e-6 && Math.abs(x.lon - ll.lng) < 1e-6); if (p && p.id === placeId) { m.openPopup(); map.flyTo(ll, Math.max(map.getZoom(), 7), { duration: 0.5 }); } });
        return api;
      },
      resetView() { map.flyToBounds([[8.5, 102.8], [22.8, 116]], { duration: 0.6 }); return api; },
      invalidate() { setTimeout(() => map.invalidateSize(), 60); return api; },
      resize() { map.invalidateSize(); return api; },
      destroy() { try { map.remove(); } catch (e) {} }
    };
    api._placeGroup = placeGroup;
    if (typeof opts.onReady === 'function') opts.onReady(api);
    return api;
  }

  let sceneRequest = 0;
  function setRegionScene(region) {
    const request = ++sceneRequest;
    let scene = document.getElementById('region-scene');
    if (!region?.image) { scene?.replaceChildren(); return; }
    if (!scene) {
      scene = document.createElement('div');
      scene.id = 'region-scene';
      scene.className = 'region-scene';
      scene.setAttribute('aria-hidden', 'true');
      document.body.prepend(scene);
    }
    if (scene.firstElementChild?.getAttribute('src') === region.image) return;
    const image = new Image();
    image.alt = '';
    image.decoding = 'async';
    image.onload = () => { if (request === sceneRequest) scene.replaceChildren(image); };
    image.onerror = () => { if (request === sceneRequest) scene.replaceChildren(); };
    image.src = region.image;
  }

  window.GeoMap = { create, loadGeo, loadLeaflet, PROVINCE_REGION, bandOfElev, binOfTemp, paletteOf, layerByCode, setRegionScene };
})();
