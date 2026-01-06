const express = require("express");
const batchService = require("../services/batchService");

const router = express.Router();

router.post("/", async (req, res) => {
  try {
    const created = await batchService.createBatch(req.body);
    res.status(201).json(created);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.get("/", async (req, res) => {
  try {
    res.json(await batchService.listBatches());
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/:id", async (req, res) => {
  try {
    res.json(await batchService.getBatch(Number(req.params.id)));
  } catch (err) {
    res.status(404).json({ error: err.message });
  }
});

router.put("/:id", async (req, res) => {
  try {
    res.json(await batchService.updateBatch(Number(req.params.id), req.body));
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    res.json(await batchService.deleteBatch(Number(req.params.id)));
  } catch (err) {
    res.status(404).json({ error: err.message });
  }
});

module.exports = router;
