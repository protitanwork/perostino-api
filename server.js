const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();

// CORS (mais permissivo para diagnosticar; depois restrinja o origin)
app.use(cors({
  origin: "*",
  methods: ["GET","POST","PUT","DELETE","OPTIONS"],
  allowedHeaders: ["Content-Type","Authorization"]
}));
app.options("*", cors());

app.use(express.json({ limit: "2mb" }));

// (Opcional) usar pasta de dados via env (Railway/Render) ou cair na raiz
const DATA_DIR = process.env.DATA_DIR || ".";
const ARQUIVO_PEDIDOS = path.join(DATA_DIR, "pedidos.json");

// Garante que o arquivo de pedidos existe
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
if (!fs.existsSync(ARQUIVO_PEDIDOS)) fs.writeFileSync(ARQUIVO_PEDIDOS, "[]", "utf8");

// Rotas de diagnóstico
app.get("/", (_req, res) => res.send("API online"));
app.get("/health", (_req, res) => res.send("ok"));
app.get("/saude", (_req, res) => res.send("ok")); // alias em PT

// Rota para adicionar pedido manual com país de origem
app.post("/adicionar-manual", (req, res) => {
  const { nome, quantidade, pagamento, pais } = req.body;

  if (!nome || !quantidade || !pagamento || !pais) {
    return res.status(400).json({ erro: "Todos os campos são obrigatórios." });
  }

  try {
    const novoPedido = {
      nome,
      quantidade,
      pagamento,
      pais: String(pais || "").trim().toUpperCase().slice(0, 2),
      data: new Date().toISOString()
    };

    const pedidos = JSON.parse(fs.readFileSync(ARQUIVO_PEDIDOS, "utf8") || "[]");
    pedidos.unshift(novoPedido);
    fs.writeFileSync(ARQUIVO_PEDIDOS, JSON.stringify(pedidos, null, 2), "utf8");

    res.status(200).json({ mensagem: "Pedido manual adicionado com sucesso!" });
  } catch (e) {
    console.error(e);
    res.status(500).json({ erro: "Erro ao salvar o pedido." });
  }
});

// Rota para listar todos os pedidos
app.get("/api/pedidos", (_req, res) => {
  try {
    const pedidos = JSON.parse(fs.readFileSync(ARQUIVO_PEDIDOS, "utf8") || "[]");
    res.json(pedidos);
  } catch (error) {
    console.error(error);
    res.status(500).json({ erro: "Erro ao ler os pedidos." });
  }
});

// Rotas de participantes (garanta que routes/participantes exporta um router)
const rotasParticipantes = require("./routes/participantes");
app.use(rotasParticipantes); // ou: app.use("/api", rotasParticipantes);

// Porta (obrigatório usar a do ambiente no Railway)
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Backend rodando na porta ${PORT}`);
});
