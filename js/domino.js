/* ==========================================================
   Dominó de conceitos
   Peça k = [termo k | definição do termo k+1]. A peça inicial traz a definição do termo 0.
   localStorage: botanicaplay:domino = { estado: { ordem, colocadas, mao, erros }, recorde }
   ========================================================== */
(function () {
  'use strict';

  const CHAVE = 'domino';
  const TOTAL = 7;

  const BANCO = [
    ['Semente', 'Guarda o embrião e o alimento da futura planta.'],
    ['Raiz', 'Fixa a planta no solo e absorve água e sais minerais.'],
    ['Caule', 'Sustenta a planta e liga as raízes às folhas.'],
    ['Folha', 'Principal órgão onde acontece a fotossíntese.'],
    ['Flor', 'Órgão reprodutor das angiospermas.'],
    ['Fruto', 'Ovário desenvolvido que protege as sementes.'],
    ['Estômato', 'Poro da folha que regula as trocas gasosas.'],
    ['Clorofila', 'Pigmento verde que absorve a luz.'],
    ['Xilema', 'Conduz a seiva bruta da raiz até as folhas.'],
    ['Floema', 'Conduz a seiva elaborada, rica em açúcares.'],
    ['Pólen', 'Grão que carrega o gameta masculino da planta.']
  ];

  const elTrilha = document.getElementById('trilha');
  const elPonta = document.getElementById('ponta');
  const elMao = document.getElementById('mao');
  const elPecas = document.getElementById('pecas');
  const elErros = document.getElementById('erros');
  const elVitoria = document.getElementById('vitoria');

  let dados = BP.ler(CHAVE, {});
  let estado = null; // { ordem: [índices do BANCO], colocadas: n, mao: [k], erros }

  const termo = (k) => BANCO[estado.ordem[k]][0];
  const definicao = (k) => BANCO[estado.ordem[k]][1];

  function criarPeca(tag, textoTermo, textoDef, marcoTermo, marcoDef) {
    const peca = document.createElement(tag);
    peca.className = 'peca';
    peca.innerHTML = '<span class="peca-termo"></span><span class="peca-divisor" aria-hidden="true"></span><span class="peca-def"></span>';
    const elTermo = peca.querySelector('.peca-termo');
    const elDef = peca.querySelector('.peca-def');
    elTermo.textContent = textoTermo;
    elDef.textContent = textoDef;
    if (marcoTermo) elTermo.classList.add('peca-marco');
    if (marcoDef) elDef.classList.add('peca-marco');
    return peca;
  }

  function defDaPeca(k) {
    return k + 1 < TOTAL ? definicao(k + 1) : 'FIM';
  }

  function desenhar() {
    const completo = estado.colocadas === TOTAL;

    /* trilha */
    elTrilha.innerHTML = '';
    const inicio = criarPeca('li', 'INÍCIO', definicao(0), true, false);
    elTrilha.appendChild(inicio);
    for (let k = 0; k < estado.colocadas; k++) {
      elTrilha.appendChild(criarPeca('li', termo(k), defDaPeca(k), false, k + 1 === TOTAL));
    }
    if (!completo) elTrilha.lastElementChild.classList.add('ponta');

    /* ponta aberta */
    if (completo) {
      elPonta.innerHTML = '';
    } else {
      elPonta.innerHTML = '<span class="rotulo">Qual termo corresponde a esta definição?</span><p></p>';
      elPonta.querySelector('p').textContent = definicao(estado.colocadas);
    }

    /* mão */
    elMao.innerHTML = '';
    estado.mao.forEach((k) => {
      const peca = criarPeca('button', termo(k), defDaPeca(k), false, k + 1 === TOTAL);
      peca.type = 'button';
      peca.dataset.peca = k;
      peca.setAttribute('aria-label', `Peça: termo ${termo(k)}. Outro lado: ${defDaPeca(k) === 'FIM' ? 'fim da trilha' : defDaPeca(k)}`);
      elMao.appendChild(peca);
    });
    document.getElementById('titulo-mao').hidden = completo;

    elPecas.textContent = `${estado.colocadas}/${TOTAL}`;
    elErros.textContent = estado.erros;

    if (completo) {
      const extra = dados.recorde !== undefined ? ` Seu recorde: ${dados.recorde} erro${dados.recorde === 1 ? '' : 's'}.` : '';
      BP.mostrarMensagem(elVitoria, `Trilha completa com ${estado.erros} erro${estado.erros === 1 ? '' : 's'}!${extra}`);
    } else {
      BP.limparMensagem(elVitoria);
    }
  }

  function salvar() {
    dados.estado = estado;
    BP.salvar(CHAVE, dados);
  }

  elMao.addEventListener('click', (evento) => {
    const botao = evento.target.closest('.peca');
    if (!botao) return;
    const k = Number(botao.dataset.peca);

    if (k === estado.colocadas) {
      estado.colocadas++;
      estado.mao = estado.mao.filter((x) => x !== k);
      if (estado.colocadas === TOTAL) {
        if (dados.recorde === undefined || estado.erros < dados.recorde) dados.recorde = estado.erros;
        BP.salvarResumo(CHAVE, `Recorde: ${dados.recorde} erro${dados.recorde === 1 ? '' : 's'}`);
      }
      salvar();
      desenhar();
      BP.anunciar(`Certo! ${termo(k)} encaixou na trilha.`);
      const primeira = elMao.querySelector('.peca');
      if (primeira) primeira.focus();
    } else {
      estado.erros++;
      salvar();
      elErros.textContent = estado.erros;
      botao.classList.remove('tremer');
      void botao.offsetWidth; // reinicia a animação
      botao.classList.add('tremer');
      BP.anunciar(`${termo(k)} não corresponde a essa definição.`);
    }
  });

  elMao.addEventListener('animationend', (evento) => evento.target.classList.remove('tremer'));

  function novoJogo() {
    const ordem = BP.embaralhar(BANCO.map((_, i) => i)).slice(0, TOTAL);
    estado = {
      ordem,
      colocadas: 0,
      mao: BP.embaralhar(ordem.map((_, k) => k)),
      erros: 0
    };
    salvar();
    desenhar();
  }

  document.getElementById('embaralhar').addEventListener('click', novoJogo);

  const salvo = dados.estado;
  if (salvo && Array.isArray(salvo.ordem) && salvo.ordem.length === TOTAL && Array.isArray(salvo.mao)) {
    estado = salvo;
    desenhar();
  } else {
    novoJogo();
  }
})();
