// ==========================================
// SOLAR DASH - Jogo Educacional de Ciências
// Ordem dos planetas do Sistema Solar (a partir do Sol)
// ==========================================

// Lista oficial dos 8 planetas na ordem a partir do Sol
const PLANETAS_ORDEM = [
  {
    numero: 1,
    nome: "Mercúrio",
    cor: "#9ca3af",
    raio: 18,
    dica: "1º planeta a partir do Sol: o menor e mais rápido perto do Sol.",
    explicacaoAcerto: "Isso aí! Mercúrio é o 1º planeta a partir do Sol.",
    explicacaoErro: "Esse não é o 1º! Mercúrio é o planeta mais próximo do Sol."
  },
  {
    numero: 2,
    nome: "Vênus",
    cor: "#eab308",
    raio: 22,
    dica: "2º planeta a partir do Sol: muito quente e coberto por nuvens densas.",
    explicacaoAcerto: "Boa! Vênus vem logo depois de Mercúrio, na 2ª posição.",
    explicacaoErro: "Quase! O 2º planeta a partir do Sol é Vênus."
  },
  {
    numero: 3,
    nome: "Terra",
    cor: "#2563eb",
    raio: 23,
    dica: "3º planeta a partir do Sol: nosso lar com água líquida e vida.",
    explicacaoAcerto: "Acertou! A Terra ocupa a 3ª órbita a partir do Sol.",
    explicacaoErro: "Atenção! O 3º planeta a partir do Sol é a Terra."
  },
  {
    numero: 4,
    nome: "Marte",
    cor: "#ea580c",
    raio: 20,
    dica: "4º planeta a partir do Sol: conhecido como o planeta vermelho.",
    explicacaoAcerto: "Mandou bem! Marte é o 4º planeta a partir do Sol.",
    explicacaoErro: "Não era esse! O 4º planeta a partir do Sol é Marte."
  },
  {
    numero: 5,
    nome: "Júpiter",
    cor: "#d97706",
    raio: 30,
    dica: "5º planeta a partir do Sol: o maior planeta de todo o Sistema Solar.",
    explicacaoAcerto: "Excelente! Júpiter é o 5º planeta e o maior de todos.",
    explicacaoErro: "Esse não é o 5º! Júpiter é o 5º planeta a partir do Sol."
  },
  {
    numero: 6,
    nome: "Saturno",
    cor: "#facc15",
    raio: 27,
    dica: "6º planeta a partir do Sol: famoso por seus anéis bem visíveis.",
    explicacaoAcerto: "Show! Saturno é o 6º planeta a partir do Sol.",
    explicacaoErro: "Quase lá! O 6º planeta a partir do Sol é Saturno."
  },
  {
    numero: 7,
    nome: "Urano",
    cor: "#22d3ee",
    raio: 24,
    dica: "7º planeta a partir do Sol: gigante gelado de tom azul-esverdeado.",
    explicacaoAcerto: "Muito bem! Urano é o 7º planeta a partir do Sol.",
    explicacaoErro: "Não foi esse! O 7º planeta a partir do Sol é Urano."
  },
  {
    numero: 8,
    nome: "Netuno",
    cor: "#3b82f6",
    raio: 24,
    dica: "8º e último planeta a partir do Sol: distante e com ventos fortes.",
    explicacaoAcerto: "Parabéns! Netuno é o 8º planeta e fecha a viagem!",
    explicacaoErro: "O 8º e último planeta a partir do Sol é Netuno."
  }
];

const TOTAL_RODADAS = PLANETAS_ORDEM.length;
const VIDAS_INICIAIS = 3;
const PONTOS_POR_PLANETA = 100;
const PONTUACAO_MAXIMA = TOTAL_RODADAS * PONTOS_POR_PLANETA;

// Elementos da interface (DOM)
const appEl = document.getElementById("app");
const canvas = document.getElementById("tela-jogo");
const ctx = canvas.getContext("2d");

const textoRodada = document.getElementById("texto-rodada");
const textoVidas = document.getElementById("texto-vidas");
const textoPontos = document.getElementById("texto-pontos");
const textoTempo = document.getElementById("texto-tempo");
const textoMissao = document.getElementById("texto-missao");
const dicaMissao = document.getElementById("dica-missao");
const avisoFeedback = document.getElementById("aviso-feedback");

const sobreposicaoInicio = document.getElementById("sobreposicao-inicio");
const sobreposicaoFim = document.getElementById("sobreposicao-fim");
const tituloFim = document.getElementById("titulo-fim");
const resumoFim = document.getElementById("resumo-fim");
const finalPontos = document.getElementById("final-pontos");
const finalRodadas = document.getElementById("final-rodadas");
const finalTempo = document.getElementById("final-tempo");

const btnIniciar = document.getElementById("btn-iniciar");
const btnReiniciar = document.getElementById("btn-reiniciar");
const btnTema = document.getElementById("btn-tema");
const btnTelaCheia = document.getElementById("btn-tela-cheia");
const btnCima = document.getElementById("btn-cima");
const btnBaixo = document.getElementById("btn-baixo");
const btnDash = document.getElementById("btn-dash");

// Preferência de menos animação do sistema operacional
const prefereMenosAnimacao = window.matchMedia &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Estado geral do jogo
let estado = {
  rodando: false,
  rodadaAtual: 0, // índice de 0 a 7
  vidas: VIDAS_INICIAIS,
  pontos: 0,
  tempoInicioMs: 0,
  tempoDecorridoMs: 0,
  ultimoQuadroMs: 0,
  invencivelAteMs: 0,
  feedbackTimeout: null,
  temaAtual: "dark",
  nave: {
    x: 110,
    y: canvas.height / 2,
    raio: 16,
    velocidadeY: 250,
    dashAtivo: false,
    dashRestanteMs: 0,
    dashRecargaAteMs: 0
  },
  subindo: false,
  descendo: false,
  asteroides: [],
  alvosPlanetas: [],
  estrelas: []
};

// Cria estrelas de fundo para o clima espacial
function criarEstrelas() {
  estado.estrelas = [];
  const quantidade = prefereMenosAnimacao ? 25 : 65;
  for (let i = 0; i < quantidade; i++) {
    estado.estrelas.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      tamanho: 1 + Math.random() * 2.2,
      velocidade: 20 + Math.random() * 45
    });
  }
}

// Formata milissegundos em MM:SS
function formatarTempo(ms) {
  const totalSegundos = Math.floor(ms / 1000);
  const minutos = String(Math.floor(totalSegundos / 60)).padStart(2, "0");
  const segundos = String(totalSegundos % 60).padStart(2, "0");
  return `${minutos}:${segundos}`;
}

// Envia mensagens para o portal hospedeiro (contrato vrgame)
function enviarMensagemPortal(payload) {
  try {
    if (window.parent && window.parent !== window) {
      window.parent.postMessage(payload, "*");
    }
  } catch (erro) {
    // Ignora se aberto fora de um portal com restrição
  }
}

function notificarTamanho() {
  const altura = Math.max(
    document.body.scrollHeight,
    document.documentElement.scrollHeight
  );
  enviarMensagemPortal({ type: "vrgame:resize", height: altura });
}

// Aplica tema claro ou escuro
function aplicarTema(novoTema) {
  estado.temaAtual = novoTema === "light" ? "light" : "dark";
  if (estado.temaAtual === "light") {
    document.documentElement.setAttribute("data-theme", "light");
  } else {
    document.documentElement.removeAttribute("data-theme");
  }
  btnTema.textContent = estado.temaAtual === "light" ? "Tema Escuro" : "Tema Claro";
  notificarTamanho();
}

// Alterna tela cheia
function alternarTelaCheia() {
  try {
    if (!document.fullscreenElement) {
      const alvo = appEl.requestFullscreen ? appEl : document.documentElement;
      if (alvo.requestFullscreen) {
        alvo.requestFullscreen().catch(() => {});
      }
    } else if (document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
  } catch (erro) {
    // Sem efeito se bloqueado pelo navegador
  }
}

// Mostra aviso curto explicando acerto ou erro
function mostrarFeedback(texto, tipo) {
  avisoFeedback.textContent = texto;
  avisoFeedback.className = `aviso-feedback ${tipo}`;
  if (estado.feedbackTimeout) {
    clearTimeout(estado.feedbackTimeout);
  }
  estado.feedbackTimeout = setTimeout(() => {
    avisoFeedback.className = "aviso-feedback oculto";
  }, 2200);
}

// Atualiza os textos do painel superior e da missão
function atualizarInterface() {
  const indiceSeguro = Math.min(estado.rodadaAtual, TOTAL_RODADAS - 1);
  const planetaAlvo = PLANETAS_ORDEM[indiceSeguro];

  textoRodada.textContent = `${Math.min(estado.rodadaAtual + 1, TOTAL_RODADAS)} / ${TOTAL_RODADAS}`;
  textoVidas.textContent = "❤️".repeat(Math.max(0, estado.vidas)) || "0";
  textoPontos.textContent = String(estado.pontos);
  textoTempo.textContent = formatarTempo(estado.tempoDecorridoMs);

  if (estado.rodadaAtual < TOTAL_RODADAS) {
    textoMissao.textContent = `Encontre o ${planetaAlvo.numero}º planeta a partir do Sol`;
    dicaMissao.textContent = planetaAlvo.dica;
  }
}

// Prepara os obstáculos e os planetas da rodada atual (dificuldade cresce aos poucos)
function configurarRodada(indiceRodada) {
  const planetaCorreto = PLANETAS_ORDEM[indiceRodada];

  // Escolhe 1 ou 2 planetas errados diferentes do planeta correto para o jogador escolher com o dash
  const outrosPlanetas = PLANETAS_ORDEM.filter((_, idx) => idx !== indiceRodada);
  const embaralhados = [...outrosPlanetas].sort(() => Math.random() - 0.5);
  const quantidadeDistratores = indiceRodada >= 4 ? 2 : 1;
  const candidatos = [planetaCorreto, ...embaralhados.slice(0, quantidadeDistratores)]
    .sort(() => Math.random() - 0.5);

  // Distribui os planetas em faixas verticais bem separadas na direita
  const espacoVertical = canvas.height / (candidatos.length + 1);
  estado.alvosPlanetas = candidatos.map((planeta, idx) => ({
    ...planeta,
    correto: planeta.nome === planetaCorreto.nome,
    x: canvas.width - 115 + (idx % 2) * 28,
    y: espacoVertical * (idx + 1),
    velocidadeY: (indiceRodada >= 2 && !prefereMenosAnimacao)
      ? (idx % 2 === 0 ? 35 : -35)
      : 0
  }));

  // Cria asteroides que aumentam aos poucos conforme a rodada avança
  const totalAsteroides = Math.min(2 + Math.floor(indiceRodada * 0.75), 7);
  const velocidadeBase = 95 + indiceRodada * 18;
  estado.asteroides = [];

  for (let i = 0; i < totalAsteroides; i++) {
    const raio = 13 + Math.random() * 8;
    estado.asteroides.push({
      x: 260 + i * 85 + Math.random() * 40,
      y: 45 + Math.random() * (canvas.height - 90),
      raio: raio,
      velocidadeX: velocidadeBase + Math.random() * 45,
      velocidadeY: (Math.random() - 0.5) * (40 + indiceRodada * 8)
    });
  }

  // Reseta posição horizontal da nave para o início da nova aproximação
  estado.nave.x = 110;
  estado.nave.dashAtivo = false;
  estado.nave.dashRestanteMs = 0;
  atualizarInterface();
}

// Inicia uma nova partida do zero
function iniciarJogo() {
  estado.rodando = true;
  estado.rodadaAtual = 0;
  estado.vidas = VIDAS_INICIAIS;
  estado.pontos = 0;
  estado.tempoInicioMs = performance.now();
  estado.tempoDecorridoMs = 0;
  estado.ultimoQuadroMs = performance.now();
  estado.invencivelAteMs = 0;
  estado.nave.x = 110;
  estado.nave.y = canvas.height / 2;
  estado.nave.dashAtivo = false;
  estado.nave.dashRestanteMs = 0;
  estado.nave.dashRecargaAteMs = 0;

  sobreposicaoInicio.classList.add("oculto");
  sobreposicaoFim.classList.add("oculto");
  avisoFeedback.className = "aviso-feedback oculto";

  configurarRodada(0);
  notificarTamanho();
}

// Encerra a partida (por vitória ou por perda de todas as vidas)
function finalizarJogo(venceu) {
  estado.rodando = false;
  const planetasAlcancados = venceu ? TOTAL_RODADAS : estado.rodadaAtual;

  if (venceu) {
    tituloFim.textContent = "Sistema Solar Concluído!";
    resumoFim.textContent =
      "Você percorreu todas as 8 órbitas na ordem certa a partir do Sol!";
  } else {
    tituloFim.textContent = "Nave Sem Energia!";
    resumoFim.textContent =
      "Suas 3 vidas acabaram. Tente de novo para completar os 8 planetas!";
  }

  finalPontos.textContent = String(estado.pontos);
  finalRodadas.textContent = `${planetasAlcancados} / ${TOTAL_RODADAS}`;
  finalTempo.textContent = formatarTempo(estado.tempoDecorridoMs);

  sobreposicaoFim.classList.remove("oculto");
  notificarTamanho();

  // Envia resultado final ao portal conforme contrato
  enviarMensagemPortal({
    type: "vrgame:finish",
    score: estado.pontos,
    maxScore: PONTUACAO_MAXIMA,
    timeMs: Math.round(estado.tempoDecorridoMs),
    detail: { jogo: "solar-dash" }
  });
}

// Aciona o impulso Dash para frente
function ativarDash(agoraMs) {
  if (!estado.rodando) return;
  if (estado.nave.dashAtivo) return;
  if (agoraMs < estado.nave.dashRecargaAteMs) return;

  estado.nave.dashAtivo = true;
  estado.nave.dashRestanteMs = 260;
  estado.nave.dashRecargaAteMs = agoraMs + 550;
}

// Aplica dano quando a nave bate em asteroide ou planeta errado
function sofreuImpacto(agoraMs, mensagemErro) {
  if (agoraMs < estado.invencivelAteMs) return;

  estado.vidas -= 1;
  estado.invencivelAteMs = agoraMs + 1100;
  estado.nave.dashAtivo = false;
  estado.nave.x = 110;
  atualizarInterface();
  mostrarFeedback(mensagemErro, "erro");

  if (estado.vidas <= 0) {
    finalizarJogo(false);
  }
}

// Verifica colisão entre dois círculos
function colidiuCirculos(a, b) {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  const distancia = Math.hypot(dx, dy);
  return distancia < a.raio + b.raio - 2;
}

// Atualiza lógica do jogo a cada quadro
function atualizar(agoraMs) {
  const dt = Math.min((agoraMs - estado.ultimoQuadroMs) / 1000, 0.05);
  estado.ultimoQuadroMs = agoraMs;

  // Movimento suave das estrelas de fundo
  estado.estrelas.forEach((estrela) => {
    estrela.x -= estrela.velocidade * dt;
    if (estrela.x < 0) {
      estrela.x = canvas.width;
      estrela.y = Math.random() * canvas.height;
    }
  });

  if (!estado.rodando) return;

  estado.tempoDecorridoMs = agoraMs - estado.tempoInicioMs;
  textoTempo.textContent = formatarTempo(estado.tempoDecorridoMs);

  const nave = estado.nave;

  // Movimentação vertical (subir / descer)
  if (estado.subindo && !estado.descendo) {
    nave.y -= nave.velocidadeY * dt;
  } else if (estado.descendo && !estado.subindo) {
    nave.y += nave.velocidadeY * dt;
  }
  nave.y = Math.max(nave.raio + 8, Math.min(canvas.height - nave.raio - 8, nave.y));

  // Avanço contínuo suave + impulso Dash
  if (nave.dashAtivo) {
    nave.x += 560 * dt;
    nave.dashRestanteMs -= dt * 1000;
    if (nave.dashRestanteMs <= 0) {
      nave.dashAtivo = false;
    }
  } else {
    // A nave avança devagar para frente pelo espaço
    nave.x += 26 * dt;
  }

  // Se passar da borda direita sem acertar o planeta, volta para a posição inicial da rodada
  if (nave.x > canvas.width + 20) {
    nave.x = 110;
    nave.dashAtivo = false;
  }

  // Atualiza asteroides
  estado.asteroides.forEach((ast) => {
    ast.x -= ast.velocidadeX * dt;
    ast.y += ast.velocidadeY * dt;

    if (ast.y < ast.raio + 6 || ast.y > canvas.height - ast.raio - 6) {
      ast.velocidadeY *= -1;
    }
    if (ast.x < -ast.raio * 2) {
      ast.x = canvas.width - 150 + Math.random() * 120;
      ast.y = 35 + Math.random() * (canvas.height - 70);
    }

    // Colisão da nave com asteroide
    if (colidiuCirculos(nave, ast)) {
      ast.x = canvas.width - 140 + Math.random() * 100;
      sofreuImpacto(
        agoraMs,
        "Bateu em um asteroide! Desvie e tente alcançar o planeta certo."
      );
    }
  });

  // Atualiza planetas da rodada e verifica toque da nave
  for (let i = 0; i < estado.alvosPlanetas.length; i++) {
    const planeta = estado.alvosPlanetas[i];
    if (planeta.velocidadeY !== 0) {
      planeta.y += planeta.velocidadeY * dt;
      if (planeta.y < planeta.raio + 24 || planeta.y > canvas.height - planeta.raio - 24) {
        planeta.velocidadeY *= -1;
      }
    }

    if (colidiuCirculos(nave, planeta)) {
      const alvoEsperado = PLANETAS_ORDEM[estado.rodadaAtual];

      if (planeta.correto) {
        estado.pontos += PONTOS_POR_PLANETA;
        mostrarFeedback(alvoEsperado.explicacaoAcerto, "acerto");
        estado.rodadaAtual += 1;

        if (estado.rodadaAtual >= TOTAL_RODADAS) {
          atualizarInterface();
          finalizarJogo(true);
          return;
        } else {
          configurarRodada(estado.rodadaAtual);
          return;
        }
      } else {
        sofreuImpacto(
          agoraMs,
          `Você escolheu ${planeta.nome}! ${alvoEsperado.explicacaoErro}`
        );
        return;
      }
    }
  }
}

// Desenha a cena completa no Canvas
function desenhar(agoraMs) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Fundo espacial
  const gradienteFundo = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  if (estado.temaAtual === "light") {
    gradienteFundo.addColorStop(0, "#102a54");
    gradienteFundo.addColorStop(1, "#1e3a8a");
  } else {
    gradienteFundo.addColorStop(0, "#050814");
    gradienteFundo.addColorStop(1, "#0d1630");
  }
  ctx.fillStyle = gradienteFundo;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Estrelas
  ctx.fillStyle = "#ffffff";
  estado.estrelas.forEach((estrela) => {
    ctx.globalAlpha = 0.7;
    ctx.beginPath();
    ctx.arc(estrela.x, estrela.y, estrela.tamanho, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.globalAlpha = 1;

  // Sol à esquerda representando o ponto de partida da ordem dos planetas
  ctx.save();
  ctx.fillStyle = "#f59e0b";
  ctx.beginPath();
  ctx.arc(10, canvas.height / 2, 52, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#fef08a";
  ctx.font = "bold 12px sans-serif";
  ctx.fillText("SOL", 16, canvas.height / 2 + 4);
  ctx.restore();

  // Planetas candidatos da rodada
  estado.alvosPlanetas.forEach((planeta) => {
    ctx.save();
    ctx.fillStyle = planeta.cor;
    ctx.beginPath();
    ctx.arc(planeta.x, planeta.y, planeta.raio, 0, Math.PI * 2);
    ctx.fill();

    // Anel decorativo simples para Saturno
    if (planeta.nome === "Saturno") {
      ctx.strokeStyle = "#fde047";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(planeta.x, planeta.y, planeta.raio + 11, 7, -0.25, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Nome do planeta abaixo do astro para ajudar na aprendizagem
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 13px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(planeta.nome, planeta.x, planeta.y + planeta.raio + 16);
    ctx.restore();
  });

  // Asteroides (obstáculos)
  estado.asteroides.forEach((ast) => {
    ctx.save();
    ctx.fillStyle = "#64748b";
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(ast.x, ast.y, ast.raio, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  });

  // Nave do jogador
  const nave = estado.nave;
  const piscandoInvencivel = agoraMs < estado.invencivelAteMs &&
    Math.floor(agoraMs / 90) % 2 === 0;

  if (!piscandoInvencivel) {
    ctx.save();
    ctx.translate(nave.x, nave.y);

    // Rastro luminoso quando o Dash está ativo
    if (nave.dashAtivo) {
      ctx.fillStyle = "#f59e0b";
      ctx.beginPath();
      ctx.moveTo(-nave.raio, -8);
      ctx.lineTo(-nave.raio - 28, 0);
      ctx.lineTo(-nave.raio, 8);
      ctx.closePath();
      ctx.fill();
    }

    // Corpo triangular da nave
    ctx.fillStyle = "#38bdf8";
    ctx.strokeStyle = "#e0f2fe";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(nave.raio + 4, 0);
    ctx.lineTo(-nave.raio, -nave.raio + 2);
    ctx.lineTo(-nave.raio + 4, 0);
    ctx.lineTo(-nave.raio, nave.raio - 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }
}

// Loop principal de animação
function loop(agoraMs) {
  atualizar(agoraMs);
  desenhar(agoraMs);
  requestAnimationFrame(loop);
}

// Eventos de teclado
window.addEventListener("keydown", (evento) => {
  if (evento.key === "ArrowUp" || evento.key === "w" || evento.key === "W") {
    estado.subindo = true;
    if (estado.rodando) evento.preventDefault();
  } else if (evento.key === "ArrowDown" || evento.key === "s" || evento.key === "S") {
    estado.descendo = true;
    if (estado.rodando) evento.preventDefault();
  } else if (evento.code === "Space" || evento.key === " ") {
    if (estado.rodando) {
      evento.preventDefault();
      ativarDash(performance.now());
    }
  }
});

window.addEventListener("keyup", (evento) => {
  if (evento.key === "ArrowUp" || evento.key === "w" || evento.key === "W") {
    estado.subindo = false;
  } else if (evento.key === "ArrowDown" || evento.key === "s" || evento.key === "S") {
    estado.descendo = false;
  }
});

// Eventos dos botões na tela (mouse e toque)
function ligarBotaoSegurar(botao, aoSegurar, aoSoltar) {
  const iniciar = (e) => {
    e.preventDefault();
    botao.classList.add("ativo");
    aoSegurar();
  };
  const parar = () => {
    botao.classList.remove("ativo");
    aoSoltar();
  };

  botao.addEventListener("pointerdown", iniciar);
  botao.addEventListener("pointerup", parar);
  botao.addEventListener("pointerleave", parar);
  botao.addEventListener("pointercancel", parar);
}

ligarBotaoSegurar(
  btnCima,
  () => { estado.subindo = true; },
  () => { estado.subindo = false; }
);

ligarBotaoSegurar(
  btnBaixo,
  () => { estado.descendo = true; },
  () => { estado.descendo = false; }
);

btnDash.addEventListener("pointerdown", (e) => {
  e.preventDefault();
  ativarDash(performance.now());
});

btnIniciar.addEventListener("click", iniciarJogo);
btnReiniciar.addEventListener("click", iniciarJogo);

btnTema.addEventListener("click", () => {
  aplicarTema(estado.temaAtual === "dark" ? "light" : "dark");
});

btnTelaCheia.addEventListener("click", alternarTelaCheia);

window.addEventListener("resize", notificarTamanho);
document.addEventListener("fullscreenchange", notificarTamanho);

// Escuta mensagens vindas do portal hospedeiro
window.addEventListener("message", (evento) => {
  const dados = evento && evento.data;
  if (!dados || typeof dados !== "object") return;

  if (dados.type === "vrgame:theme") {
    const temaRecebido = dados.theme === "light" ? "light" : "dark";
    aplicarTema(temaRecebido);
  } else if (dados.type === "vrgame:fullscreen") {
    if (dados.fullscreen === true && !document.fullscreenElement) {
      alternarTelaCheia();
    } else if (dados.fullscreen === false && document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
  }
});

// Inicialização ao carregar a página
criarEstrelas();
aplicarTema("dark");
atualizarInterface();
enviarMensagemPortal({ type: "vrgame:ready" });
notificarTamanho();
requestAnimationFrame(loop);
