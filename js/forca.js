/* ==========================================================
   Forca botânica
   localStorage: botanicaplay:forca = { ordem, posicao, tentadas, vitorias, sequencia, melhorSequencia }
   ========================================================== */
(function () {
  'use strict';

  const CHAVE = 'forca';
  const MAX_ERROS = 6;
  const ALFABETO = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

  const BANCO = [
    ['Fotossíntese', 'Processo que transforma luz, água e gás carbônico em açúcar.'],
    ['Clorofila', 'Pigmento que dá a cor verde às folhas.'],
    ['Xilema', 'Tecido que conduz a seiva bruta, da raiz para cima.'],
    ['Floema', 'Tecido que conduz a seiva elaborada, rica em açúcares.'],
    ['Transpiração', 'Perda de água em forma de vapor pelas folhas.'],
    ['Germinação', 'Quando a semente desperta e começa a crescer.'],
    ['Polinização', 'Transporte do pólen até o estigma da flor.'],
    ['Rizoma', 'Caule subterrâneo que cresce na horizontal, como o do gengibre.'],
    ['Gavinha', 'Estrutura enrolada que ajuda a planta a se prender e subir.'],
    ['Estigma', 'Parte da flor que recebe o pólen.'],
    ['Giberelina', 'Hormônio que estimula a germinação e o crescimento do caule.'],
    ['Cotilédone', 'Folha do embrião que nutre a plantinha no começo da vida.'],
    ['Coifa', 'Estrutura que protege a ponta da raiz.'],
    ['Esporo', 'Célula de reprodução das samambaias e dos musgos.']
  ];

  const elPlanta = document.getElementById('planta');
  const elDica = document.getElementById('dica');
  const elPalavra = document.getElementById('palavra');
  const elLeitor = document.getElementById('palavra-leitor');
  const elTeclado = document.getElementById('teclado');
  const elFolhas = document.getElementById('folhas');
  const elVitorias = document.getElementById('vitorias');
  const elSequencia = document.getElementById('sequencia');
  const elVitoria = document.getElementById('vitoria');

  let dados = BP.ler(CHAVE, {});
  dados.vitorias = dados.vitorias || 0;
  dados.sequencia = dados.sequencia || 0;
  dados.melhorSequencia = dados.melhorSequencia || 0;

  /* ---------- planta (SVG) ---------- */
  function folha(x, y, lado) {
    const s = lado; // 1 = esquerda, -1 = direita
    return `M${x} ${y} C ${x - s * 18} ${y - 16}, ${x - s * 42} ${y - 14}, ${x - s * 54} ${y - 2} ` +
           `C ${x - s * 38} ${y + 12}, ${x - s * 16} ${y + 10}, ${x} ${y} Z`;
  }
  const POSICOES_FOLHAS = [[100, 176, 1], [100, 154, -1], [100, 130, 1], [100, 106, -1], [100, 82, 1], [100, 60, -1]];
  elPlanta.innerHTML =
    '<svg viewBox="0 0 200 250">' +
      '<path class="caule" d="M100 204 C 98 160, 104 110, 100 44"/>' +
      POSICOES_FOLHAS.map(([x, y, s]) => `<path class="folha-planta" d="${folha(x, y, s)}"/>`).join('') +
      '<path class="vaso" d="M58 204 H142 L132 244 H68 Z"/>' +
    '</svg>';
  const folhasSvg = [...elPlanta.querySelectorAll('.folha-planta')];

  /* ---------- teclado ---------- */
  ALFABETO.forEach((letra) => {
    const botao = document.createElement('button');
    botao.type = 'button';
    botao.className = 'tecla';
    botao.textContent = letra;
    botao.dataset.letra = letra;
    elTeclado.appendChild(botao);
  });
  const teclas = new Map([...elTeclado.children].map((b) => [b.dataset.letra, b]));

  /* ---------- estado da rodada ---------- */
  function palavraAtual() { return BANCO[dados.ordem[dados.posicao]]; }

  function erros() {
    const alvo = BP.normalizar(palavraAtual()[0]);
    return dados.tentadas.filter((l) => !alvo.includes(l)).length;
  }

  function venceu() {
    const alvo = BP.normalizar(palavraAtual()[0]).replace(/[^A-Z]/g, '');
    return [...alvo].every((l) => dados.tentadas.includes(l));
  }

  function terminou() { return venceu() || erros() >= MAX_ERROS; }

  function desenhar() {
    const [palavra, dica] = palavraAtual();
    const alvo = BP.normalizar(palavra);
    const fim = terminou();
    const perdeu = fim && !venceu();
    const qtdErros = erros();

    elDica.textContent = dica;

    elPalavra.innerHTML = '';
    const leitura = [];
    [...palavra].forEach((caractere, i) => {
      const slot = document.createElement('span');
      slot.className = 'slot';
      const base = alvo[i];
      const revelada = dados.tentadas.includes(base);
      if (revelada) {
        slot.textContent = caractere.toUpperCase();
        slot.classList.add('revelada');
        leitura.push(caractere.toUpperCase());
      } else if (perdeu) {
        slot.textContent = caractere.toUpperCase();
        slot.classList.add('faltou');
        leitura.push(caractere.toUpperCase());
      } else {
        leitura.push('vazio');
      }
      elPalavra.appendChild(slot);
    });
    elLeitor.textContent = `Palavra com ${palavra.length} letras: ${leitura.join(', ')}.`;

    teclas.forEach((botao, letra) => {
      const tentada = dados.tentadas.includes(letra);
      botao.classList.toggle('certa', tentada && alvo.includes(letra));
      botao.classList.toggle('errada', tentada && !alvo.includes(letra));
      botao.classList.toggle('fim', fim);
      botao.disabled = tentada || fim;
      botao.setAttribute('aria-label', tentada ? `${letra}, ${alvo.includes(letra) ? 'acertou' : 'errou'}` : letra);
    });

    folhasSvg.forEach((f, i) => f.classList.toggle('caida', i >= MAX_ERROS - qtdErros));
    elPlanta.classList.toggle('murcha', perdeu);

    elFolhas.textContent = MAX_ERROS - qtdErros;
    elVitorias.textContent = dados.vitorias;
    elSequencia.textContent = dados.sequencia;

    if (fim) {
      if (perdeu) BP.mostrarMensagem(elVitoria, `As folhas caíram! A palavra era ${palavra}.`, 'derrota');
      else BP.mostrarMensagem(elVitoria, `Acertou! A palavra era ${palavra}.`);
    } else {
      BP.limparMensagem(elVitoria);
    }
  }

  function salvar() { BP.salvar(CHAVE, dados); }

  function chutar(letra) {
    if (terminou() || dados.tentadas.includes(letra)) return;
    dados.tentadas.push(letra);
    const alvo = BP.normalizar(palavraAtual()[0]);
    BP.anunciar(alvo.includes(letra) ? `Tem a letra ${letra}.` : `Não tem ${letra}. A planta perdeu uma folha.`);

    if (terminou()) {
      if (venceu()) {
        dados.vitorias++;
        dados.sequencia++;
        dados.melhorSequencia = Math.max(dados.melhorSequencia, dados.sequencia);
      } else {
        dados.sequencia = 0;
      }
      BP.salvarResumo(CHAVE, `${dados.vitorias} vitória${dados.vitorias === 1 ? '' : 's'}`);
    }
    salvar();
    desenhar();
  }

  function novaPalavra() {
    /* Palavra pela metade conta como desistência e zera a sequência. */
    if (dados.ordem && dados.tentadas && dados.tentadas.length && !terminou()) dados.sequencia = 0;
    dados.posicao = (dados.posicao ?? -1) + 1;
    if (!dados.ordem || dados.posicao >= dados.ordem.length) {
      dados.ordem = BP.embaralhar(BANCO.map((_, i) => i));
      dados.posicao = 0;
    }
    dados.tentadas = [];
    salvar();
    desenhar();
  }

  elTeclado.addEventListener('click', (evento) => {
    const botao = evento.target.closest('.tecla');
    if (botao) chutar(botao.dataset.letra);
  });

  document.addEventListener('keydown', (evento) => {
    if (evento.ctrlKey || evento.metaKey || evento.altKey) return;
    if (evento.target.closest && evento.target.closest('a, button') && evento.key === 'Enter') return;
    if (/^[a-zA-ZÀ-ÿ]$/.test(evento.key)) {
      const letra = BP.normalizar(evento.key);
      if (teclas.has(letra)) chutar(letra);
    }
  });

  document.getElementById('nova').addEventListener('click', novaPalavra);

  const valido = Array.isArray(dados.ordem) && dados.ordem.length === BANCO.length &&
    Number.isInteger(dados.posicao) && dados.posicao < BANCO.length && Array.isArray(dados.tentadas);
  if (valido) desenhar();
  else {
    dados.ordem = null;
    dados.posicao = -1;
    dados.tentadas = [];
    novaPalavra();
  }
})();
