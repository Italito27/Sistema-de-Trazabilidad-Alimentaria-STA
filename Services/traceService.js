const traceRepo = require("../repositories/traceRepository");

async function getTrace(batchId) {
  const id = Number(batchId);
  if (!Number.isInteger(id) || id <= 0) throw new Error("batchId inválido.");

  const result = await traceRepo.getTraceByBatchId(id);
  if (!result.batch) throw new Error("Lote no encontrado.");

  return result;
}

module.exports = { getTrace };
