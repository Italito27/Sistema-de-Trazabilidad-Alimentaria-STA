const batchRepo = require("../repositories/batchRepository");

function isISODate(s) {
  return typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s);
}

async function createBatch(dto) {
  const lot_code = String(dto.lot_code ?? "").trim();
  const harvest_date = dto.harvest_date;

  if (lot_code.length < 3) throw new Error("lot_code inválido (mínimo 3 chars).");
  if (!isISODate(harvest_date)) throw new Error("harvest_date debe ser YYYY-MM-DD.");

  const exists = await batchRepo.findBatchByLotCode(lot_code);
  if (exists) throw new Error("Ya existe un lote con ese lot_code.");

  return batchRepo.createBatch({ lot_code, harvest_date });
}

async function listBatches() {
  return batchRepo.listBatches();
}

async function getBatch(id) {
  const batch = await batchRepo.findBatchById(id);
  if (!batch) throw new Error("Lote no encontrado.");
  return batch;
}

async function updateBatch(id, dto) {
  const current = await batchRepo.findBatchById(id);
  if (!current) throw new Error("Lote no encontrado.");

  const lot_code = String(dto.lot_code ?? current.lot_code).trim();
  const harvest_date = dto.harvest_date ?? current.harvest_date;

  if (lot_code.length < 3) throw new Error("lot_code inválido (mínimo 3 chars).");
  if (!isISODate(harvest_date)) throw new Error("harvest_date debe ser YYYY-MM-DD.");

  const other = await batchRepo.findBatchByLotCode(lot_code);
  if (other && Number(other.id) !== Number(id)) throw new Error("lot_code ya usado por otro lote.");

  const updated = await batchRepo.updateBatch(id, { lot_code, harvest_date });
  if (!updated) throw new Error("No se pudo actualizar.");
  return updated;
}

async function deleteBatch(id) {
  const current = await batchRepo.findBatchById(id);
  if (!current) throw new Error("Lote no encontrado.");
  return batchRepo.deleteBatch(id);
}

module.exports = { createBatch, listBatches, getBatch, updateBatch, deleteBatch };
