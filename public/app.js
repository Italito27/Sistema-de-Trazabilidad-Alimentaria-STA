const $ = (id) => document.getElementById(id);
const api = "/api";
let techMode = false;

function escapeHtml(s) {
  return String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function pretty(obj) {
  return JSON.stringify(obj, null, 2);
}

function log(msg) {
  const box = $("logBox");
  const time = new Date().toLocaleTimeString();
  box.innerHTML = `<div class="mb-2"><span class="text-slate-500">[${time}]</span> ${escapeHtml(msg)}</div>` + box.innerHTML;
}

function toast(message, ok = true) {
  $("toastMsg").textContent = message;
  $("toastDot").className = `h-2.5 w-2.5 rounded-full ${ok ? "bg-emerald-600" : "bg-rose-600"}`;
  $("toast").classList.remove("hidden");
  setTimeout(() => $("toast").classList.add("hidden"), 1800);
}

async function apiJson(path, options = {}) {
  const res = await fetch(path, {
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options,
  });

  const text = await res.text();
  let data;
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }

  if (!res.ok) {
    const msg = (data && data.error) ? data.error : `Error HTTP ${res.status}`;
    throw new Error(msg);
  }
  return data;
}

function setBadge(elId, ok, labelOk, labelNo) {
  const el = $(elId);
  el.textContent = ok ? labelOk : labelNo;
  el.className =
    "text-xs rounded-full px-3 py-1 border " +
    (ok ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-white text-slate-700 border-slate-200");
}

function setCurrentBatchId(id, code = null) {
  $("currentBatchId").textContent = id ?? "—";
  $("currentBatchText").textContent = id ? `#${id}${code ? ` — ${code}` : ""}` : "Ninguno";

  $("procBatchId").value = id ?? "";
  $("transBatchId").value = id ?? "";
  $("traceId").value = id ?? "";
}

function renderFriendlyTrace(trace) {
  const wrap = $("friendlyView");
  wrap.innerHTML = "";

  if (!trace || !trace.batch) {
    wrap.innerHTML = `<div class="rounded-2xl border bg-slate-50 p-4">
      <p class="text-sm text-slate-700"><b>No se encontró el lote.</b></p>
      <p class="text-xs text-slate-500 mt-1">Verifica el ID.</p>
    </div>`;
    return;
  }

  const b = trace.batch;
  const procs = trace.processings || [];
  const trans = trace.transports || [];

  const hasOrigin = true;
  const hasProc = procs.length > 0;
  const hasTrans = trans.length > 0;

  setBadge("badgeOrigin", hasOrigin, "Origen: listo ✅", "Origen: pendiente");
  setBadge("badgeProc", hasProc, "Transformación: listo ✅", "Transformación: pendiente");
  setBadge("badgeTrans", hasTrans, "Logística: listo ✅", "Logística: pendiente");

  // Origen
  wrap.innerHTML += `
    <div class="rounded-2xl border bg-white p-4">
      <p class="text-xs text-slate-500">Origen 🌱</p>
      <p class="mt-1 text-sm"><b>Lote:</b> ${escapeHtml(b.lot_code)} (ID ${b.id})</p>
      <p class="text-sm"><b>Cosecha:</b> ${escapeHtml(b.harvest_date)}</p>
    </div>
  `;

  // Transformación
  if (hasProc) {
    const p = procs[0]; // el más reciente
    wrap.innerHTML += `
      <div class="rounded-2xl border bg-white p-4">
        <p class="text-xs text-slate-500">Transformación 🧼📦</p>
        <div class="mt-2 flex flex-wrap gap-2">
          <span class="text-xs rounded-full px-3 py-1 border bg-slate-50">${p.washed ? "Lavado ✅" : "Lavado ❌"}</span>
          <span class="text-xs rounded-full px-3 py-1 border bg-slate-50">${p.packed ? "Empaquetado ✅" : "Empaquetado ❌"}</span>
          <span class="text-xs rounded-full px-3 py-1 border bg-slate-50">Calidad: ${escapeHtml(p.quality_grade)}</span>
        </div>
        ${p.notes ? `<p class="mt-2 text-sm text-slate-700"><b>Notas:</b> ${escapeHtml(p.notes)}</p>` : ""}
      </div>
    `;
  } else {
    wrap.innerHTML += `
      <div class="rounded-2xl border bg-slate-50 p-4">
        <p class="text-xs text-slate-500">Transformación 🧼📦</p>
        <p class="mt-1 text-sm text-slate-700"><b>Falta registrar la transformación.</b></p>
        <p class="text-xs text-slate-500 mt-1">Completa el Paso 2 para marcar lavado, empaquetado y calidad.</p>
      </div>
    `;
  }

  // Logística
  if (hasTrans) {
    const t = trans[0];
    wrap.innerHTML += `
      <div class="rounded-2xl border bg-white p-4">
        <p class="text-xs text-slate-500">Logística 🚚🌡️</p>
        <p class="mt-1 text-sm"><b>Temperatura:</b> ${escapeHtml(t.temperature_c)} °C</p>
        <p class="text-sm"><b>Entrega:</b> ${escapeHtml(t.delivery_date)}</p>
        ${t.carrier ? `<p class="text-sm"><b>Transportista:</b> ${escapeHtml(t.carrier)}</p>` : ""}
      </div>
    `;
  } else {
    wrap.innerHTML += `
      <div class="rounded-2xl border bg-slate-50 p-4">
        <p class="text-xs text-slate-500">Logística 🚚🌡️</p>
        <p class="mt-1 text-sm text-slate-700"><b>Falta registrar la logística.</b></p>
        <p class="text-xs text-slate-500 mt-1">Completa el Paso 3 para guardar temperatura y fecha de entrega.</p>
      </div>
    `;
  }

  // Estado final
  const complete = hasOrigin && hasProc && hasTrans;
  wrap.innerHTML += `
    <div class="rounded-2xl border p-4 ${complete ? "bg-emerald-50 border-emerald-200" : "bg-amber-50 border-amber-200"}">
      <p class="text-sm font-semibold">${complete ? "✅ Lote COMPLETO" : "⚠️ Lote INCOMPLETO"}</p>
      <p class="text-xs mt-1 text-slate-600">
        ${complete ? "Tiene origen, transformación y logística." : "Le faltan pasos. Completa lo pendiente arriba."}
      </p>
    </div>
  `;
}

async function checkHealth() {
  try {
    const h = await apiJson("/health");
    $("apiStatus").textContent = `Conexión: OK`;
    $("apiStatus").className = "text-xs rounded-full px-3 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200";
    log(`Conexión OK → ${h.service}`);
  } catch (e) {
    $("apiStatus").textContent = `Conexión: ERROR`;
    $("apiStatus").className = "text-xs rounded-full px-3 py-1 bg-rose-50 text-rose-700 border border-rose-200";
    log(`Conexión ERROR → ${e.message}`);
  }
}

async function createBatch() {
  const lot_code = $("lotCode").value.trim();
  const harvest_date = $("harvestDate").value;

  const data = await apiJson(`${api}/batches`, {
    method: "POST",
    body: JSON.stringify({ lot_code, harvest_date })
  });

  setCurrentBatchId(data.id, data.lot_code);
  toast("Origen guardado ✅");
  log(`Lote creado → id=${data.id} (${data.lot_code})`);
  await loadTrace(data.id);
}

async function createProcessing() {
  const batch_id = Number($("procBatchId").value);
  const washed = $("washed").checked;
  const packed = $("packed").checked;
  const quality_grade = $("qualityGrade").value;

  const data = await apiJson(`${api}/processings`, {
    method: "POST",
    body: JSON.stringify({ batch_id, washed, packed, quality_grade })
  });

  toast("Transformación guardada ✅");
  log(`Transformación registrada → processing id=${data.id} (batch ${data.batch_id})`);
  await loadTrace(batch_id);
}

async function createTransport() {
  const batch_id = Number($("transBatchId").value);
  const temperature_c = Number($("temperature").value);
  const delivery_date = $("deliveryDate").value;
  const carrier = $("carrier").value.trim();

  const data = await apiJson(`${api}/transports`, {
    method: "POST",
    body: JSON.stringify({ batch_id, temperature_c, delivery_date, carrier })
  });

  toast("Logística guardada ✅");
  log(`Logística registrada → transport id=${data.id} (batch ${data.batch_id})`);
  await loadTrace(batch_id);
}

async function loadTrace(id = null) {
  const batchId = id ?? Number($("traceId").value);
  const trace = await apiJson(`${api}/batches/${batchId}/trace`);

  // vista amigable
  renderFriendlyTrace(trace);

  // vista técnica opcional
  $("traceOut").textContent = pretty(trace);

  // set lote actual
  setCurrentBatchId(trace.batch?.id, trace.batch?.lot_code);

  toast("Historia cargada ✅");
  log(`Historia cargada → batch_id=${batchId}`);
}

async function loadBatches() {
  const rows = await apiJson(`${api}/batches`);
  const tbody = $("batchesTable");
  tbody.innerHTML = "";

  rows.slice(0, 12).forEach((b) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td class="py-2 pr-3 font-medium">${b.id}</td>
      <td class="py-2 pr-3">${escapeHtml(b.lot_code)}</td>
      <td class="py-2 pr-3">${escapeHtml(b.harvest_date)}</td>
      <td class="py-2 text-right">
        <button class="text-sm rounded-xl px-3 py-2 border bg-white hover:bg-slate-50 transition" data-id="${b.id}">
          Seleccionar
        </button>
      </td>
    `;
    tbody.appendChild(tr);
  });

  tbody.querySelectorAll("button[data-id]").forEach(btn => {
    btn.addEventListener("click", async () => {
      const id = Number(btn.getAttribute("data-id"));
      await loadTrace(id);
    });
  });

  log(`Lotes cargados (${rows.length}).`);
}

function copyTrace() {
  navigator.clipboard.writeText($("traceOut").textContent);
  toast("Copiado ✅");
}

function downloadTrace() {
  const txt = $("traceOut").textContent;
  const blob = new Blob([txt], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "trace.json";
  a.click();
  URL.revokeObjectURL(a.href);
  toast("Descargado ✅");
}

function toggleTech() {
  techMode = !techMode;
  $("techView").classList.toggle("hidden", !techMode);
  $("friendlyView").classList.toggle("hidden", techMode);
  $("toggleTechBtn").textContent = techMode ? "Modo simple" : "Modo técnico";
  toast(techMode ? "Modo técnico" : "Modo simple");
}

function wire() {
  $("refreshBtn").addEventListener("click", async () => {
    try {
      await checkHealth();
      await loadBatches();
      toast("Actualizado ✅");
    } catch (e) {
      toast(e.message, false);
    }
  });

  $("createBatchBtn").addEventListener("click", async () => {
    try { await createBatch(); } catch (e) { toast(e.message, false); log(`ERROR: ${e.message}`); }
  });

  $("createProcBtn").addEventListener("click", async () => {
    try { await createProcessing(); } catch (e) { toast(e.message, false); log(`ERROR: ${e.message}`); }
  });

  $("createTransBtn").addEventListener("click", async () => {
    try { await createTransport(); } catch (e) { toast(e.message, false); log(`ERROR: ${e.message}`); }
  });

  $("traceBtn").addEventListener("click", async () => {
    try { await loadTrace(); } catch (e) { toast(e.message, false); log(`ERROR: ${e.message}`); }
  });

  $("toggleTechBtn").addEventListener("click", toggleTech);
  $("copyTraceBtn").addEventListener("click", copyTrace);
  $("downloadTraceBtn").addEventListener("click", downloadTrace);

  $("loadBatchesBtn").addEventListener("click", async () => {
    try { await loadBatches(); toast("Listo ✅"); } catch (e) { toast(e.message, false); log(`ERROR: ${e.message}`); }
  });

  $("clearLogBtn").addEventListener("click", () => {
    $("logBox").innerHTML = "";
    toast("Mensajes limpios ✅");
  });
}

(async function init() {
  wire();
  await checkHealth();
  await loadBatches();
})();
