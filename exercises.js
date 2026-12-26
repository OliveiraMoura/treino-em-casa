'use strict';
/* Catálogo de exercícios (somente peso do corpo).
   g: grupo (superior, inferior, core, cardio, aquecimento, alongamento) · m: músculo principal
   lv: 1 fácil, 2 médio, 3 difícil · jump: tem salto · sides: troca de lado na metade do tempo */
const EXERCISES = (() => {
  const P = (p, r) => ({ p, r });
  const line = (x, y, deg, len = 54) => ({ h: [x + Math.cos(deg * Math.PI / 180) * len, y - Math.sin(deg * Math.PI / 180) * len], t: 90 - deg });
  const list = [];
  const add = (id, name, g, m, lv, opt, how, breath, anim) => list.push({ id, name, g, m, lv, ...opt, how, breath, anim });

  // Posições-base reutilizadas
  const HIGH = { ...line(36, 130, 19.5), fa: [36, 130], fb: [36, 130], ta: 80, tb: 80, ka: .4, kb: .4, a: [118, 135], b: [118, 135] };
  const LOW = { ...HIGH, ...line(36, 130, 3.8) };
  const FOREARM = { ...HIGH, ...line(36, 130, 8.3), a: [143, 135], b: [143, 135] };
  const QUAD = { h: [84, 108], t: 80, fa: [57, 134], fb: [57, 134], ta: 180, tb: 180, a: [120, 135], b: [120, 135] };
  const SUP = { h: [104, 132], t: -90, a: [101, 136], b: [101, 136], fa: [138, 135], fb: [138, 135] };
  const PRONE = { h: [92, 132], t: 90, fa: [39, 134], fb: [39, 134], ta: 175, tb: 175, ka: .3, kb: .3, a: P(90, 35.8), b: P(90, 35.8) };
  const SQUAT = { h: [78, 112], t: 35, a: P(90, 34), b: P(90, 34) };
  const CROUCH = { h: [76, 112], t: 70, a: [112, 135], b: [112, 135], fa: [86, 135], fb: [82, 135] };
  const BPLANK = { ...line(32, 130, 19.5), a: [112, 135], b: [112, 135], fa: [32, 130], fb: [32, 130], ta: 80, tb: 80 };
  const BSTAND = { h: [84, 82], fa: [86, 135], fb: [82, 135] };

  /* ---------- Superior ---------- */
  add('flexao', 'Flexão de braço', 'superior', 'Peito', 2, {},
    ['Mãos um pouco mais abertas que os ombros.', 'Corpo reto da cabeça aos calcanhares, abdômen firme.', 'Desça o peito até perto do chão sem abrir demais os cotovelos.'],
    'Inspire ao descer, solte o ar ao empurrar.', { dur: 2.8, base: HIGH, kf: [{}, LOW] });
  add('flexao-joelhos', 'Flexão com joelhos no chão', 'superior', 'Peito', 1, {},
    ['Apoie os joelhos e mantenha uma linha reta até os ombros.', 'Não deixe o quadril cair nem subir.', 'Desça com controle e empurre o chão.'],
    'Inspire ao descer, solte o ar ao subir.',
    { dur: 2.8, base: { fa: [47, 120], fb: [47, 120], ta: 215, tb: 215, a: [122, 135], b: [122, 135] }, kf: [line(70, 134, 32.7, 27), line(70, 134, 9, 27)] });
  add('flexao-parede', 'Flexão na parede', 'superior', 'Peito', 1, {},
    ['Fique a um passo da parede, mãos na altura do peito.', 'Incline o corpo todo, sem dobrar o quadril.', 'Aproxime o peito da parede e empurre de volta.'],
    'Inspire ao se aproximar, solte o ar ao empurrar.',
    { dur: 2.8, wall: 'right', base: { a: [142, 54], b: [142, 54], fa: [88, 135], fb: [86, 135] }, kf: [line(88, 135, 78), line(88, 135, 66)] });
  add('flexao-fechada', 'Flexão fechada', 'superior', 'Tríceps', 3, {},
    ['Mãos alinhadas com os ombros, dedos para a frente.', 'Cotovelos raspando nas costelas durante todo o movimento.', 'Se pesar, apoie os joelhos.'],
    'Inspire ao descer, solte o ar ao subir.', { dur: 3.2, base: { ...HIGH, a: [111, 135], b: [111, 135] }, kf: [{}, LOW] });
  add('flexao-pike', 'Flexão em V invertido', 'superior', 'Ombros', 3, {},
    ['Quadril alto, formando um V com o corpo.', 'Desça o topo da cabeça em direção ao chão.', 'Empurre até esticar os braços, sem travar os cotovelos.'],
    'Inspire ao descer, solte o ar ao empurrar.',
    { dur: 3, base: { fa: [64, 132], fb: [64, 132], ta: 45, tb: 45, a: [140, 135], b: [140, 135] }, kf: [{ h: [90, 86], t: 125 }, { h: [100, 93], t: 135 }] });
  add('triceps-chao', 'Tríceps no chão', 'superior', 'Tríceps', 2, {},
    ['Sente, mãos atrás do quadril, e levante o bumbum.', 'Dobre os cotovelos para trás, sem abri-los.', 'Estique os braços mantendo os ombros longe das orelhas.'],
    'Inspire ao dobrar, solte o ar ao esticar.',
    { dur: 2.4, base: { fa: [146, 135], fb: [142, 135], a: [77, 135], b: [77, 135], n: -30 }, kf: [{ h: [112, 118], t: -60 }, { h: [112, 125], t: -67 }] });
  add('toque-ombro', 'Prancha com toque no ombro', 'superior', 'Ombros', 2, {},
    ['Prancha alta, pés afastados para dar estabilidade.', 'Toque o ombro oposto com uma mão de cada vez.', 'Evite balançar o quadril.'],
    'Respire de forma contínua, soltando o ar em cada toque.', { dur: 3.2, base: HIGH, kf: [{}, { a: [125, 108] }, {}, { b: [125, 108] }] });
  add('prancha-sobe-desce', 'Prancha sobe e desce', 'superior', 'Tríceps', 3, {},
    ['Comece na prancha com antebraços apoiados.', 'Suba uma mão de cada vez até a prancha alta.', 'Desça do mesmo jeito, alternando o braço que começa.'],
    'Solte o ar ao subir, inspire ao descer.',
    { dur: 4.4, thumb: 2, base: FOREARM, kf: [{}, { ...line(36, 130, 14), a: [124, 135] }, { ...line(36, 130, 19.5), a: [122, 135], b: [122, 135] }, { ...line(36, 130, 14), b: [122, 135] }] });
  add('puxada-solo', 'Puxada no solo', 'superior', 'Costas', 1, {},
    ['De bruços, tire o peito e os braços do chão.', 'Puxe os cotovelos para trás, juntando as escápulas.', 'Olhe para o chão para manter o pescoço neutro.'],
    'Solte o ar ao puxar, inspire ao esticar.',
    { dur: 3, base: { ...PRONE, t: 76, n: 80, ea: 1, eb: 1 }, kf: [{ a: P(97, 35.8), b: P(97, 35.8) }, { a: P(150, 9), b: P(150, 9) }] });
  add('nadador', 'Nadador', 'superior', 'Costas', 1, {},
    ['De bruços, braços esticados à frente.', 'Levante um braço e a perna oposta ao mesmo tempo.', 'Alterne em ritmo constante, sem jogar o pescoço para trás.'],
    'Respire de forma contínua e ritmada.',
    { dur: 2, base: { ...PRONE, t: 82, n: 82 }, kf: [{ a: P(110, 35.8), b: P(83, 35.8), fb: [40, 118], fa: [39, 134] }, { a: P(83, 35.8), b: P(110, 35.8), fa: [40, 118], fb: [39, 134] }] });
  add('super-homem', 'Super-homem', 'superior', 'Costas', 1, {},
    ['De bruços, braços à frente e pernas esticadas.', 'Levante peito, braços e pernas poucos centímetros.', 'Segure um segundo no alto, contraindo glúteos e costas.'],
    'Solte o ar ao subir, inspire ao descer.',
    { dur: 3.2, base: PRONE, kf: [{}, { t: 74, a: P(108, 35.8), b: P(108, 35.8), fa: [41, 119], fb: [41, 119] }, { t: 74, a: P(108, 35.8), b: P(108, 35.8), fa: [41, 119], fb: [41, 119] }] });

  /* ---------- Inferior ---------- */
  add('agachamento', 'Agachamento', 'inferior', 'Coxas', 1, {},
    ['Pés na largura dos ombros, pontas levemente para fora.', 'Leve o quadril para trás, como se fosse sentar.', 'Peito aberto e joelhos na direção dos pés.'],
    'Inspire ao descer, solte o ar ao subir.', { dur: 3, kf: [{}, SQUAT] });
  add('afundo', 'Afundo para trás', 'inferior', 'Coxas', 2, {},
    ['Dê um passo longo para trás e desça na vertical.', 'O joelho de trás quase toca o chão.', 'Empurre com o calcanhar da frente para voltar e alterne.'],
    'Inspire ao descer, solte o ar ao subir.',
    { dur: 4.6, base: { a: P(12, 25), b: P(12, 25), h: [112, 82], fa: [115, 135], fb: [111, 135] }, kf: [{}, { h: [94, 105], fa: [64, 130], ta: 60, fb: [116, 135] }, {}, { h: [94, 105], fb: [64, 130], tb: 60, fa: [116, 135] }] });
  add('ponte', 'Ponte de glúteos', 'inferior', 'Glúteos', 1, {},
    ['Deite de costas, pés apoiados perto do bumbum.', 'Suba o quadril até alinhar joelhos, quadril e ombros.', 'Aperte os glúteos no alto, sem arquear a lombar.'],
    'Solte o ar ao subir, inspire ao descer.',
    { dur: 3, base: { ...SUP, n: -90, ea: .3, eb: .3, a: [97, 136], b: [97, 136], fa: [130, 135], fb: [128, 135] }, kf: [{ h: [98, 132] }, { h: [94, 114], t: -118 }, { h: [94, 114], t: -118 }] });
  add('ponte-unilateral', 'Ponte com uma perna', 'inferior', 'Glúteos', 3, { sides: true },
    ['Na posição da ponte, estique uma perna no ar.', 'Suba usando só a perna apoiada.', 'Mantenha os dois lados do quadril na mesma altura.'],
    'Solte o ar ao subir, inspire ao descer.',
    { dur: 3, base: { ...SUP, n: -90, ea: .3, eb: .3, a: [97, 136], b: [97, 136], fb: [130, 135], ta: -50 }, kf: [{ h: [98, 132], fa: P(118, 53.8) }, { h: [94, 114], t: -118, fa: P(118, 53.8) }] });
  add('sumo', 'Agachamento sumô', 'inferior', 'Glúteos', 1, {},
    ['Pés bem afastados, pontas para fora.', 'Desça com o tronco reto e os joelhos abertos.', 'Suba apertando os glúteos.'],
    'Inspire ao descer, solte o ar ao subir.',
    { dur: 3, front: true, base: { fa: [130, 135], fb: [70, 135], a: P(-25, 15), b: P(25, 15) }, kf: [{ h: [100, 86] }, { h: [100, 111] }] });
  add('afundo-lateral', 'Afundo lateral', 'inferior', 'Coxas', 2, {},
    ['Pés bem afastados, apontando para a frente.', 'Dobre um joelho e leve o quadril para esse lado.', 'A outra perna fica esticada. Alterne os lados.'],
    'Inspire ao descer, solte o ar ao voltar.',
    { dur: 4.4, front: true, base: { h: [100, 89], fa: [134, 135], fb: [66, 135], a: P(-25, 15), b: P(25, 15) }, kf: [{}, { h: [119, 110], t: 8 }, {}, { h: [81, 110], t: -8 }] });
  add('cadeira', 'Cadeira na parede', 'inferior', 'Coxas', 2, { hold: true },
    ['Costas inteiras apoiadas na parede.', 'Desça até as coxas ficarem paralelas ao chão.', 'Joelhos acima dos calcanhares. Segure a posição.'],
    'Não prenda o ar: respire lento e contínuo.',
    { dur: 3.4, wall: 'left', base: { h: [78, 108], fa: [105, 135], fb: [102, 135] }, kf: [{ a: P(30, 33), b: P(30, 33) }, { a: P(34, 33), b: P(34, 33), t: 1.5 }] });
  add('panturrilha', 'Elevação de panturrilha', 'inferior', 'Panturrilhas', 1, {},
    ['Em pé, pés na largura do quadril.', 'Suba na ponta dos pés o máximo que conseguir.', 'Desça devagar. Use a parede se precisar de equilíbrio.'],
    'Solte o ar ao subir, inspire ao descer.',
    { dur: 2.2, kf: [{}, { h: [103, 74], fa: [106, 127], fb: [101, 127], ta: 62, tb: 62 }] });
  add('agachamento-salto', 'Agachamento com salto', 'inferior', 'Coxas', 3, { jump: true },
    ['Agache levando o quadril para trás.', 'Salte esticando o corpo todo.', 'Aterrisse macio, já dobrando os joelhos.'],
    'Inspire ao agachar, solte o ar no salto.',
    { dur: 2.2, thumb: 2, kf: [{ ...SQUAT, a: P(-30, 34), b: P(-30, 34) }, { a: P(60, 34), b: P(60, 34) }, { h: [100, 69], fa: [102, 122], fb: [97, 122], ta: 65, tb: 65, a: P(135, 34), b: P(135, 34) }, { a: P(60, 34), b: P(60, 34) }] });
  add('coice', 'Coice de glúteo', 'inferior', 'Glúteos', 1, { sides: true },
    ['Em quatro apoios, mãos abaixo dos ombros.', 'Empurre a sola do pé para o teto com o joelho dobrado.', 'Abdômen firme para não afundar a lombar.'],
    'Solte o ar ao subir, inspire ao descer.', { dur: 2.4, base: QUAD, kf: [{}, { fa: [54, 82] }] });
  add('levantamento-terra', 'Terra em uma perna', 'inferior', 'Posterior de coxa', 2, { sides: true },
    ['Apoie-se em uma perna com o joelho levemente dobrado.', 'Incline o tronco enquanto a outra perna sobe atrás.', 'Costas retas do início ao fim.'],
    'Inspire ao inclinar, solte o ar ao voltar.',
    { dur: 3.6, kf: [{}, { h: [94, 85], t: 78, fa: [43, 78], ka: .2, ta: 100, a: P(8, 34), b: P(-2, 34), fb: [99, 135] }] });

  /* ---------- Core ---------- */
  add('prancha', 'Prancha', 'core', 'Abdômen', 1, { hold: true },
    ['Antebraços no chão, cotovelos abaixo dos ombros.', 'Corpo em linha reta, glúteos e abdômen contraídos.', 'Olhe para o chão, pescoço relaxado. Segure.'],
    'Não prenda o ar: respire curto e constante.', { dur: 3.6, base: FOREARM, kf: [{}, { ...line(36, 130, 9.2) }] });
  add('prancha-lateral', 'Prancha lateral', 'core', 'Oblíquos', 2, { sides: true },
    ['De lado, apoie o antebraço abaixo do ombro.', 'Eleve o quadril até alinhar o corpo.', 'Estique o braço livre para o teto. Dobre os joelhos se pesar.'],
    'Respire lento, sem prender o ar.',
    { dur: 3.4, base: { ...FOREARM, a: P(178, 35.8), ta: 15, tb: 15, b: [139, 135] }, kf: [{}, { h: [90, 128], t: 72 }] });
  add('abdominal', 'Abdominal curto', 'core', 'Abdômen', 1, {},
    ['Deite de costas, joelhos dobrados e mãos atrás da cabeça.', 'Tire os ombros do chão enrolando a coluna.', 'Não puxe o pescoço com as mãos.'],
    'Solte o ar ao subir, inspire ao descer.',
    { dur: 2.6, base: SUP, kf: [{ a: P(275, 15), b: P(275, 15) }, { t: -62, c: 3, n: -45, a: P(233, 15), b: P(233, 15) }] });
  add('bicicleta', 'Abdominal bicicleta', 'core', 'Oblíquos', 2, {},
    ['Ombros fora do chão, mãos ao lado da cabeça.', 'Leve um joelho ao peito enquanto estica a outra perna.', 'Gire o tronco aproximando o cotovelo do joelho oposto.'],
    'Solte o ar a cada giro.',
    { dur: 1.9, base: { ...SUP, t: -58, c: 2, n: -45, a: P(230, 15), b: P(230, 15), ta: -40, tb: -40 }, kf: [{ fa: [130, 108], fb: [156, 122] }, { fa: [156, 122], fb: [130, 108] }] });
  add('elevacao-pernas', 'Elevação de pernas', 'core', 'Abdômen inferior', 2, {},
    ['Deite de costas, braços ao lado do corpo.', 'Suba as pernas quase esticadas até a vertical.', 'Desça devagar, sem descolar a lombar do chão.'],
    'Solte o ar ao subir, inspire ao descer.',
    { dur: 3.6, base: { ...SUP, ea: .3, eb: .3, ka: .4, kb: .4 }, kf: [{ fa: P(97, 53.8), fb: P(97, 53.8), ta: -80, tb: -80 }, { fa: P(172, 53.8), fb: P(172, 53.8), ta: -165, tb: -165 }] });
  add('inseto-morto', 'Inseto morto', 'core', 'Abdômen', 1, {},
    ['De costas, braços para o teto e joelhos a 90 graus.', 'Estique um braço para trás e a perna oposta à frente.', 'Mantenha a lombar colada no chão e alterne.'],
    'Solte o ar ao esticar, inspire ao voltar.',
    { dur: 4.4, base: { ...SUP, fa: [131, 105], fb: [131, 105], a: P(180, 35.8), b: P(180, 35.8), ta: -70, tb: -70 }, kf: [{}, { fa: [156, 124], b: P(258, 35.8) }, {}, { fb: [156, 124], a: P(258, 35.8) }] });
  add('perdigueiro', 'Perdigueiro', 'core', 'Lombar', 1, {},
    ['Em quatro apoios, coluna neutra.', 'Estique um braço à frente e a perna oposta atrás.', 'Segure um instante sem girar o quadril e alterne.'],
    'Solte o ar ao esticar, inspire ao voltar.',
    { dur: 4.8, base: QUAD, kf: [{}, { fa: [32, 104], ka: .2, b: [154, 97] }, {}, { fb: [32, 104], kb: .2, a: [154, 97] }] });
  add('remador', 'Abdominal remador', 'core', 'Abdômen', 3, {},
    ['Comece deitado, braços e pernas esticados.', 'Sente trazendo os joelhos ao peito e os braços à frente.', 'Volte com controle, sem bater os pés no chão.'],
    'Solte o ar ao fechar, inspire ao abrir.',
    { dur: 3.2, base: { ...SUP, ta: -60, tb: -60 }, kf: [{ fa: [156, 128], fb: [156, 128], a: P(262, 35.8), b: P(262, 35.8) }, { t: -32, c: 2, n: -20, fa: [133, 119], fb: [133, 119], a: P(80, 34), b: P(80, 34) }] });
  add('tesoura', 'Tesoura', 'core', 'Abdômen inferior', 2, {},
    ['De costas, mãos ao lado ou embaixo do quadril.', 'Alterne as pernas esticadas em movimentos curtos.', 'Quanto mais baixo, mais difícil. Lombar no chão.'],
    'Respire de forma contínua e ritmada.',
    { dur: 1.3, base: { ...SUP, ea: .3, eb: .3, ka: .4, kb: .4, ta: -60, tb: -60 }, kf: [{ fa: P(124, 53.8), fb: P(99, 53.8) }, { fa: P(99, 53.8), fb: P(124, 53.8) }] });
  add('escalador', 'Escalador', 'core', 'Abdômen', 2, {},
    ['Prancha alta, mãos abaixo dos ombros.', 'Leve um joelho de cada vez em direção ao peito.', 'Quadril baixo e ritmo constante.'],
    'Solte o ar a cada troca de perna.', { dur: 1.3, base: HIGH, kf: [{ fa: [82, 126], ka: 1 }, { fb: [82, 126], kb: 1 }] });

  /* ---------- Cardio / corpo todo ---------- */
  add('polichinelo', 'Polichinelo', 'cardio', 'Corpo todo', 1, { jump: true },
    ['Salte abrindo as pernas e subindo os braços.', 'Salte de novo para fechar.', 'Aterrisse na ponta dos pés, joelhos macios.'],
    'Respire de forma contínua e ritmada.',
    { dur: 1.3, front: true, thumb: 2, kf: [{}, { h: [100, 77], fa: [118, 126], fb: [82, 126], a: P(90, 35.8), b: P(-90, 35.8) }, { h: [100, 86], fa: [127, 135], fb: [73, 135], a: P(165, 35.8), b: P(-165, 35.8) }, { h: [100, 77], fa: [118, 126], fb: [82, 126], a: P(90, 35.8), b: P(-90, 35.8) }] });
  add('burpee', 'Burpee', 'cardio', 'Corpo todo', 3, { jump: true },
    ['Agache e apoie as mãos no chão.', 'Jogue os pés para trás até a prancha e volte.', 'Levante e salte com os braços para cima.'],
    'Solte o ar no salto, inspire ao agachar.',
    { dur: 4.2, thumb: 2, base: BSTAND, kf: [{}, CROUCH, BPLANK, CROUCH, { h: [84, 70], fa: [86, 123], fb: [82, 123], ta: 65, tb: 65, a: P(150, 35), b: P(150, 35) }] });
  add('burpee-sem-salto', 'Burpee sem salto', 'cardio', 'Corpo todo', 2, {},
    ['Agache e apoie as mãos no chão.', 'Leve um pé de cada vez para trás até a prancha.', 'Volte um pé de cada vez, levante e estique os braços.'],
    'Solte o ar ao levantar, inspire ao agachar.',
    { dur: 6, thumb: 3, base: BSTAND, kf: [{ a: P(172, 35.8), b: P(172, 35.8) }, CROUCH, { ...CROUCH, h: [78, 111], fa: [32, 130], ta: 80 }, BPLANK, { ...CROUCH, h: [78, 111], fb: [32, 130], tb: 80 }, CROUCH] });
  add('joelhos-altos', 'Corrida com joelhos altos', 'cardio', 'Pernas e fôlego', 2, { jump: true },
    ['Corra no lugar levando os joelhos à altura do quadril.', 'Tronco reto e braços acompanhando.', 'Apoie na ponta dos pés.'],
    'Respire curto e ritmado.',
    { dur: 0.95, base: { ta: 20, tb: 20 }, kf: [{ fa: [112, 104], a: P(-35, 26), b: P(95, 24) }, { fb: [112, 104], b: P(-35, 26), a: P(95, 24) }] });
  add('caminhada-maos', 'Caminhada com as mãos', 'cardio', 'Corpo todo', 2, {},
    ['Em pé, dobre o tronco e apoie as mãos no chão.', 'Caminhe com as mãos até a prancha alta.', 'Volte caminhando e levante enrolando a coluna.'],
    'Inspire ao descer, solte o ar ao voltar.',
    (() => { const s = { h: [60, 82], fa: [62, 135], fb: [58, 135] }, f = { h: [54, 84], t: 148, c: 2, a: [80, 134], b: [80, 134] },
      m1 = { h: [78, 90], t: 125, a: [128, 135], b: [112, 135], ta: 25, tb: 25 }, m2 = { ...m1, a: [112, 135], b: [128, 135] },
      p = { ...line(62, 131, 19.5), fa: [62, 131], fb: [60, 131], ta: 70, tb: 70, a: [144, 135], b: [144, 135] };
      return { dur: 6.4, thumb: 2, base: s, kf: [{}, f, m1, p, p, m2, f] }; })());
  add('agacha-alcanca', 'Agacha e alcança', 'cardio', 'Corpo todo', 1, {},
    ['Agache levando as mãos em direção ao chão.', 'Suba esticando o corpo e os braços para o teto.', 'Movimento fluido, calcanhares no chão.'],
    'Inspire ao agachar, solte o ar ao alcançar.',
    { dur: 2.8, kf: [{ a: P(176, 35.8), b: P(176, 35.8) }, { h: [78, 113], t: 45, a: P(15, 34), b: P(15, 34) }] });
  add('boxe', 'Socos alternados', 'cardio', 'Ombros e fôlego', 1, {},
    ['Um pé à frente, joelhos levemente dobrados.', 'Soque à frente alternando os braços.', 'Volte a mão ao queixo depois de cada soco.'],
    'Solte o ar curto a cada soco.',
    { dur: 1.2, base: { h: [96, 86], t: 6, fa: [84, 135], fb: [116, 135] }, kf: [{ a: P(93, 35.8), b: P(135, 14) }, { a: P(135, 14), b: P(93, 35.8), t: 9 }] });

  /* ---------- Aquecimento ---------- */
  add('marcha', 'Marcha no lugar', 'aquecimento', 'Corpo todo', 1, {},
    ['Marche elevando os joelhos de forma confortável.', 'Balance os braços no ritmo dos passos.', 'Aumente a velocidade aos poucos.'],
    'Respire pelo nariz, ritmo tranquilo.',
    { dur: 1.7, thumb: 0, kf: [{ fa: [108, 113], ta: 15, a: P(-25, 30), b: P(70, 26) }, {}, { fb: [108, 113], tb: 15, b: P(-25, 30), a: P(70, 26) }, {}] });
  add('polichinelo-sem-salto', 'Polichinelo sem salto', 'aquecimento', 'Corpo todo', 1, {},
    ['Dê um passo para o lado subindo os braços.', 'Volte ao centro e troque o lado.', 'Mantenha o ritmo constante.'],
    'Respire de forma contínua e ritmada.',
    { dur: 2.8, front: true, kf: [{}, { h: [104, 84], fa: [128, 135], a: P(160, 35.8), b: P(-160, 35.8) }, {}, { h: [96, 84], fb: [72, 135], a: P(160, 35.8), b: P(-160, 35.8) }] });
  add('circulos-bracos', 'Círculos com os braços', 'aquecimento', 'Ombros', 1, {},
    ['Em pé, braços soltos ao lado do corpo.', 'Faça círculos grandes e lentos com os braços.', 'Inverta o sentido na metade do tempo.'],
    'Inspire ao subir os braços, solte ao descer.',
    { dur: 3, open: true, linear: true, base: { ea: -1, eb: -1 }, kf: [0, 90, 180, 270, 360].map(x => ({ a: P(x, 35.8), b: P(x, 35.8) })) });
  add('inclinacao-lateral', 'Inclinação lateral', 'aquecimento', 'Tronco', 1, {},
    ['Pés afastados, um braço esticado para cima.', 'Incline o tronco para o lado, sem girar.', 'Alterne os lados com calma.'],
    'Solte o ar ao inclinar, inspire ao voltar.',
    { dur: 4.4, front: true, base: { h: [100, 84], fa: [120, 135], fb: [80, 135] }, kf: [{}, { t: -24, n: -30, a: P(222, 35.8), b: P(-20, 34) }, {}, { t: 24, n: 30, b: P(-222, 35.8), a: P(20, 34) }] });
  add('calcanhar-gluteo', 'Calcanhar no glúteo', 'aquecimento', 'Posterior de coxa', 1, {},
    ['Em pé, leve um calcanhar de cada vez ao bumbum.', 'Joelhos apontando para o chão.', 'Tronco reto e passos leves.'],
    'Respire de forma ritmada.',
    { dur: 1.6, thumb: 0, base: { a: P(12, 25), b: P(12, 25) }, kf: [{ fa: [79, 97], ta: 120 }, {}, { fb: [77, 97], tb: 120 }, {}] });
  add('bom-dia', 'Dobradiça de quadril', 'aquecimento', 'Posterior de coxa', 1, {},
    ['Mãos atrás da cabeça, joelhos levemente dobrados.', 'Leve o quadril para trás inclinando o tronco reto.', 'Volte apertando os glúteos.'],
    'Inspire ao inclinar, solte o ar ao voltar.',
    { dur: 3.2, kf: [{ a: P(188, 14), b: P(188, 14) }, { h: [87, 85], t: 68, a: P(120, 14), b: P(120, 14) }] });
  add('balanco-perna', 'Balanço de perna', 'aquecimento', 'Quadril', 1, { sides: true },
    ['Apoie-se em uma perna, com a mão na parede se precisar.', 'Balance a outra perna para a frente e para trás.', 'Movimento solto, sem mexer o tronco.'],
    'Respire de forma natural.',
    { dur: 2, kf: [{ fa: P(48, 52), ta: -40, a: P(-20, 32), b: P(30, 32) }, { fa: P(-32, 52), ta: 30, a: P(30, 32), b: P(-20, 32) }] });
  const CAT = { dur: 4.6, base: QUAD, kf: [{ c: -4, n: 45, h: [84, 107] }, { c: 6, n: 135, h: [84, 109] }] };
  add('gato-vaca', 'Gato e vaca', 'aquecimento', 'Coluna', 1, {},
    ['Em quatro apoios, mãos abaixo dos ombros.', 'Arredonde as costas olhando para o umbigo.', 'Depois afunde a lombar e olhe para a frente.'],
    'Solte o ar ao arredondar, inspire ao abrir o peito.', CAT);

  /* ---------- Alongamento ---------- */
  const hold = { hold: true }, holdSides = { hold: true, sides: true };
  add('along-quadriceps', 'Alongamento de quadríceps', 'alongamento', 'Coxas', 1, holdSides,
    ['Em pé, segure o peito do pé atrás do corpo.', 'Joelhos próximos e quadril para a frente.', 'Apoie-se na parede se precisar.'],
    'Respire fundo e solte devagar.',
    { dur: 4, kf: [{ fa: [86, 81], ta: 200, a: [86, 80], b: P(80, 34) }, { fa: [85, 79], ta: 200, a: [85, 78], b: P(84, 34) }] });
  add('along-posterior', 'Alongamento posterior', 'alongamento', 'Posterior de coxa', 1, hold,
    ['Em pé, dobre o tronco à frente com os joelhos macios.', 'Solte a cabeça e os braços.', 'Vá até onde for confortável, sem forçar.'],
    'Solte o ar para descer um pouco mais.',
    { dur: 4.4, base: { h: [92, 84], c: 3 }, kf: [{ t: 138, a: P(5, 30), b: P(0, 30) }, { t: 150, a: P(5, 26), b: P(0, 26) }] });
  add('postura-crianca', 'Postura da criança', 'alongamento', 'Costas', 1, hold,
    ['Ajoelhe e sente sobre os calcanhares.', 'Leve o peito em direção ao chão e estique os braços.', 'Relaxe a testa e os ombros.'],
    'Inspire pelo nariz e solte bem devagar.',
    { dur: 4.4, base: { h: [74, 118], c: 3, fa: [70, 134], fb: [70, 134], ta: 180, tb: 180, a: [144, 135], b: [144, 135] }, kf: [{ t: 98 }, { t: 103 }] });
  add('cobra', 'Cobra', 'alongamento', 'Abdômen', 1, hold,
    ['De bruços, mãos ao lado do peito.', 'Suba o tronco esticando os braços aos poucos.', 'Quadril no chão e ombros longe das orelhas.'],
    'Inspire ao subir e respire fundo na posição.',
    { dur: 4.6, base: { ...PRONE, a: [120, 135], b: [120, 135], c: -3 }, kf: [{ t: 60, n: 45 }, { t: 46, n: 25 }] });
  add('along-flexor', 'Alongamento do flexor do quadril', 'alongamento', 'Quadril', 1, holdSides,
    ['Um joelho no chão e o outro pé à frente.', 'Leve o quadril para a frente com o tronco reto.', 'Contraia o glúteo da perna de trás.'],
    'Solte o ar ao avançar o quadril.',
    { dur: 4.4, base: { fa: [60, 134], ta: 180, fb: [128, 135], a: P(35, 26), b: P(35, 26) }, kf: [{ h: [96, 106] }, { h: [103, 109], t: -4 }] });
  add('joelho-peito', 'Joelho ao peito', 'alongamento', 'Glúteos e lombar', 1, holdSides,
    ['De costas, abrace um joelho junto ao peito.', 'A outra perna fica esticada no chão.', 'Mantenha a cabeça apoiada.'],
    'Solte o ar ao puxar o joelho.',
    { dur: 4.4, base: { ...SUP, fb: [157, 135], kb: .3, tb: -80, ta: -30 }, kf: [{ fa: [118, 109], a: [93, 107], b: [93, 107] }, { fa: [113, 110], a: [88, 109], b: [88, 109] }] });
  add('along-triceps', 'Alongamento de tríceps', 'alongamento', 'Tríceps e ombros', 1, holdSides,
    ['Leve uma mão às costas, com o cotovelo para cima.', 'Com a outra mão, puxe o cotovelo de leve.', 'Tronco reto, sem empurrar a cabeça.'],
    'Respire fundo e relaxe os ombros.',
    { dur: 4, front: true, base: { ea: -1, eb: 1 }, kf: [{ a: [108, 46], b: [110, 29] }, { a: [106, 46], b: [107, 28], t: -3 }] });
  add('borboleta', 'Borboleta', 'alongamento', 'Parte interna da coxa', 1, hold,
    ['Sente com as solas dos pés unidas.', 'Segure os tornozelos e alongue a coluna.', 'Deixe os joelhos descerem naturalmente.'],
    'Inspire crescendo a coluna, solte relaxando.',
    { dur: 4, front: true, base: { h: [100, 124], fa: [103, 133], fb: [97, 133], ta: 90, tb: 90 }, kf: [{ a: [105, 121], b: [95, 121] }, { h: [100, 123], a: [105, 121], b: [95, 121], fa: [103, 134], fb: [97, 134] }] });
  add('respiracao', 'Respiração profunda', 'alongamento', 'Relaxamento', 1, {},
    ['Em pé, ombros soltos.', 'Suba os braços pelos lados enquanto enche os pulmões.', 'Desça devagar soltando todo o ar.'],
    'Inspire em 4 segundos, solte em 4 segundos.',
    { dur: 8, front: true, kf: [{}, { a: P(172, 35.8), b: P(-172, 35.8) }] });
  return list;
})();
const EX = Object.fromEntries(EXERCISES.map(e => [e.id, e]));
