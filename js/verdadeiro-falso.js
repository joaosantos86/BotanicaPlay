/* ==========================================================
   Verdadeiro ou falso
   localStorage: botanicaplay:verdadeiro-falso = { estado: { perguntas, atual, acertos, escolha }, recorde }
   ========================================================== */
(function () {
  'use strict';

  const CHAVE = 'verdadeiro-falso';
  const POR_RODADA = 10;

  const BANCO = [
    { frase: 'O xilema transporta a seiva bruta, formada por água e sais minerais.', certo: true,
      explicacao: 'Isso mesmo: o xilema leva a seiva bruta da raiz até as folhas.' },
    { frase: 'O floema transporta apenas água.', certo: false,
      explicacao: 'O floema leva a seiva elaborada, rica nos açúcares produzidos na fotossíntese.' },
    { frase: 'A coifa protege a ponta da raiz contra o atrito com o solo.', certo: true,
      explicacao: 'A coifa funciona como um capuz que se desgasta e se renova enquanto a raiz cresce.' },
    { frase: 'O etileno é um hormônio gasoso que acelera o amadurecimento dos frutos.', certo: true,
      explicacao: 'Por isso uma fruta madura perto de outras faz todas amadurecerem mais rápido.' },
    { frase: 'Os estômatos ficam principalmente nas raízes.', certo: false,
      explicacao: 'Estômatos ficam sobretudo na epiderme das folhas, em geral na face de baixo.' },
    { frase: 'A fotossíntese libera gás oxigênio.', certo: true,
      explicacao: 'O oxigênio vem da quebra da água durante a fase que depende de luz.' },
    { frase: 'As plantas só respiram à noite.', certo: false,
      explicacao: 'Plantas respiram o tempo todo. De dia, a fotossíntese costuma superar a respiração.' },
    { frase: 'A auxina participa do fototropismo, a curvatura do caule em direção à luz.', certo: true,
      explicacao: 'A auxina se acumula no lado sombreado, que cresce mais e curva o caule para a luz.' },
    { frase: 'Todas as plantas produzem flores.', certo: false,
      explicacao: 'Musgos, samambaias e pinheiros não têm flores. Só as angiospermas florescem.' },
    { frase: 'O fruto se desenvolve a partir do ovário da flor.', certo: true,
      explicacao: 'Depois da fecundação, o ovário cresce e vira o fruto; os óvulos viram sementes.' },
    { frase: 'A clorofila absorve principalmente a luz verde.', certo: false,
      explicacao: 'Ela absorve sobretudo luz azul e vermelha. A verde é refletida, por isso vemos as folhas verdes.' },
    { frase: 'O meristema é um tecido com células capazes de se dividir.', certo: true,
      explicacao: 'Os meristemas ficam nas pontas de raízes e caules e fazem a planta crescer.' },
    { frase: 'A cutícula ajuda a evitar a perda de água pelas folhas.', certo: true,
      explicacao: 'É uma camada de cera sobre a epiderme que reduz a evaporação.' },
    { frase: 'Samambaias se reproduzem por sementes.', certo: false,
      explicacao: 'Samambaias usam esporos, guardados nos soros, embaixo das folhas.' },
    { frase: 'A polinização é o transporte do pólen da antera até o estigma.', certo: true,
      explicacao: 'Vento, água, insetos, aves e morcegos podem levar o pólen.' },
    { frase: 'As raízes absorvem gás carbônico do solo para a fotossíntese.', certo: false,
      explicacao: 'O gás carbônico entra pelas folhas, através dos estômatos.' }
  ];

  const elNumero = document.getElementById('numero');
  const elAcertos = document.getElementById('acertos');
  const elContador = document.getElementById('contador');
  const elAfirmacao = document.getElementById('afirmacao');
  const elFeedback = document.getElementById('feedback');
  const elProxima = document.getElementById('proxima');
  const elCartao = document.getElementById('cartao');
  const elVitoria = document.getElementById('vitoria');
  const botoes = [...document.querySelectorAll('.vf-resposta')];

  let dados = BP.ler(CHAVE, {});
  let estado = null; // { perguntas: [índices], atual, acertos, escolha: null | true | false }

  function salvar() {
    dados.estado = estado;
    BP.salvar(CHAVE, dados);
  }

  function desenhar() {
    const fim = estado.atual >= POR_RODADA;
    elCartao.hidden = fim;
    elNumero.textContent = `${Math.min(estado.atual + 1, POR_RODADA)}/${POR_RODADA}`;
    elAcertos.textContent = estado.acertos;

    if (fim) {
      const extra = dados.recorde !== undefined ? ` Seu recorde: ${dados.recorde} de ${POR_RODADA}.` : '';
      BP.mostrarMensagem(elVitoria, `Rodada concluída! Você acertou ${estado.acertos} de ${POR_RODADA} frases.${extra}`);
      return;
    }
    BP.limparMensagem(elVitoria);

    const item = BANCO[estado.perguntas[estado.atual]];
    elContador.textContent = `Frase ${estado.atual + 1} de ${POR_RODADA}`;
    elAfirmacao.textContent = item.frase;

    const respondida = estado.escolha !== null;
    botoes.forEach((botao) => {
      const valor = botao.dataset.resposta === 'true';
      botao.disabled = respondida;
      botao.classList.toggle('marcada-certa', respondida && valor === item.certo);
      botao.classList.toggle('marcada-errada', respondida && valor === estado.escolha && valor !== item.certo);
    });

    if (respondida) {
      const acertou = estado.escolha === item.certo;
      elFeedback.className = `feedback ${acertou ? 'certo' : 'errado'}`;
      elFeedback.innerHTML = '<strong></strong><span></span>';
      elFeedback.querySelector('strong').textContent = acertou
        ? 'Correto!'
        : `Não é bem assim — a frase é ${item.certo ? 'verdadeira' : 'falsa'}.`;
      elFeedback.querySelector('span').textContent = item.explicacao;
      elProxima.hidden = false;
      document.getElementById('texto-proxima').textContent =
        estado.atual + 1 === POR_RODADA ? 'Ver resultado' : 'Próxima frase';
    } else {
      elFeedback.className = 'feedback';
      elFeedback.innerHTML = '';
      elProxima.hidden = true;
    }
  }

  botoes.forEach((botao) => {
    botao.addEventListener('click', () => {
      if (estado.escolha !== null) return;
      estado.escolha = botao.dataset.resposta === 'true';
      if (estado.escolha === BANCO[estado.perguntas[estado.atual]].certo) estado.acertos++;
      salvar();
      desenhar();
      elProxima.focus();
    });
  });

  elProxima.addEventListener('click', () => {
    estado.atual++;
    estado.escolha = null;
    if (estado.atual >= POR_RODADA) {
      if (dados.recorde === undefined || estado.acertos > dados.recorde) dados.recorde = estado.acertos;
      BP.salvarResumo(CHAVE, `Recorde: ${dados.recorde}/${POR_RODADA}`);
    }
    salvar();
    desenhar();
    if (estado.atual < POR_RODADA) botoes[0].focus();
  });

  function novaRodada() {
    estado = {
      perguntas: BP.embaralhar(BANCO.map((_, i) => i)).slice(0, POR_RODADA),
      atual: 0,
      acertos: 0,
      escolha: null
    };
    salvar();
    desenhar();
  }

  document.getElementById('recomecar').addEventListener('click', novaRodada);

  const salvo = dados.estado;
  if (salvo && Array.isArray(salvo.perguntas) && salvo.perguntas.length === POR_RODADA &&
      salvo.perguntas.every((i) => i < BANCO.length)) {
    estado = salvo;
    desenhar();
  } else {
    novaRodada();
  }
})();
