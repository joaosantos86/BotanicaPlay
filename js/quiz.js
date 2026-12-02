/* ==========================================================
   Quiz de alternativas (múltipla escolha)
   Em cada questão, a alternativa correta é sempre a primeira do BANCO;
   a ordem exibida é embaralhada e salva no estado.
   localStorage: botanicaplay:quiz = { estado: { itens: [{q, ordem}], atual, acertos, escolha }, recorde }
   ========================================================== */
(function () {
  'use strict';

  const CHAVE = 'quiz';
  const POR_RODADA = 10;
  const LETRAS = ['A', 'B', 'C', 'D'];

  const BANCO = [
    { pergunta: 'Qual tecido conduz a seiva bruta, formada por água e sais minerais?',
      alternativas: ['Xilema', 'Floema', 'Epiderme', 'Parênquima'],
      explicacao: 'O xilema leva a seiva bruta da raiz até as folhas. O floema leva a seiva elaborada.' },
    { pergunta: 'Em qual organela acontece a fotossíntese?',
      alternativas: ['Cloroplasto', 'Mitocôndria', 'Vacúolo', 'Núcleo'],
      explicacao: 'O cloroplasto guarda a clorofila, que capta a luz usada na fotossíntese.' },
    { pergunta: 'Qual hormônio vegetal acelera o amadurecimento dos frutos?',
      alternativas: ['Etileno', 'Auxina', 'Giberelina', 'Citocinina'],
      explicacao: 'O etileno é um gás: uma fruta madura libera etileno e faz as vizinhas amadurecerem.' },
    { pergunta: 'Qual estrutura protege a ponta da raiz?',
      alternativas: ['Coifa', 'Cutícula', 'Bainha', 'Gema'],
      explicacao: 'A coifa é um capuz de células que se desgasta e se renova enquanto a raiz cresce.' },
    { pergunta: 'Qual é a principal função dos estômatos?',
      alternativas: ['Regular as trocas gasosas e a transpiração', 'Absorver água do solo', 'Produzir pólen', 'Armazenar amido'],
      explicacao: 'Os estômatos abrem e fecham para deixar entrar gás carbônico e controlar a saída de vapor d’água.' },
    { pergunta: 'Qual grupo de plantas produz flores e frutos?',
      alternativas: ['Angiospermas', 'Gimnospermas', 'Pteridófitas', 'Briófitas'],
      explicacao: 'Só as angiospermas têm flores e frutos que envolvem as sementes.' },
    { pergunta: 'As samambaias pertencem a qual grupo?',
      alternativas: ['Pteridófitas', 'Briófitas', 'Gimnospermas', 'Angiospermas'],
      explicacao: 'Samambaias são pteridófitas: têm vasos condutores, mas não têm sementes.' },
    { pergunta: 'O fruto se forma a partir de qual parte da flor?',
      alternativas: ['Ovário', 'Antera', 'Estigma', 'Sépala'],
      explicacao: 'Depois da fecundação, o ovário cresce e vira o fruto; os óvulos viram sementes.' },
    { pergunta: 'Qual gás as plantas liberam durante a fotossíntese?',
      alternativas: ['Oxigênio', 'Gás carbônico', 'Nitrogênio', 'Metano'],
      explicacao: 'O oxigênio vem da quebra da molécula de água na etapa que depende de luz.' },
    { pergunta: 'Qual hormônio faz o caule se curvar em direção à luz?',
      alternativas: ['Auxina', 'Etileno', 'Ácido abscísico', 'Clorofila'],
      explicacao: 'A auxina se acumula no lado sombreado, que cresce mais e curva o caule para a luz.' },
    { pergunta: 'Qual parte da flor produz o pólen?',
      alternativas: ['Antera', 'Ovário', 'Estigma', 'Pétala'],
      explicacao: 'A antera fica na ponta do estame, a parte masculina da flor.' },
    { pergunta: 'Os musgos são exemplos de:',
      alternativas: ['Briófitas', 'Pteridófitas', 'Gimnospermas', 'Angiospermas'],
      explicacao: 'Briófitas não têm vasos condutores, por isso são pequenas e vivem em lugares úmidos.' },
    { pergunta: 'O pinheiro produz sementes, mas não produz frutos. Ele é uma:',
      alternativas: ['Gimnosperma', 'Angiosperma', 'Briófita', 'Pteridófita'],
      explicacao: 'Gimnospermas têm sementes “nuas”, presas às pinhas, sem fruto em volta.' },
    { pergunta: 'A seiva elaborada é rica em:',
      alternativas: ['Açúcares produzidos na fotossíntese', 'Apenas água', 'Sais minerais do solo', 'Gás oxigênio'],
      explicacao: 'A seiva elaborada leva os açúcares das folhas para o resto da planta pelo floema.' },
    { pergunta: 'Qual pigmento dá a cor verde às plantas?',
      alternativas: ['Clorofila', 'Caroteno', 'Antocianina', 'Xantofila'],
      explicacao: 'A clorofila absorve luz azul e vermelha e reflete a verde.' }
  ];

  const elNumero = document.getElementById('numero');
  const elAcertos = document.getElementById('acertos');
  const elContador = document.getElementById('contador');
  const elEnunciado = document.getElementById('enunciado');
  const elAlternativas = document.getElementById('alternativas');
  const elFeedback = document.getElementById('feedback');
  const elProxima = document.getElementById('proxima');
  const elTextoProxima = document.getElementById('texto-proxima');
  const elCartao = document.getElementById('cartao');
  const elVitoria = document.getElementById('vitoria');

  let dados = BP.ler(CHAVE, {});
  let estado = null; // escolha = posição exibida (0–3) ou null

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
      BP.mostrarMensagem(elVitoria, `Quiz concluído! Você acertou ${estado.acertos} de ${POR_RODADA} questões.${extra}`);
      return;
    }
    BP.limparMensagem(elVitoria);

    const item = estado.itens[estado.atual];
    const questao = BANCO[item.q];
    const respondida = estado.escolha !== null;
    const posCorreta = item.ordem.indexOf(0);

    elContador.textContent = `Questão ${estado.atual + 1} de ${POR_RODADA}`;
    elEnunciado.textContent = questao.pergunta;

    elAlternativas.innerHTML = '';
    item.ordem.forEach((original, pos) => {
      const botao = document.createElement('button');
      botao.type = 'button';
      botao.className = 'alternativa';
      botao.dataset.pos = pos;
      botao.innerHTML = '<span class="alt-letra" aria-hidden="true"></span><span class="alt-texto"></span>';
      botao.querySelector('.alt-letra').textContent = LETRAS[pos];
      botao.querySelector('.alt-texto').textContent = questao.alternativas[original];
      botao.disabled = respondida;

      let estadoLeitura = '';
      if (respondida && pos === posCorreta) {
        botao.classList.add('correta');
        estadoLeitura = ', alternativa correta';
      } else if (respondida && pos === estado.escolha) {
        botao.classList.add('marcada-errada');
        estadoLeitura = ', sua resposta';
      }
      botao.setAttribute('aria-label', `${LETRAS[pos]}: ${questao.alternativas[original]}${estadoLeitura}`);
      elAlternativas.appendChild(botao);
    });

    if (respondida) {
      const acertou = estado.escolha === posCorreta;
      elFeedback.className = `feedback ${acertou ? 'certo' : 'errado'}`;
      elFeedback.innerHTML = '<strong></strong><span></span>';
      elFeedback.querySelector('strong').textContent = acertou
        ? 'Correto!'
        : `Não foi dessa vez — a resposta é ${LETRAS[posCorreta]}) ${questao.alternativas[0]}.`;
      elFeedback.querySelector('span').textContent = questao.explicacao;
      elProxima.hidden = false;
      elTextoProxima.textContent = estado.atual + 1 === POR_RODADA ? 'Ver resultado' : 'Próxima questão';
    } else {
      elFeedback.className = 'feedback';
      elFeedback.innerHTML = '';
      elProxima.hidden = true;
    }
  }

  function responder(pos) {
    if (estado.atual >= POR_RODADA || estado.escolha !== null) return;
    estado.escolha = pos;
    if (estado.itens[estado.atual].ordem[pos] === 0) estado.acertos++;
    salvar();
    desenhar();
    elProxima.focus();
  }

  elAlternativas.addEventListener('click', (evento) => {
    const botao = evento.target.closest('.alternativa');
    if (botao) responder(Number(botao.dataset.pos));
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
    const primeira = elAlternativas.querySelector('.alternativa');
    if (primeira && estado.atual < POR_RODADA) primeira.focus();
  });

  document.addEventListener('keydown', (evento) => {
    if (evento.ctrlKey || evento.metaKey || evento.altKey) return;
    const pos = LETRAS.indexOf(evento.key.toUpperCase());
    if (pos >= 0) responder(pos);
  });

  function novaRodada() {
    estado = {
      itens: BP.embaralhar(BANCO.map((_, i) => i)).slice(0, POR_RODADA)
        .map((q) => ({ q, ordem: BP.embaralhar([0, 1, 2, 3]) })),
      atual: 0,
      acertos: 0,
      escolha: null
    };
    salvar();
    desenhar();
  }

  document.getElementById('recomecar').addEventListener('click', novaRodada);

  const salvo = dados.estado;
  if (salvo && Array.isArray(salvo.itens) && salvo.itens.length === POR_RODADA &&
      salvo.itens.every((it) => it.q < BANCO.length && Array.isArray(it.ordem) && it.ordem.length === 4)) {
    estado = salvo;
    desenhar();
  } else {
    novaRodada();
  }
})();
