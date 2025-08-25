import fs from "fs";
import path from "path";

const arquivoCompras = path.resolve("data/compras.json");

export function registrarCompra(req, res) {
  const { nome, quantidade, formaPagamento } = req.body;

  if (!nome || !quantidade || !formaPagamento) {
    return res.status(400).json({ erro: "Todos os campos são obrigatórios." });
  }

  const dados = lerDados();
  dados.push({ nome, quantidade, formaPagamento, data: new Date().toISOString() });

  salvarDados(dados);
  res.status(201).json({ mensagem: "Compra registrada com sucesso!" });
}

export function listarRanking(req, res) {
  const dados = lerDados();

  const ranking = dados.reduce((acc, compra) => {
    acc[compra.nome] = (acc[compra.nome] || 0) + Number(compra.quantidade);
    return acc;
  }, {});

  const top = Object.entries(ranking)
    .sort((a, b) => b[1] - a[1])
    .map(([nome, total]) => ({ nome, total }))
    .slice(0, 5);

  res.json(top);
}

function lerDados() {
  if (!fs.existsSync(arquivoCompras)) return [];
  const conteudo = fs.readFileSync(arquivoCompras);
  return JSON.parse(conteudo);
}

function salvarDados(dados) {
  fs.writeFileSync(arquivoCompras, JSON.stringify(dados, null, 2));
}
