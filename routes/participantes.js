const express = require("express");
const fs = require("fs");
const path = require("path");
const multer = require("multer");

const router = express.Router();

const uploadDir = path.join(__dirname, "../uploads");
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const unique = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, unique + ext);
  },
});

const upload = multer({ storage });

const filePath = path.join(__dirname, "../participantes.json");

// POST /api/participantes
router.post("/api/participantes", upload.single("comprovante"), (req, res) => {
  const { nome, telefone } = req.body;
  const comprovante = req.file;

  if (!nome || !telefone || !comprovante) {
    return res.status(400).json({ erro: "Campos obrigatórios ausentes" });
  }

  let participantes = [];
  if (fs.existsSync(filePath)) {
    const data = fs.readFileSync(filePath);
    participantes = JSON.parse(data);
  }

  const novoNumero = participantes.length + 1;

  const novo = {
    nome,
    telefone,
    comprovante: comprovante.filename,
    numero_sorteio: novoNumero,
    data: new Date().toISOString(),
  };

  participantes.push(novo);
  fs.writeFileSync(filePath, JSON.stringify(participantes, null, 2));

  res.json({ sucesso: true, numero: novoNumero });
});

// GET /api/participantes
router.get("/api/participantes", (req, res) => {
  if (!fs.existsSync(filePath)) return res.json([]);
  const data = fs.readFileSync(filePath);
  res.json(JSON.parse(data));
});

module.exports = router;
