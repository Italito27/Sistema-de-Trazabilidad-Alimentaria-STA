const batchRepo = require("../repositories/batchRepository");
const processingRepo = require("../repositories/processingRepository");

async function createProcessing(dto) {
  const batch_id = Number(dto.batch_id);
  if (!Number.isInteger(batch_id) || batch_id <= 0) throw new Error("batch_id inválido.");

  const batch = await batchRepo.findBatchById(batch_id);
  if (!batch) throw new Error("No existe el lote para registrar transformación.");

  const washed = dto.washed === true || dto.washed === 1;
  const packed = dto.packed === true || dto.packed === 1;

  const quality_grade = String(dto.quality_grade ?? "").trim();
  if (!quality_grade) throw new Error("quality_grade es obligatorio.");

  return processingRepo.createProcessing({
    batch_id,
    washed,
    packed,
    quality_grade,
    notes: dto.notes ? String(dto.notes) : null
  });
}

async function listProcessings() {
  return processingRepo.listProcessings();
}

async function listByBatch(batch_id) {
  const bid = Number(batch_id);
  if (!Number.isInteger(bid) || bid <= 0) throw new Error("batch_id inválido.");

  const batch = await batchRepo.findBatchById(bid);
  if (!batch) throw new Error("Lote no encontrado.");

  return processingRepo.listProcessingsByBatch(bid);
}

async function deleteProcessing(id) {
  const pid = Number(id);
  if (!Number.isInteger(pid) || pid <= 0) throw new Error("id inválido.");

  const current = await processingRepo.findProcessingById(pid);
  if (!current) throw new Error("Transformación no encontrada.");

  return processingRepo.deleteProcessing(pid);
}

module.exports = { createProcessing, listProcessings, listByBatch, deleteProcessing };
