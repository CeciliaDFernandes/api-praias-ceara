// ============================================================
// API de Praias do Ceará — Express
// ============================================================
const express = require("express");
const app = express();
const PORTA = 3000;

// ============================================================
// Dados (array fixo no código — sem banco de dados)
// Cada item: id, nome, categoria, municipio, distanciaCapitalKm, nota
// categoria: "urbana" | "selvagem" | "falésia" | "ilha"
// ============================================================
const praias = [
  { id: 1, nome: "Praia de Iracema",       categoria: "urbana",   municipio: "Fortaleza",   distanciaCapitalKm: 0,  nota: 8.5 },
  { id: 2, nome: "Praia do Futuro",        categoria: "urbana",   municipio: "Fortaleza",   distanciaCapitalKm: 0,  nota: 8.2 },
  { id: 3, nome: "Praia de Canoa Quebrada",categoria: "falésia",  municipio: "Aracati",     distanciaCapitalKm: 156, nota: 9.4 },
  { id: 4, nome: "Praia de Jericoacoara",  categoria: "selvagem", municipio: "Jijoca",      distanciaCapitalKm: 300, nota: 9.8 },
  { id: 5, nome: "Praia de Cumbuco",       categoria: "urbana",   municipio: "Caucaia",     distanciaCapitalKm: 30, nota: 8.9 },
  { id: 6, nome: "Praia de Morro Branco",  categoria: "falésia",  municipio: "Beberibe",    distanciaCapitalKm: 85,  nota: 9.1 },
  { id: 7, nome: "Praia das Fontes",       categoria: "falésia",  municipio: "Beberibe",    distanciaCapitalKm: 90,  nota: 8.8 },
  { id: 8, nome: "Praia do Preá",          categoria: "selvagem", municipio: "Cruz",        distanciaCapitalKm: 320, nota: 9.0 },
  { id: 9, nome: "Praia de Flecheiras",    categoria: "urbana",   municipio: "Trairi",      distanciaCapitalKm: 130, nota: 8.7 },
  { id: 10, nome: "Ilha do Guajiru",       categoria: "ilha",     municipio: "Itarema",     distanciaCapitalKm: 180, nota: 9.2 }
];

// ============================================================
// Middleware global: registra horário, método e URL de cada req
// Registrado ANTES de todas as rotas, como pede o enunciado.
// ============================================================
app.use((req, res, next) => {
  const horario = new Date().toLocaleString("pt-BR");
  console.log(`[${horario}] ${req.method} ${req.originalUrl}`);
  next();
});

// ============================================================
// GET / — mensagem de boas-vindas
// ============================================================
app.get("/", (req, res) => {
  res.json({
    mensagem: "Bem-vindo(a) à API de Praias do Ceará 🌊",
    versao: "1.0.0",
    rotas: [
      "GET /praias",
      "GET /praias/:id",
      "GET /praias?categoria=falésia",
      "GET /praias?notaMin=9",
      "GET /praias/total",
      "GET /praias/aleatoria"
    ]
  });
});

// ============================================================
// GET /praias/total — requisito próprio (rota extra)
// Deve vir ANTES de /praias/:id para não ser capturada por ela
// ============================================================
app.get("/praias/total", (req, res) => {
  res.json({ total: praias.length });
});

// ============================================================
// GET /praias/aleatoria — requisito próprio (rota extra)
// ============================================================
app.get("/praias/aleatoria", (req, res) => {
  const indice = Math.floor(Math.random() * praias.length);
  res.json(praias[indice]);
});

// ============================================================
// GET /praias — lista completa, com filtros opcionais
// Query strings suportadas:
//   ?categoria=falésia   (filtro por categoria, sem diferenciar maiúsculas)
//   ?notaMin=9           (filtro numérico validado — requisito obrigatório)
//   ?ordem=nota          (requisito próprio: ordenação por nota)
// Comportamento: sem filtro devolve tudo; categoria inexistente → []
// ============================================================
app.get("/praias", (req, res) => {
  const { categoria, notaMin, ordem } = req.query;
  let resultado = [...praias];

  // Filtro por categoria (case-insensitive)
  if (categoria !== undefined) {
    const alvo = String(categoria).toLowerCase();
    resultado = resultado.filter(
      (p) => p.categoria.toLowerCase() === alvo
    );
    // Não devolve erro se não houver resultados — devolve []
  }

  // Filtro numérico com parseInt + isNaN (obrigatório)
  if (notaMin !== undefined) {
    const valor = parseInt(notaMin, 10);
    if (isNaN(valor)) {
      return res.status(400).json({
        erro: "O parâmetro 'notaMin' deve ser um número inteiro."
      });
    }
    resultado = resultado.filter((p) => p.nota >= valor);
  }

  // Requisito próprio: ordenação por nota (crescente)
  if (ordem === "nota") {
    resultado = [...resultado].sort((a, b) => b.nota - a.nota);
  }

  res.json(resultado);
});

// ============================================================
// GET /praias/:id — item único, com tratamento de erro
// ============================================================
app.get("/praias/:id", (req, res) => {
  const id = parseInt(req.params.id, 10);

  // id não é número → 400
  if (isNaN(id)) {
    return res.status(400).json({
      erro: "O id deve ser um número inteiro."
    });
  }

  const praia = praias.find((p) => p.id === id);

  // id numérico, mas não existe → 404
  if (!praia) {
    return res.status(404).json({
      erro: "Praia não encontrada."
    });
  }

  res.json(praia);
});

// ============================================================
// 404 para qualquer rota não mapeada (evita resposta HTML padrão)
// ============================================================
app.use((req, res) => {
  res.status(404).json({ erro: "Rota não encontrada." });
});

// ============================================================
// Inicialização
// ============================================================
app.listen(PORTA, () => {
  console.log(`🌊 API de Praias do Ceará rodando em http://localhost:${PORTA}`);
});
