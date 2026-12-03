-- AngeleDei — Perguntas sobre os anjos
-- Já executado no SQL Editor; este arquivo versiona o mesmo SQL.

create table if not exists public.perguntas (
  id            bigint generated always as identity primary key,
  slug          text not null unique,
  pergunta      text not null,
  resposta_md   text not null,
  categoria     text not null check (categoria in ('anjo-da-guarda', 'natureza', 'anjos-e-nos')),
  ordem         smallint not null default 0,
  status        text not null default 'rascunho' check (status in ('rascunho', 'publicado')),
  criado_em     timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);
create trigger perguntas_atualizado_em before update on public.perguntas
  for each row execute function public.set_atualizado_em();

alter table public.perguntas enable row level security;
create policy perguntas_select on public.perguntas
  for select using (status = 'publicado' or public.is_editor());
create policy perguntas_editor on public.perguntas
  for all to authenticated using (public.is_editor()) with check (public.is_editor());

insert into public.perguntas (slug, pergunta, resposta_md, categoria, ordem, status) values
('qual-o-nome-do-meu-anjo-da-guarda', $p$Qual é o nome do meu anjo da guarda?$p$, $r$**Não sabemos — e a Igreja pede que não se tente descobrir.** A Sagrada Escritura revela o nome de apenas três anjos: Miguel, Gabriel e Rafael. O *Diretório sobre a Piedade Popular e a Liturgia* (Santa Sé, 2001, n. 217) desaconselha dar nomes aos anjos, com exceção desses três.

Também é preciso cuidado com práticas que prometem "revelar o nome do seu anjo" por meio de números, datas ou mensagens: elas pertencem à adivinhação, que o Catecismo pede para rejeitar (CIC 2116).

Para rezar a ele, basta chamá-lo como a Igreja ensina: **"Santo Anjo da Guarda"** ou **"meu Santo Anjo"**. Ele sabe que é com ele que você está falando.

Veja também: [O anjo da guarda](/catequese/o-anjo-da-guarda) · [Santo Anjo do Senhor](/oracoes/santo-anjo-do-senhor)$r$, 'anjo-da-guarda', 1, 'publicado'),

('todo-mundo-tem-anjo-da-guarda', $p$Todo mundo tem anjo da guarda?$p$, $r$**Sim.** O Catecismo ensina que, desde a infância até a morte, a vida humana é cercada pela proteção e pela intercessão dos anjos, e cita São Basílio: ao lado de cada fiel há um anjo como protetor e pastor (CIC 336).

Santo Tomás de Aquino vai além: **todo ser humano**, mesmo quem não tem fé ou vive em pecado, tem o seu anjo da guarda, porque todos estão a caminho e precisam de ajuda para chegar a Deus (*Suma Teológica* I, q. 113, a. 4).

Jesus mesmo falou dos anjos dos pequeninos, que *veem continuamente a face do Pai* (Mt 18,10).

Veja também: [O anjo da guarda](/catequese/o-anjo-da-guarda)$r$, 'anjo-da-guarda', 2, 'publicado'),

('desde-quando-temos-anjo-da-guarda', $p$Desde quando temos anjo da guarda?$p$, $r$**Desde o nascimento.** Santo Tomás ensina que a guarda do anjo pertence à própria condição humana, e por isso começa quando a pessoa nasce, e não apenas a partir do Batismo (*Suma Teológica* I, q. 113, a. 5).

Ele cita São Jerônimo: *grande é a dignidade das almas, pois cada uma tem, desde o nascimento, um anjo designado para a sua guarda.*

E essa guarda dura a vida inteira — até a hora da morte (CIC 336), quando a Igreja reza: *"Que os anjos te conduzam ao Paraíso."*$r$, 'anjo-da-guarda', 3, 'publicado'),

('o-anjo-da-guarda-me-abandona-quando-peco', $p$O anjo da guarda me abandona quando eu peco?$p$, $r$**Nunca totalmente.** Santo Tomás explica que o anjo da guarda não abandona a pessoa confiada a ele. Às vezes, por respeito à nossa liberdade e para o nosso bem, ele permite que passemos por provações ou que soframos as consequências das nossas escolhas — mas continua ao nosso lado (*Suma Teológica* I, q. 113, a. 6).

Por isso, depois de um pecado, o melhor caminho é pedir ajuda a ele para voltar a Deus, especialmente pela Confissão. Jesus disse que há alegria entre os anjos de Deus por um só pecador que se converte (Lc 15,10).$r$, 'anjo-da-guarda', 4, 'publicado'),

('como-falar-com-meu-anjo-da-guarda', $p$Como falar com o meu anjo da guarda?$p$, $r$**Com simplicidade, como se fala com um amigo.** Não é preciso fórmula especial. Algumas práticas que a tradição da Igreja recomenda:

- **De manhã**, saudá-lo e entregar-lhe o dia.
- **Durante o dia**, pedir ajuda antes de uma decisão, uma viagem ou uma conversa difícil.
- **À noite**, agradecer e pedir que vele pelo seu sono.
- **Rezar a oração tradicional**, o *Santo Anjo do Senhor*.

São Bernardo resumia a atitude certa em três palavras: **reverência** pela sua presença, **devoção** pelo seu amor e **confiança** pela sua guarda.

Ele não força a nossa vontade: ilumina, aconselha e propõe o bem (*Suma Teológica* I, q. 111). Por isso, também é importante fazer silêncio para escutar as boas inspirações.

Veja também: [Oração da manhã ao Anjo da Guarda](/oracoes/oracao-da-manha-ao-anjo-da-guarda) · [Viver com os anjos](/catequese/viver-com-os-anjos)$r$, 'anjo-da-guarda', 5, 'publicado'),

('quando-morremos-viramos-anjos', $p$Quando morremos, viramos anjos?$p$, $r$**Não.** Anjos e seres humanos são criaturas **diferentes** por natureza. Os anjos são puros espíritos, sem corpo (CIC 330). O ser humano é uma unidade de corpo e alma (CIC 362–365), e no fim dos tempos ressuscitará com o seu próprio corpo.

Quando Jesus diz que, na ressurreição, seremos *como os anjos no céu* (Mt 22,30), Ele explica que não haverá casamento — não que nos tornaremos anjos.

Quem morre na graça de Deus não vira anjo: torna-se **santo**, e vive com os anjos na glória de Deus. Santo Tomás ensina até que, pela graça, os homens podem ser elevados ao nível das ordens dos anjos (*Suma Teológica* I, q. 108, a. 8) — mas sem deixar de ser humanos.$r$, 'natureza', 6, 'publicado'),

('os-anjos-tem-asas', $p$Os anjos têm asas?$p$, $r$**Não no sentido físico.** Os anjos são puros espíritos, sem corpo (CIC 330; *Suma Teológica* I, q. 50, a. 1). As asas são uma **linguagem simbólica**, usada já na Escritura — como nas visões dos serafins de seis asas (Is 6,2) — e depois na arte cristã.

O símbolo é belo: as asas indicam a **prontidão** com que os anjos cumprem a vontade de Deus e a sua proximidade com o céu.

Quando um anjo aparece de forma visível, como Rafael a Tobias, ele **assume** uma aparência sensível por nossa causa, sem precisar dela (*Suma Teológica* I, q. 51, a. 2; Tb 12,19).

Veja também: [O que são os anjos](/catequese/o-que-sao-os-anjos)$r$, 'natureza', 7, 'publicado'),

('quantos-anjos-existem', $p$Quantos anjos existem?$p$, $r$**Um número imenso.** O profeta Daniel viu que *milhares de milhares O serviam, e miríades de miríades estavam diante d'Ele* (Dn 7,10), e o Apocalipse fala de *miríades de miríades e milhares de milhares* ao redor do trono (Ap 5,11).

Santo Tomás conclui que os anjos existem em número que ultrapassa incomparavelmente o número das coisas materiais (*Suma Teológica* I, q. 50, a. 3). E ensina algo surpreendente: **cada anjo é único**, diferente de todos os outros como uma espécie difere de outra (I, q. 50, a. 4).

Veja também: [Os nove coros](/coros)$r$, 'natureza', 8, 'publicado'),

('os-anjos-sao-homens-ou-mulheres', $p$Os anjos são homens ou mulheres?$p$, $r$**Nem um nem outro.** Ser homem ou mulher é próprio de criaturas que têm corpo. Os anjos são puros espíritos (CIC 330), por isso não têm sexo.

Na Bíblia, quando aparecem visivelmente, costumam assumir a forma de jovens ou de homens, e os nomes revelados — Miguel, Gabriel, Rafael — são gramaticalmente masculinos. Mas isso é o modo como se mostram a nós, não a sua natureza. Jesus diz que, no céu, *não se casam*, como os anjos (Mt 22,30).$r$, 'natureza', 9, 'publicado'),

('os-anjos-leem-pensamentos', $p$Os anjos conseguem ler os meus pensamentos?$p$, $r$**Não diretamente.** Só Deus conhece o íntimo do coração. Santo Tomás ensina que os anjos não conhecem os pensamentos secretos nem as decisões da nossa vontade em si mesmos; podem percebê-los apenas pelos sinais exteriores — palavras, gestos, reações —, e com uma perspicácia muito maior que a nossa (*Suma Teológica* I, q. 57, a. 4).

O mesmo vale para os demônios: eles não leem a nossa mente. Por isso, a oração interior é um lugar de intimidade com Deus que nenhuma criatura pode invadir. Se quisermos que o nosso anjo saiba algo, basta dizer a ele.$r$, 'natureza', 10, 'publicado'),

('os-anjos-conhecem-o-futuro', $p$Os anjos conhecem o futuro?$p$, $r$**Não com certeza.** Santo Tomás explica que só Deus conhece o futuro que depende da liberdade e de causas ainda não determinadas. Os anjos podem prever com grande acerto aquilo que decorre necessariamente das causas — como nós prevemos um eclipse —, mas não o futuro livre (*Suma Teológica* I, q. 57, a. 3).

Por isso é preciso desconfiar de qualquer prática que prometa "previsões dos anjos": o Catecismo pede que se rejeitem todas as formas de adivinhação (CIC 2116).$r$, 'natureza', 11, 'publicado'),

('os-animais-tem-anjo-da-guarda', $p$Os animais têm anjo da guarda?$p$, $r$**Não como as pessoas.** Na doutrina de Santo Tomás, o anjo da guarda individual é dado ao ser humano porque ele caminha livremente para a salvação e pode se desviar dela (*Suma Teológica* I, q. 113, a. 1-2).

Isso não quer dizer que os anjos não se importem com o resto da criação. Santo Tomás ensina que Deus governa todo o mundo material também por meio dos anjos (I, q. 110, a. 1). Os animais, portanto, estão sob o cuidado da Providência — mas não têm, cada um, um anjo da guarda próprio.$r$, 'natureza', 12, 'publicado'),

('o-demonio-pode-me-obrigar-a-pecar', $p$O demônio pode me obrigar a pecar?$p$, $r$**Não.** O demônio pode tentar, sugerir e agir sobre a imaginação, mas **não pode forçar a nossa vontade** — só Deus age no íntimo da vontade (*Suma Teológica* I, q. 111, a. 2). E nem todo pecado vem dele: muitos nascem da nossa própria fraqueza (I, q. 114, a. 3).

O seu poder é limitado: ele é criatura e não pode impedir a edificação do Reino de Deus (CIC 395). A Escritura nos garante: *Deus não permitirá que sejais tentados além das vossas forças* (1Cor 10,13) e *resisti ao diabo, e ele fugirá de vós* (Tg 4,7).

Veja também: [A queda dos anjos](/catequese/a-queda-dos-anjos) · [Oração a São Miguel Arcanjo](/oracoes/sao-miguel-arcanjo)$r$, 'anjos-e-nos', 13, 'publicado'),

('existe-anjo-da-guarda-das-nacoes', $p$Os países também têm anjo da guarda?$p$, $r$**A Tradição ensina que sim.** O livro de Daniel fala dos "príncipes" dos reinos e apresenta São Miguel como o príncipe que protege o povo de Deus (Dn 10,13.20-21). Santo Tomás atribui a guarda dos povos aos coros dos Principados ou dos Arcanjos (*Suma Teológica* I, q. 113, a. 3).

Em Fátima, em 1916, o anjo se apresentou aos três pastorinhos como **"Anjo de Portugal"**. No Brasil, a Igreja recorda o **Santo Anjo da Guarda do Brasil** em 7 de setembro.

Veja também: [Oração ao Santo Anjo do Brasil](/oracoes/santo-anjo-do-brasil) · [O Anjo da Paz](/historias/o-anjo-da-paz)$r$, 'anjos-e-nos', 14, 'publicado'),

('posso-rezar-aos-anjos', $p$É certo rezar aos anjos?$p$, $r$**Sim.** A Igreja celebra os anjos na liturgia — São Miguel, São Gabriel e São Rafael em 29 de setembro, e os Anjos da Guarda em 2 de outubro (CIC 335) — e se une a eles em toda Missa, ao cantar o *Santo, Santo, Santo*.

Rezar aos anjos não é adorá-los: a adoração é só para Deus. Pedimos a intercessão e a ajuda deles, assim como pedimos a dos santos. A Escritura mostra um anjo oferecendo a Deus as orações dos santos (Ap 8,3-4) e São Rafael apresentando a Deus as orações de Tobit (Tb 12,12).

A devoção sadia é sempre **centrada em Cristo**: os anjos nos levam a Ele.

Veja também: [Orações](/oracoes) · [Viver com os anjos](/catequese/viver-com-os-anjos)$r$, 'anjos-e-nos', 15, 'publicado')
on conflict (slug) do nothing;
