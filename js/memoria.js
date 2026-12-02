/* ==========================================================
   Jogo da memória — termo x função
   localStorage: botanicaplay:memoria = { estado, recorde }
   ========================================================== */
(function () {
  'use strict';

  const CHAVE = 'memoria';
  const TOTAL_PARES = 6;

  const BANCO = [
    ['Xilema', 'Leva água e sais minerais da raiz até as folhas.'],
    ['Floema', 'Distribui a seiva com açúcares feitos nas folhas.'],
    ['Coifa', 'Protege a ponta da raiz enquanto ela cresce.'],
    ['Etileno', 'Gás que acelera o amadurecimento dos frutos.'],
    ['Estômato', 'Poro da folha que controla a troca de gases.'],
    ['Clorofila', 'Pigmento verde que capta a luz do sol.'],
    ['Auxina', 'Hormônio que curva o caule em direção à luz.'],
    ['Meristema', 'Tecido que se divide e faz a planta crescer.'],
    ['Cutícula', 'Camada de cera que evita a perda de água.'],
    ['Pólen', 'Grão que leva o gameta masculino à flor.']
  ];

  const grade = document.getElementById('grade');
  const elPares = document.getElementById('pares');
  const elJogadas = document.getElementById('jogadas');
  const elVitoria = document.getElementById('vitoria');
  const botaoEmbaralhar = document.getElementById('embaralhar');

  let dados = BP.ler(CHAVE, {});
  let estado = null;   // { cartas: [{par, tipo, texto}], encontrados: [par], jogadas }
  let abertas = [];    // índices das cartas viradas nesta jogada
  let travado = false;
  let timerErro = null; // fecha o par errado; cancelado ao embaralhar

  function salvar() {
    dados.estado = estado;
    BP.salvar(CHAVE, dados);
  }

  function novoJogo() {
    const escolhidos = BP.embaralhar(BANCO).slice(0, TOTAL_PARES);
    const cartas = [];
    escolhidos.forEach(([termo, funcao], par) => {
      cartas.push({ par, tipo: 'termo', texto: termo });
      cartas.push({ par, tipo: 'funcao', texto: funcao });
    });
    estado = { cartas: BP.embaralhar(cartas), encontrados: [], jogadas: 0 };
    clearTimeout(timerErro);
    abertas = [];
    travado = false;
    BP.limparMensagem(elVitoria);
    salvar();
    montar();
  }

  function montar() {
    grade.innerHTML = '';
    estado.cartas.forEach((carta, i) => {
      const botao = document.createElement('button');
      botao.type = 'button';
      botao.className = 'carta';
      botao.dataset.indice = i;
      botao.innerHTML =
        '<span class="carta-interna">' +
          `<span class="carta-face carta-verso">${BP.icones.folha}</span>` +
          `<span class="carta-face carta-frente carta-${carta.tipo}"></span>` +
        '</span>';
      botao.querySelector('.carta-frente').textContent = carta.texto;
      grade.appendChild(botao);
      atualizarCarta(i);
    });
    atualizarPlacar();
    if (estado.encontrados.length === TOTAL_PARES) mostrarFim();
  }

  function atualizarCarta(i) {
    const botao = grade.children[i];
    const carta = estado.cartas[i];
    const achada = estado.encontrados.includes(carta.par);
    const aberta = achada || abertas.includes(i);
    botao.classList.toggle('virada', aberta);
    botao.classList.toggle('achada', achada);
    botao.setAttribute('aria-disabled', achada ? 'true' : 'false');
    const tipo = carta.tipo === 'termo' ? 'Termo' : 'Função';
    botao.setAttribute('aria-label', aberta
      ? `${tipo}: ${carta.texto}${achada ? ' — par encontrado' : ''}`
      : `Carta ${i + 1}, virada para baixo`);
  }

  function atualizarPlacar() {
    elPares.textContent = `${estado.encontrados.length}/${TOTAL_PARES}`;
    elJogadas.textContent = estado.jogadas;
  }

  function mostrarFim() {
    const recorde = dados.recorde;
    const extra = recorde ? ` Seu recorde: ${recorde} jogadas.` : '';
    BP.mostrarMensagem(elVitoria,
      `Parabéns! Você encontrou os ${TOTAL_PARES} pares em ${estado.jogadas} jogadas.${extra}`);
  }

  function registrarVitoria() {
    if (!dados.recorde || estado.jogadas < dados.recorde) dados.recorde = estado.jogadas;
    salvar();
    BP.salvarResumo(CHAVE, `Recorde: ${dados.recorde} jogadas`);
    mostrarFim();
  }

  grade.addEventListener('click', (evento) => {
    const botao = evento.target.closest('.carta');
    if (!botao || travado) return;
    const i = Number(botao.dataset.indice);
    const carta = estado.cartas[i];
    if (abertas.includes(i) || estado.encontrados.includes(carta.par)) return;

    abertas.push(i);
    atualizarCarta(i);
    if (abertas.length < 2) return;

    estado.jogadas++;
    const [a, b] = abertas;
    const cartaA = estado.cartas[a];
    const cartaB = estado.cartas[b];

    if (cartaA.par === cartaB.par) {
      estado.encontrados.push(cartaA.par);
      abertas = [];
      atualizarCarta(a);
      atualizarCarta(b);
      atualizarPlacar();
      const termo = cartaA.tipo === 'termo' ? cartaA.texto : cartaB.texto;
      BP.anunciar(`Par encontrado: ${termo}.`);
      if (estado.encontrados.length === TOTAL_PARES) registrarVitoria();
      else salvar();
    } else {
      travado = true;
      atualizarPlacar();
      salvar();
      grade.children[a].classList.add('errada');
      grade.children[b].classList.add('errada');
      BP.anunciar('As cartas não formam par.');
      timerErro = setTimeout(() => {
        abertas = [];
        grade.children[a].classList.remove('errada');
        grade.children[b].classList.remove('errada');
        atualizarCarta(a);
        atualizarCarta(b);
        travado = false;
      }, 1100);
    }
  });

  botaoEmbaralhar.addEventListener('click', novoJogo);

  /* Retoma a partida salva, se existir. */
  const salvo = dados.estado;
  if (salvo && Array.isArray(salvo.cartas) && salvo.cartas.length === TOTAL_PARES * 2) {
    estado = salvo;
    montar();
  } else {
    novoJogo();
  }
})();
