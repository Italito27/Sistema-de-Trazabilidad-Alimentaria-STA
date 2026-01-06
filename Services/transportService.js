const batchRepo = require("../repositories/batchRepository");
const transportRepo = require("../repositories/transportRepository");

function isISODate(s) {
  return typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s);
}

async function createTransport(dto) {
  const batch_id = Number(dto.batch_id);
  if (!Number.isInteger(batch_id) || batch_id <= 0) throw new Error("batch_id inválido.");

  const batch = await batchRepo.findBatchById(batch_id);
  if (!batch) throw new Error("No existe el lote para registrar logística.");

  const temperature_c = Number(dto.temperature_c);
  if (Number.isNaN(temperature_c)) throw new Error("temperature_c debe ser numérico.");
  if (temperature_c < 0 || temperature_c > 25) throw new Error("temperature_c fuera de rango (0 a 25°C).");

  const delivery_date = dto.delivery_date;
  if (!isISODate(delivery_date)) throw new Error("delivery_date debe ser YYYY-MM-DD.");

  return transportRepo.createTransport({
    batch_id,
    temperature_c,
    delivery_date,
    carrier: dto.carrier ? String(dto.carrier) : null
  });
}

async function listTransports() {
  return transportRepo.listTransports();
}

async function listByBatch(batch_id) {
  const bid = Number(batch_id);
  if (!Number.isInteger(bid) || bid <= 0) throw new Error("batch_id inválido.");

  const batch = await batchRepo.findBatchById(bid);
  if (!batch) throw new Error("Lote no encontrado.");

  return transportRepo.listTransportsByBatch(bid);
}

async function deleteTransport(id) {
  const tid = Number(id);
  if (!Number.isInteger(tid) || tid <= 0) throw new Error("id inválido.");

  const current = await transportRepo.findTransportById(tid);
  if (!current) throw new Error("Transporte no encontrado.");

  return transportRepo.deleteTransport(tid);
}

module.exports = { createTransport, listTransports, listByBatch, deleteTransport };
