const express = require("express");
const cors = require("cors");
const fs = require("fs");
const app = express();

app.use(cors());
app.use(express.json());

const ARQUIVO_PEDIDOS = "pedidos.json";

// Garante que o arquivo de pedidos existe
if (!fs.existsSync(ARQUIVO_PEDIDOS)) {
  fs.writeFileSync(ARQUIVO_PEDIDOS, "[]");
}

// Rota para adicionar pedido manual com país de origem
app.post("/adicionar-manual", (req, res) => {
  const { nome, quantidade, pagamento, pais } = req.body;

  if (!nome || !quantidade || !pagamento || !pais) {
    return res.status(400).json({ erro: "Todos os campos são obrigatórios." });
  }

  const novoPedido = {
    nome,
    quantidade,
    pagamento,
    pais: (req.body.pais || "").trim().toUpperCase().slice(0, 2),
    data: new Date().toISOString()
  };

  const pedidos = JSON.parse(fs.readFileSync(ARQUIVO_PEDIDOS));
  pedidos.unshift(novoPedido);

  fs.writeFileSync(ARQUIVO_PEDIDOS, JSON.stringify(pedidos, null, 2));

  res.status(200).json({ mensagem: "Pedido manual adicionado com sucesso!" });
});

// Rota para listar todos os pedidos
app.get("/api/pedidos", (req, res) => {
  try {
    const pedidos = JSON.parse(fs.readFileSync(ARQUIVO_PEDIDOS));
    res.json(pedidos);
  } catch (error) {
    res.status(500).json({ erro: "Erro ao ler os pedidos." });
  }
});

app.listen(5000, () => {
  console.log("🚀 Backend rodando na porta 5000");
});

const rotasParticipantes = require("./routes/participantes");
app.use(rotasParticipantes);
