// Orações de cada dia da Quaresma de São Miguel, na ordem em que são
// rezadas. Texto enviado pela equipe do AngeleDei, só com correções de
// digitação e pontuação (ex.: "Pinceps" → "Princeps", "perdoainos" →
// "perdoai-nos", "dimítte nos" → "dimítte nobis").
//
// Cada oração tem blocos: rubrica (instrução, sempre em português) e texto
// em português e, quando houver, em latim. Linhas "V." / "R." ficam em
// destaque (TextoOracao).

export type BlocoOracao = { rubrica: string } | { pt: string; la?: string };

export type OracaoQuaresma = {
  id: string;
  titulo: string;
  /** Linha abaixo do título (autoria, indulgência). */
  nota?: string;
  blocos: BlocoOracao[];
};

const PAI_NOSSO_PT =
  "Pai nosso que estais nos céus, santificado seja o vosso nome; venha a nós o vosso reino; seja feita a vossa vontade, assim na terra como no céu. O pão nosso de cada dia nos dai hoje; perdoai-nos as nossas ofensas, assim como nós perdoamos a quem nos tem ofendido; e não nos deixeis cair em tentação, mas livrai-nos do mal. Amém.";

const PAI_NOSSO_LA =
  "Pater noster, qui es in cælis, sanctificétur nomen tuum; advéniat regnum tuum; fiat volúntas tua, sicut in cælo et in terra. Panem nostrum cotidiánum da nobis hódie, et dimítte nobis débita nostra, sicut et nos dimíttimus debitóribus nostris. Et ne nos indúcas in tentatiónem, sed líbera nos a malo. Amen.";

const LADAINHA_PT = `Senhor, tende piedade de nós.
Cristo, tende piedade de nós.
Senhor, tende piedade de nós.
Cristo, ouvi-nos.
Cristo, atendei-nos.

Pai Celeste, que sois Deus, tende piedade de nós.
Filho, Redentor do mundo, que sois Deus, tende piedade de nós.
Espírito Santo, que sois Deus, tende piedade de nós.
Trindade Santa, que sois um único Deus, tende piedade de nós.

Santa Maria, Rainha dos Anjos, rogai por nós.
São Miguel, rogai por nós.
São Miguel, cheio da graça de Deus, rogai por nós.
São Miguel, perfeito adorador do Verbo Divino, rogai por nós.
São Miguel, coroado de honra e de glória, rogai por nós.
São Miguel, poderosíssimo príncipe dos exércitos do Senhor, rogai por nós.
São Miguel, porta-estandarte da Santíssima Trindade, rogai por nós.
São Miguel, guardião do Paraíso, rogai por nós.
São Miguel, guia e consolador do povo israelita, rogai por nós.
São Miguel, esplendor e fortaleza da Igreja militante, rogai por nós.
São Miguel, honra e alegria da Igreja triunfante, rogai por nós.
São Miguel, luz dos anjos, rogai por nós.
São Miguel, baluarte dos cristãos, rogai por nós.
São Miguel, força daqueles que combatem pelo estandarte da cruz, rogai por nós.
São Miguel, luz e confiança das almas no último momento da vida, rogai por nós.
São Miguel, socorro muito certo, rogai por nós.
São Miguel, nosso auxílio em todas as adversidades, rogai por nós.
São Miguel, arauto da sentença eterna, rogai por nós.
São Miguel, consolador das almas que estão no Purgatório, rogai por nós.
São Miguel, a quem o Senhor incumbiu de receber as almas depois da morte, rogai por nós.
São Miguel, nosso príncipe, rogai por nós.
São Miguel, nosso advogado, rogai por nós.

Cordeiro de Deus, que tirais o pecado do mundo, perdoai-nos, Senhor.
Cordeiro de Deus, que tirais o pecado do mundo, atendei-nos, Senhor.
Cordeiro de Deus, que tirais o pecado do mundo, tende piedade de nós.

V. Rogai por nós, ó glorioso São Miguel, príncipe da Igreja de Cristo.
R. Para que sejamos dignos de suas promessas.

Oremos. Senhor Jesus, santificai-nos por uma bênção sempre nova e concedei-nos, pela intercessão de São Miguel, esta sabedoria que nos ensina a ajuntar riquezas do céu e a trocar os bens do tempo pelos da eternidade. Vós que viveis e reinais por todos os séculos dos séculos.
R. Amém.`;

const LADAINHA_LA = `Kyrie, eleison.
Christe, eleison.
Kyrie, eleison.
Christe, audi nos.
Christe, exaudi nos.

Pater de caelis, Deus, miserere nobis.
Fili, Redemptor mundi, Deus, miserere nobis.
Spiritus Sancte, Deus, miserere nobis.
Sancta Trinitas, unus Deus, miserere nobis.

Sancta Maria, Regina Angelorum, ora pro nobis.
Sancte Michael Archangele, ora pro nobis.
Sancte Michael, sapientiae divinae fons abundans, ora pro nobis.
Sancte Michael, divini Verbi adorator perfectissime, ora pro nobis.
Sancte Michael, quem gloria et honore Deus coronavit, ora pro nobis.
Sancte Michael, caelestis exercitus princeps potentissime, ora pro nobis.
Sancte Michael, Trinitatis sanctissimae signifer, ora pro nobis.
Sancte Michael, paradisi custos, ora pro nobis.
Sancte Michael, dux et consolator populi Dei, ora pro nobis.
Sancte Michael, splendor et fortitudo militantis Ecclesiae, ora pro nobis.
Sancte Michael, honor et gaudium triumphantis Ecclesiae, ora pro nobis.
Sancte Michael, lumen Angelorum, ora pro nobis.
Sancte Michael, praesidium orthodoxi populi, ora pro nobis.
Sancte Michael, sub signo Crucis militantium fortitudo, ora pro nobis.
Sancte Michael, lux et spes animarum in agone mortis, ora pro nobis.
Sancte Michael, auxilium tutissimum, ora pro nobis.
Sancte Michael, in adversitatibus nostris adiutorium, ora pro nobis.
Sancte Michael, aeternarum sententiarum proclamator, ora pro nobis.
Sancte Michael, consolator animarum in purgatorio languentium, ora pro nobis.
Sancte Michael, animas electorum post mortem suscipiens, ora pro nobis.
Sancte Michael, princeps noster, ora pro nobis.
Sancte Michael, defensor noster, ora pro nobis.

Agnus Dei, qui tollis peccata mundi, parce nobis, Domine.
Agnus Dei, qui tollis peccata mundi, exaudi nos, Domine.
Agnus Dei, qui tollis peccata mundi, miserere nobis.

V. Ora pro nobis, Sancte Michael Archangele.
R. Ut digni efficiamur promissionibus Christi.

Oremus. Domine Iesu Christe, benedictione perpetua sanctifica nos, et concede, per intercessionem sancti Michaelis, illam sapientiam quae doceat nos thesaurizare thesaurum in caelis, et pro temporalibus aeterna bona eligere. Qui vivis et regnas in saecula saeculorum.
R. Amen.`;

export const ORACOES_QUARESMA: OracaoQuaresma[] = [
  {
    id: "sinal-da-cruz",
    titulo: "Sinal da Cruz",
    blocos: [
      {
        pt: "Pelo sinal da Santa Cruz, livrai-nos, Deus, Nosso Senhor, dos nossos inimigos.\nEm nome do Pai, e do Filho, e do Espírito Santo. Amém.",
        la: "Per signum Crucis de inimícis nostris líbera nos, Deus noster.\nIn nómine Patris, et Fílii, et Spíritus Sancti. Amen.",
      },
    ],
  },
  {
    id: "pequeno-exorcismo",
    titulo: "Oração a São Miguel Arcanjo",
    nota: "Pequeno exorcismo, composto pelo Papa Leão XIII",
    blocos: [
      {
        pt: "São Miguel Arcanjo, defendei-nos no combate. Cobri-nos com o vosso escudo contra os embustes e ciladas do demônio. Subjugue-o Deus, instantemente o pedimos; e vós, príncipe da milícia celeste, pelo divino poder, precipitai no inferno Satanás e os outros espíritos malignos que andam pelo mundo para perder as almas. Amém.",
        la: "Sancte Míchaël Archángele, defénde nos in prǽlio, contra nequítiam et insídias diáboli esto præsídium. Ímperet illi Deus, súpplices deprecámur: tuque, Princeps milítiæ cæléstis, sátanam aliósque spíritus malígnos, qui ad perditiónem animárum pervagántur in mundo, divína virtúte in inférnum detrúde. Amen.",
      },
    ],
  },
  {
    id: "ladainha",
    titulo: "Ladainha de São Miguel Arcanjo",
    blocos: [{ pt: LADAINHA_PT, la: LADAINHA_LA }],
  },
  {
    id: "pai-nossos-arcanjos",
    titulo: "Três Pai-Nossos aos Arcanjos",
    blocos: [
      {
        rubrica:
          "Rezar três Pai-Nossos: um em honra de São Gabriel Arcanjo, um em honra de São Miguel Arcanjo e um em honra de São Rafael Arcanjo.",
      },
      { pt: PAI_NOSSO_PT, la: PAI_NOSSO_LA },
      { rubrica: "Depois dos três Pai-Nossos:" },
      {
        pt: `Gloriosíssimo São Miguel, chefe e príncipe dos exércitos celestes, fiel guardião das almas, vencedor dos espíritos rebeldes, amado da casa de Deus, nosso admirável guia depois de Cristo; vós, cuja excelência e virtudes são eminentíssimas, dignai-vos livrar-nos de todos os males, nós todos que recorremos a vós com confiança, e fazei, pela vossa incomparável proteção, que adiantemos cada dia mais na fidelidade em servir a Deus.

V. Rogai por nós, ó bem-aventurado São Miguel, príncipe da Igreja de Cristo.
R. Para que sejamos dignos de suas promessas.

Oremos. Deus todo-poderoso e eterno, que, por um prodígio de bondade e misericórdia para a salvação dos homens, escolhestes para príncipe da vossa Igreja o gloriosíssimo Arcanjo São Miguel, tornai-nos dignos, nós vo-lo pedimos, de sermos preservados de todos os nossos inimigos, a fim de que, na hora da nossa morte, nenhum deles nos possa inquietar, mas que nos seja dado sermos introduzidos por ele na presença da vossa poderosa e augusta Majestade. Pelos merecimentos de Jesus Cristo, Nosso Senhor.
R. Amém.`,
      },
    ],
  },
  {
    id: "consagracao",
    titulo: "Consagração a São Miguel Arcanjo",
    blocos: [
      {
        pt: "Ó Príncipe nobilíssimo dos Anjos, valoroso guerreiro do Altíssimo, zeloso defensor da glória do Senhor, terror dos espíritos rebeldes, amor e delícia de todos os Anjos justos, meu diletíssimo Arcanjo São Miguel, desejando eu fazer parte do número dos vossos devotos e servos, a vós hoje me consagro, me dou e me ofereço, e ponho a mim próprio, a minha família e tudo o que me pertence debaixo da vossa poderosíssima proteção. É pequena a oferta do meu serviço, sendo como sou um miserável pecador, mas vós engrandecereis o afeto do meu coração. Recordai-vos que de hoje em diante estou debaixo do vosso sustento e deveis assistir-me em toda a minha vida, e obter-me o perdão dos meus muitos e graves pecados, a graça de amar a Deus de todo o coração, ao meu querido Salvador Jesus Cristo e à minha Mãe Maria Santíssima. Obtende-me aqueles auxílios que me são necessários para obter a coroa da eterna glória. Defendei-me dos inimigos da alma, especialmente na hora da morte. Vinde, ó príncipe gloriosíssimo, assistir-me na última luta, e com a vossa arma poderosa lançai para longe, precipitando nos abismos do inferno, aquele anjo quebrador de promessas e soberbo que um dia prostrastes no combate no Céu.\n\nSão Miguel Arcanjo, defendei-nos no combate, para que não pereçamos no supremo juízo.",
      },
    ],
  },
  {
    id: "encerramento",
    titulo: "Encerramento",
    blocos: [
      { rubrica: "Na presença de um ministro ordenado:" },
      {
        pt: "V. O Senhor esteja convosco.\nR. Ele está no meio de nós.\nV. Abençoe-vos Deus todo-poderoso, Pai, e Filho, ✠ e Espírito Santo.\nR. Amém.",
        la: "V. Dóminus vobíscum.\nR. Et cum spíritu tuo.\nV. Benedícat vos omnípotens Deus, Pater, et Fílius, ✠ et Spíritus Sanctus.\nR. Amen.",
      },
      { rubrica: "Quando rezado por leigos:" },
      {
        pt: "Levanta-se Deus, pela intercessão da bem-aventurada Virgem Maria, de São Miguel Arcanjo e de todas as milícias celestes; sejam dispersos todos os seus inimigos e fujam de sua face todos os que o odeiam. Em nome do Pai, e do Filho, e do Espírito Santo. Amém.",
      },
    ],
  },
  {
    id: "augusta-rainha",
    titulo: "Augusta Rainha",
    nota: "Indulgenciada pelo Papa São Pio X",
    blocos: [
      {
        pt: "Augusta Rainha do Céu e altíssima Soberana dos Anjos, vós que desde os primórdios recebestes de Deus o poder e a missão de esmagar a cabeça de Satanás, humildemente vos rogamos: enviai vossas santas legiões de Anjos, a fim de que, às vossas ordens e pelo vosso poder, persigam os espíritos infernais, em toda parte os combatam, confundam-nos em sua arrogância e os arrojem para o abismo.\n\nQuem é como Deus?\n\nSantos Anjos e Arcanjos, defendei-nos e guardai-nos. Ó Maria, Rainha dos Anjos, mandai a São Miguel defender-nos em todas as ocasiões de perigo da alma e do corpo.",
      },
    ],
  },
];

/** Há texto em latim em alguma parte da oração? */
export const temLatim = (o: OracaoQuaresma) =>
  o.blocos.some((b) => "la" in b && !!b.la);
