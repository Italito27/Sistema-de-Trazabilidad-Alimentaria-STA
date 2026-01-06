const express = require("express");
const processingService = require("../services/processingService");

const router = express.Router();

router.post("/", async (req, res) => {
  try {
    const created = await processingService.createProcessing(req.body);
    res.status(201).json(created);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.get("/", async (req, res) => {
  try {
    res.json(await processingService.listProcessings());
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/by-batch/:batchId", async (req, res) => {
  try {
    res.json(await processingService.listByBatch(req.params.batchId));
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    res.json(await processingService.deleteProcessing(req.params.id));
  } catch (err) {
    res.status(404).json({ error: err.message });
  }
});

module.exports = router;
