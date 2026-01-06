const express = require("express");
const traceService = require("../services/traceService");

const router = express.Router();

router.get("/:id/trace", async (req, res) => {
  try {
    const data = await traceService.getTrace(req.params.id);
    res.json(data);
  } catch (err) {
    const msg = err.message || "Error";
    res.status(msg.includes("no encontrado") ? 404 : 400).json({ error: msg });
  }
});

module.exports = router;
