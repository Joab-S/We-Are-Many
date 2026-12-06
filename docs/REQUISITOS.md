# We Are Many: Documento de Requisitos e Plano de Desenvolvimento

> Versão 0.5 · 06/12/2026 · situação revista contra a branch `development` (PR #60): física dos planetas, motor em Worker, pôr em dia, save com migração, mente das pessoas (seção 4.16) e backlog novo (seção 8.1); a visão ganhou o objetivo do jogador e o retrato de onde o jogo está (seções 1.1 e 1.2) e um pilar novo, "Mundos que vivem sozinhos"
> Versão 0.4 · 20/10/2026 · revisão geral: cada requisito ganhou a sua situação (feito, parcial, a fazer), o documento ficou coerente com o que está na branch `development` e com todos os pedidos do Joab, entrou a regra de preservação (seção 0) com o [Registro de remoções](#13-registro-de-remoções), e o backlog das próximas fases foi refeito (seção 8.1)
> Versões anteriores: 0.1 (requisitos iniciais), 0.2 (escala, controles, arte, base secreta, multiplayer e nomes), 0.3 (GUIA, velocidade revista e sondas de extração). Ver [Registro de decisões](#12-registro-de-decisões).
> Jogo de navegador em three.js inspirado na temática de *Somos Legião, Somos Bob* (Dennis E. Taylor).

---

## Sumário

0. [Como manter este documento](#0-como-manter-este-documento)
1. [Visão do jogo](#1-visão-do-jogo)
2. [Pilares de design](#2-pilares-de-design)
3. [Dados reais do universo: o que existe e como usar](#3-dados-reais-do-universo-o-que-existe-e-como-usar)
4. [Requisitos funcionais](#4-requisitos-funcionais)
5. [Requisitos não funcionais](#5-requisitos-não-funcionais)
6. [Arquitetura proposta](#6-arquitetura-proposta)
7. [Priorização (MoSCoW)](#7-priorização-moscow)
8. [Plano de desenvolvimento por fases](#8-plano-de-desenvolvimento-por-fases)
9. [Riscos e mitigação](#9-riscos-e-mitigação)
10. [Questões em aberto](#10-questões-em-aberto)
11. [Glossário](#11-glossário)
12. [Registro de decisões](#12-registro-de-decisões)
13. [Registro de remoções](#13-registro-de-remoções)

---

## 0. Como manter este documento

Este documento e o [REQUISITOS-VIDA.md](REQUISITOS-VIDA.md) registram tudo o que o jogo tem e tudo o que foi pedido. Eles valem para quem mexe no código e para quem mexe nos documentos.

### 0.1 Regra de preservação

1. **Nada é removido sem necessidade ou pedido.** Um requisito, uma mecânica ou um elemento visual já implementado só sai do jogo ou do documento quando o Joab pedir, ou quando for realmente necessário (por exemplo, quando ele quebra outra coisa ou é substituído por algo que faz o mesmo papel melhor).
2. **Toda remoção é registrada** na seção [13. Registro de remoções](#13-registro-de-remoções), com a data, o que saiu, o motivo, quem pediu e o que ficou no lugar. Isso vale para os dois documentos de requisitos e para o código.
3. **Mudar não é apagar.** Quando um requisito muda (um valor, uma regra), o texto novo entra no lugar e o valor antigo fica citado entre parênteses ("antes: ...") ou no registro de decisões. Se a mudança tira um comportamento que o jogador via, ela também vai para o registro de remoções.
4. **Antes de entregar uma mudança no código**, confira que o que já estava implementado continua aparecendo e funcionando (ver RNF-14). Um elemento que some sem querer é um defeito, não uma decisão.
5. **Requisito implementado é marcado** na coluna Situação no mesmo PR que o implementa, e o que foi pedido e ainda não feito entra como "A fazer" com a fase prevista.

### 0.2 Legenda da coluna Situação

| Situação | Significado |
|---|---|
| **Feito** | Implementado e funcionando na branch `development`. |
| **Parcial** | Uma parte está implementada; o texto diz o que falta. |
| **A fazer (Fase N)** | Ainda não implementado; previsto para a fase indicada na seção 8. |
| **Decidido** | Regra de design ou decisão, sem código próprio. |
| **A avaliar** | Ideia registrada, sem decisão de fazer. |

---

## 1. Visão do jogo

**We Are Many** é um jogo de exploração espacial e gestão para navegador. O jogador é uma sonda autorreplicante, uma consciência digital dentro de uma nave, que parte do Sistema Solar para explorar uma galáxia mapeada a partir de catálogos astronômicos reais.

O ciclo central é:

1. **Explorar**: navegar em 3D pela vizinhança estelar, vendo estrelas reais crescerem de pontos de luz até sistemas completos.
2. **Coletar**: mandar sondas a planetas rochosos, anéis, cometas e destroços (e, mais adiante, cinturões de asteroides e luas) para obter recursos.
3. **Replicar**: fabricar novas naves (cópias do jogador, cada uma com pequenas variações de personalidade) e equipamentos.
4. **Transformar e cultivar**: descer voando até o chão de um planeta, onde o 3D se funde com o mapa 2D estilo WorldBox; terraformar, levar espécies de um mundo a outro (com custo) e acompanhar os povos que nascem ali, que pensam por conta própria e fazem a sua história, da Idade da Pedra a reinos que comerciam, se aliam e guerreiam. (Antes: "observar planetas, abrir a superfície numa visão 2D estilo WorldBox, terraformar e gerenciar espécies existentes".)
5. **Expandir**: estender a rede de comunicação e influência, encontrar ameaças e, no modo cooperativo, outros jogadores.

Os passos se alimentam: o que se coleta no espaço paga as cópias e as ferramentas da superfície (RF-SON-12), as cópias levam a linhagem a mais sistemas, e os mundos transformados continuam vivendo enquanto o jogador está longe, chamando-o de volta quando algo importante acontece.

### 1.1 Objetivo do jogador

O jogo é uma caixa de areia, sem vitória obrigatória. O objetivo que o jogador persegue é **espalhar a linhagem e a vida pela galáxia**: multiplicar-se em cópias, alcançar e ocupar sistemas reais, e transformar mundos mortos em mundos vivos, onde povos nascem e fazem a própria história. O jogador não controla cada pessoa: ele é o jardineiro e o guardião discreto, que prepara o terreno, leva espécies, protege e intervém com consequências.

O progresso se mede por quantos sistemas a linhagem alcançou, quantos planetas ganharam vida e o que os povos fizeram com ela, registrado no diário de bordo, na crônica e nas lendas de cada planeta. A tensão vem das ameaças (sondas rivais e o Enxame, Fase 6), que disputam os mesmos sistemas e podem destruir naves; a campanha solo terá marcos e um fim de ato (Fase 6).

### 1.2 Onde o jogo está hoje (06/12/2026)

As duas metades existem e se ligam por uma descida contínua do espaço ao chão. O **espaço** tem voo livre entre estrelas reais, sistemas para toda estrela, o GUIA (radar, sugestões, piloto automático, varredura, diário) e sondas de extração. A **vida nos planetas** é a parte mais avançada: ecossistema, civilizações com economia, estradas, portos, diplomacia e guerra, pessoas que decidem pelo IAUS com a conta da decisão na ficha, e a opção da mente generativa. Os planetas têm física própria, continuam vivendo fora da tela e tudo vai no save.

O que dá nome ao jogo ainda não começou: **replicar** (fábrica, cópias, pesquisa, rede de relés e base secreta, Fase 3), e os recursos das sondas ainda não pagam nada. Por isso o backlog (seção 8.1) põe a ligação entre as metades e a replicação à frente do resto. A essência continua a mesma; o que mudou foi o peso da vida nos planetas, que deixou de ser uma ferramenta de terraformação e virou metade do jogo.

**Plataforma:** PC (navegador desktop), controle por teclado e mouse.
**Modo principal:** solo, com multiplayer cooperativo opcional.
**Monetização:** nenhuma por enquanto; recursos pagos podem ser avaliados no futuro.

### Nota sobre propriedade intelectual

O livro serve de **inspiração temática**. Termos comuns e genéricos podem ser usados livremente (motor, propulsor, sonda, replicação, espécie primitiva, terraformação, drone). Nomes e termos **específicos** da obra não podem ser usados: Bob, Bobiverse, Deltanos (Deltans), Outros (Others), SCUT, SURGE, nomes de personagens etc. Exemplos de nomes próprios do jogo neste documento: "rede de comunicação quântica" e "Enxame" (facção hostil).

---

## 2. Pilares de design

| Pilar | O que significa na prática |
|---|---|
| **Universo real** | Estrelas e exoplanetas conhecidos estão onde a astronomia diz que estão. O que a ciência ainda não catalogou é preenchido proceduralmente, de forma determinística e coerente. |
| **Escala contínua** | Sem telas de carregamento entre galáxia, sistema e órbita. A transição é um zoom contínuo. O 3D e o 2D mostram o mesmo mapa; a troca entre eles é por altitude, com fusão. (Antes: "a única troca de modo é a entrada na superfície 2D".) |
| **Nunca longe de algo interessante** | O jogador voa rápido e livre. A escala de tempo e velocidade é ajustada para que o próximo ponto de interesse esteja sempre a poucos minutos, nunca horas. |
| **Simples e belo** | Arte 3D limpa e leve, sem exageros. Arte 2D em pixel art no estilo WorldBox. |
| **Leve no navegador** | Só o que está perto é carregado. Tudo é transmitido em chunks e descartado quando sai do alcance. |
| **Você é muitos** | O jogador não controla uma nave, controla uma linhagem. Cópias agem de forma semi-autônoma e o jogo escala de micro (uma nave) para macro (frota). |
| **Mundos que vivem sozinhos** | Um planeta com vida segue o seu curso sem o jogador: as pessoas decidem por conta própria, e o tempo passa nos planetas que não estão sendo olhados. O jogador influencia, não comanda, e é chamado de volta quando algo importante acontece. (Novo em 06/12/2026, registrando o que o jogo já faz.) |
| **Solo primeiro, coop depois** | O jogo é pensado para ser jogado sozinho. Mesmo assim, o estado do mundo é validado por um núcleo de simulação separado da renderização, para que um servidor possa assumir esse papel no modo cooperativo. |

---

## 3. Dados reais do universo: o que existe e como usar

**Resposta curta: sim, existem fontes públicas e gratuitas** que permitem posicionar estrelas e exoplanetas reais. Nenhuma delas deve ser chamada diretamente pelo navegador do jogador durante o jogo (limites de requisição, latência, CORS e volume de dados). O caminho certo é um **pipeline offline** que baixa, filtra e converte os dados em chunks binários servidos por CDN.

### 3.1 Fontes recomendadas

| Fonte | Conteúdo | Volume | Acesso | Licença / crédito | Uso no jogo |
|---|---|---|---|---|---|
| **HYG Database (v4)** | Fusão de Hipparcos, Yale Bright Star e Gliese. Posição cartesiana (x, y, z em parsecs), magnitude, índice de cor, tipo espectral, nomes próprios. | ~120 mil estrelas | CSV no GitHub (astronexus/HYG-Database) | CC BY-SA 4.0 | **Base do MVP.** Pequeno, limpo, já vem em coordenadas 3D. Cobre bem as estrelas visíveis e a vizinhança de ~100 pc. |
| **Gaia DR3 (ESA)** | Posição, paralaxe, movimento próprio, fotometria, temperatura estimada. | ~1,8 bilhão de fontes (~1,47 bi com paralaxe) | TAP/ADQL em `gea.esac.esa.int/tap-server/tap`, ou download em massa | Uso livre com crédito ESA/Gaia/DPAC | **Expansão.** Fatiado por distância e brilho para fases futuras. A Gaia DR4 está prevista para dezembro de 2026 e pode ser incorporada depois. |
| **Gaia Catalogue of Nearby Stars (GCNS)** | Subconjunto curado do Gaia até 100 pc. | ~330 mil objetos | Download (CDS/VizieR) | Crédito ESA/Gaia | Ponte entre HYG e Gaia completo: vizinhança densa e confiável. |
| **Distâncias Bailer-Jones (Gaia EDR3)** | Distâncias geométricas corrigidas a partir da paralaxe. | ~1,47 bi | VizieR / TAP do ARI Heidelberg | Crédito dos autores | Converter paralaxe em distância sem erros grosseiros em estrelas distantes. |
| **NASA Exoplanet Archive** | Exoplanetas confirmados: massa, raio, período, semieixo maior, excentricidade, temperatura de equilíbrio, estrela hospedeira (com ID Gaia/HIP). | ~6 mil planetas | API TAP: `exoplanetarchive.ipac.caltech.edu/TAP/sync?query=...` (tabela `pscomppars`) | Domínio público, crédito solicitado | **Planetas reais** associados às estrelas do catálogo pelo ID Hipparcos/Gaia. |
| **Exoplanet.eu / Open Exoplanet Catalogue** | Catálogos alternativos e complementares. | ~7 mil | CSV/XML (OEC no GitHub) | Abertos | Validação cruzada e campos faltantes. |
| **JPL Horizons / SSD (NASA)** | Efemérides e elementos orbitais do Sistema Solar, asteroides, luas. | Milhares de corpos | API REST | Domínio público | Sistema Solar inicial fiel (planetas, luas, cinturão, anéis de Saturno). |
| **SIMBAD (CDS)** | Nomes, identificadores cruzados e classificação de objetos. | Milhões | TAP | Crédito CDS | Nomes populares de estrelas e cruzamento de IDs. |
| **Texturas planetárias (Solar System Scope, NASA)** | Mapas de superfície do Sistema Solar. | Dezenas | Download | CC BY 4.0 / domínio público | Visual dos planetas reais do Sistema Solar. |

### 3.2 O que os dados reais NÃO trazem (e como preencher)

| Lacuna | Solução |
|---|---|
| A maioria das estrelas não tem planetas conhecidos | Gerar planetas proceduralmente com semente determinística a partir do ID da estrela. Distribuição inspirada em estatísticas reais (Kepler/TESS: frequência por tipo espectral, tamanho e período). Marcar no jogo como "não catalogado". |
| Exoplanetas reais não têm superfície conhecida | Superfície gerada a partir dos parâmetros reais (raio, massa, temperatura de equilíbrio, tipo de estrela) por ruído determinístico. |
| Anéis e cinturões só são conhecidos no Sistema Solar | Gerados proceduralmente (probabilidade maior em gigantes gasosos e sistemas jovens). |
| Catálogo fica incompleto com a distância | Além do raio de completude do catálogo usado, preencher com estrelas procedurais seguindo um modelo de densidade da Via Láctea (disco fino/espesso, bojo, braços). Visualmente, o fundo distante da galáxia pode ser uma nuvem de partículas ou um skybox renderizado do próprio modelo. |
| Estrelas binárias e múltiplas | Usar as marcações de sistemas múltiplos presentes no HYG/Gaia quando existirem; tratar como um único "sistema" com várias estrelas. |

**Regra de determinismo:** qualquer coisa procedural é função pura de `(id_do_objeto, versão_do_gerador)`. Assim todos os jogadores do coop veem o mesmo universo sem precisar armazená-lo, e o servidor guarda apenas o que mudou (diffs).

### 3.3 Pipeline de dados (offline)

```
Fontes (HYG CSV, Gaia TAP, Exoplanet TAP, Horizons)
        │
        ▼
[1] Ingestão (Python: astroquery, pandas, astropy)
        │  normaliza coordenadas para sistema galáctico cartesiano, em parsecs, com o Sol na origem
        ▼
[2] Cruzamento de IDs (HIP ↔ Gaia ↔ nome ↔ exoplanetas)
        ▼
[3] Enriquecimento: cor RGB a partir de B-V/temperatura, raio/luminosidade estimados, semente procedural
        ▼
[4] Particionamento em octree (chunks cúbicos com LOD por magnitude)
        ▼
[5] Serialização binária (Float32 posições + Uint8/Uint16 atributos), compressão (gzip/brotli)
        ▼
[6] Publicação em CDN estática: /universe/v1/{nível}/{x}_{y}_{z}.bin + índice manifest.json
```

- O pipeline é versionado (`v1`, `v2`...). Uma nova versão do catálogo nunca quebra saves antigos: IDs de estrela são estáveis.
- Tamanho estimado do MVP com HYG: poucos MB no total, alguns KB por chunk.
- Com Gaia completo: dezenas a centenas de GB no servidor, mas o jogador só baixa os chunks ao seu redor.

### 3.4 Estratégia de chunks

- **Estrutura:** octree espacial centrado no Sol. Nível 0 cobre a galáxia inteira, cada nível subdivide em 8.
- **LOD por brilho:** níveis grossos guardam só as estrelas mais brilhantes (magnitude absoluta baixa). Ao se aproximar, níveis mais finos adicionam estrelas mais fracas. É o mesmo princípio de tiles de mapas web.
- **Carga:** a cada frame (ou a cada N ms), calcular quais nós do octree intersectam o raio de visão com base na distância da câmera; requisitar os que faltam; descartar os que saíram do alcance mais uma margem de histerese.
- **Cache:** IndexedDB no navegador para chunks já baixados; cabeçalhos HTTP de cache longo na CDN (os arquivos são imutáveis por versão).
- **Renderização:** cada chunk vira um `THREE.Points` (ou `InstancedMesh` para estrelas próximas) com shader próprio que calcula tamanho aparente e brilho a partir da magnitude e da distância.

**Situação em 20/10/2026 (seções 3.1 a 3.4):**

- **Feito:** pipeline offline com o HYG v4.1 (`tools/pipeline/build_hyg_chunks.py`, só biblioteca padrão do Python, `npm run data`): 109 mil estrelas em coordenadas galácticas, octree com 116 chunks binários e LOD por brilho, `manifest.json` e `names.json` em `public/universe/v1/` (cerca de 2,9 MB). Os chunks são carregados conforme a posição da nave, descartados com histerese e guardados no IndexedDB.
- **Feito:** planetas do Sistema Solar com dados da NASA/JPL e exoplanetas reais das vizinhas escritos à mão (seção 4.2).
- **A fazer (Fase 2):** cruzamento automático com o NASA Exoplanet Archive e o SIMBAD no pipeline.
- **A fazer (Fase 8):** GCNS, fatias do Gaia DR3/DR4 e estrelas procedurais além do catálogo.
- **Diferença do plano:** o pipeline usa só a biblioteca padrão do Python, em vez de astroquery, astropy e pandas, porque o HYG já vem em coordenadas cartesianas. As bibliotecas entram quando o Gaia entrar.

### 3.5 Escala de jogo: real nas posições, jogável nas distâncias

Na escala real, a estrela mais próxima (Proxima Centauri) fica a 4,2 anos-luz; mesmo a 1.000 vezes a velocidade da luz seriam mais de 2 horas de viagem. Por isso a escala real **não** é usada para o tempo de viagem. Duas técnicas, combinadas, resolvem isso sem trabalho grande:

1. **Velocidade adaptativa (principal, pouco trabalho).** A velocidade máxima da nave é proporcional à distância do corpo mais próximo, como o "supercruise" de jogos espaciais e o SpaceEngine. No espaço vazio entre estrelas a nave anda anos-luz por segundo; ao entrar num sistema ela desacelera sozinha para UA por segundo; perto de um planeta, para quilômetros por segundo. As posições reais das estrelas continuam intactas (constelações e vizinhanças corretas), só a velocidade muda.
2. **Compressão dos sistemas (complementar).** Dentro de um sistema, as distâncias entre planetas são comprimidas (escala logarítmica ou fator fixo, por exemplo 1/20) e os planetas e estrelas são desenhados maiores que o real. Isso deixa o sistema legível e bonito, e evita que o jogador gaste tempo indo de um planeta a outro. Os dados reais continuam disponíveis no painel de informações.

**Metas de tempo (requisitos):**

| Trajeto | Tempo alvo com o motor inicial |
|---|---|
| Estrela vizinha (1 a 3 parsecs) | 30 s a 2 min |
| Atravessar um sistema planetário | 15 s a 45 s |
| Da borda do sistema até a órbita de um planeta | menos de 20 s |
| Tempo máximo sem nada interessante por perto | nunca mais que ~3 min |

- Upgrades de motor aumentam o teto da velocidade adaptativa (o jogador sente a progressão).
- Não há dilatação temporal nem relógio "real" da viagem: o tempo do jogo é único para simplificar a simulação e o coop.
- Regiões com poucas estrelas catalogadas recebem estrelas e pontos de interesse procedurais para manter a densidade de coisas para fazer.

**Regras de velocidade implementadas (20/10/2026):**

- Teto de velocidade = 0,4 × distância "efetiva" ao obstáculo mais limitante, por segundo (antes 0,3).
- **Velocidade direcional:** um corpo à frente conta pela distância real; um corpo ao lado ou atrás conta até 4 vezes mais longe. A nave sai depressa de planetas e estrelas e só freia para o que está no caminho. Entram na conta a estrela e os planetas do sistema, as 12 estrelas mais próximas e os pontos de interesse grandes (planetas errantes, anãs marrons); cometas, destroços e sinais são pequenos demais para segurar a nave (a colisão continua valendo).
- **Cruzeiro (C):** a nave mantém a velocidade sem segurar W; S continua freando.
- **Piloto automático:** o próprio alvo vira obstáculo, então a nave chega freando sozinha, sem passar do ponto. Na reta final até um corpo que se move (planeta, cometa), a nave acompanha o movimento dele.
- **Passo de simulação até 0,25 s:** em PCs lentos ou sem placa de vídeo a viagem não fica em câmera lenta.
- Medido no navegador: Sol → Alfa Centauri (1,34 pc) em cerca de 55 s com o piloto automático (cerca de 40 s no teste sem placa de vídeo a 60 FPS); Saturno → Marte em menos de 30 s.
- **Pilotagem (19/10/2026, pedido do Joab):** velocidade fluida (W acelera com arrancada, S freia, sem tecla a nave desliza), A/D fazem curva inclinando a nave, Q/E giram, roda do mouse ajusta a potência e Tab liga o turbo, com energia limitada que recarrega sozinha. Detalhes em RF-NAV-12 a 15.
- **Situação das metas de tempo:** estrela vizinha e travessia de sistema dentro da meta; "nunca mais que ~3 min sem nada interessante" atendido pelos pontos de interesse procedurais, pelos cometas visitantes e pelas sugestões do GUIA (seção 4.13). Upgrades de motor ainda não existem (Fase 2).

---

## 4. Requisitos funcionais

Identificadores: `RF-<área>-<n>`. A prioridade (MoSCoW) está na seção 7.

### 4.1 Navegação 3D e escala (NAV)

| ID | Requisito | Situação |
|---|---|---|
| RF-NAV-01 | Controles de voo livre no PC: **W/S** acelera e freia, **A/D** fazem a nave curvar inclinando (antes: A/D deslocavam para os lados; mudou a pedido do Joab em 19/10/2026, ver seção 13), **mouse** mira a direção da nave (a nave segue o cursor), **Espaço** sobe e **Shift** desce, **Q/E** giram a nave. Teclas remapeáveis. Ponteiro travado (Pointer Lock) durante o voo, com uma tecla para liberar o cursor e usar menus. | Parcial: tudo feito (clique captura o mouse, Esc solta), menos o remapeamento de teclas (Fase 1) |
| RF-NAV-02 | A galáxia é exibida como campo de estrelas reais carregado por chunks, com cor e brilho coerentes com o tipo espectral. | Feito |
| RF-NAV-03 | A câmera opera em escalas contínuas: galáctica (kpc), estelar (pc/anos-luz), sistema (UA) e orbital (km), sem tela de carregamento entre elas. | Feito: origem flutuante e depth logarítmico; a escala galáctica (kpc) fica limitada ao alcance do HYG |
| RF-NAV-04 | Ao se aproximar de uma estrela, ela deixa de ser um ponto e se torna um sistema: estrela com halo, órbitas, planetas, anéis e cinturões aparecem progressivamente. | Parcial: estrela, órbitas, planetas, anéis, cometas e zona habitável; faltam luas e cinturões (Fase 2) |
| RF-NAV-05 | O jogador não pode entrar em planetas nem estrelas. Há uma distância mínima (órbita baixa); a nave para nessa órbita. | Feito, com mudança (05/11/2026): com WebGL a nave pode descer até 0,02 raio e pousar (RF-SUP-16); sem WebGL ela para a 1,6 raio. Estrelas continuam intransponíveis |
| RF-NAV-06 | Ao entrar em órbita de um planeta, lua ou cinturão, aparece o **menu de ações** do corpo (observar, minerar, construir, enviar sonda etc.). | Parcial: menu de órbita de planetas com dados, Observar (F), sonda ao corpo (M) e aos anéis (R); Construir aparece desativado (Fase 3); luas e cinturões na Fase 2 |
| RF-NAV-07 | Velocidade adaptativa conforme a seção 3.5: rápida no espaço vazio, desacelerando automaticamente perto de estrelas e planetas, respeitando as metas de tempo da tabela. | Feito, com velocidade direcional (seção 3.5) |
| RF-NAV-08 | Mapa estelar navegável (vista "de cima"), com busca por nome de estrela, filtros (exoplanetas conhecidos, visitados, recursos) e definição de rota. | Parcial: o painel do GUIA (G) tem busca por nome e listas por categoria; faltam a vista de cima e os filtros (RF-GUI-18, Fase 1) |
| RF-NAV-09 | HUD com: alvo selecionado, distância, tempo estimado de chegada, velocidade, combustível/energia. | Feito pelo GUIA (seção 4.13) e pela barra de turbo; combustível de verdade entra na Fase 2 |
| RF-NAV-10 | Informações do corpo celeste ao selecionar: nome, tipo, dados reais (fonte citada) ou rótulo "não catalogado". | Feito para planetas (menu de órbita e painel do GUIA, com a fonte); estrelas mostram nome ou "HYG id", tipo e distância |
| RF-NAV-11 | Piloto automático opcional: selecionar um alvo no mapa e a nave voa até ele (útil para trajetos longos), podendo ser interrompido a qualquer momento por WASD. | Feito (RF-GUI-06) |
| RF-NAV-12 | **Turbo (Tab):** multiplica a velocidade enquanto houver energia; a barra de energia se gasta com o uso e recarrega sozinha. | Feito |
| RF-NAV-13 | **Inércia e potência:** sem tecla a nave desliza; a roda do mouse ajusta a potência do motor; rastros de estrelas mostram a velocidade. | Feito |
| RF-NAV-14 | **Colisão:** a nave não atravessa estrelas, planetas nem corpos pequenos; desvia ou para antes. | Feito |
| RF-NAV-15 | **Atalhos de teste** 1, 2 e 3 levam a Terra, Alfa Centauri e Sirius. Saem ou ficam escondidos na versão de lançamento. | Feito (temporário) |
| RF-NAV-16 | **Sem placa de vídeo:** quando o navegador não libera WebGL, o espaço é desenhado por um renderizador por software em Canvas 2D, com visual simplificado (abrir com `?soft` força esse modo). Um aviso aparece ao abrir. | Feito |
| RF-NAV-17 | **Resolução dinâmica:** abaixo de ~40 FPS a resolução interna baixa um degrau e volta a subir quando sobra folga. | Feito |

### 4.2 Sistemas estelares e corpos (SYS)

| ID | Requisito | Situação |
|---|---|---|
| RF-SYS-01 | Cada estrela possui um sistema: planetas reais (NASA Exoplanet Archive) quando houver, completados por planetas procedurais coerentes. | Parcial (detalhes abaixo) |
| RF-SYS-02 | Planetas têm tipo (rochoso, super-Terra, netuniano, gigante gasoso, gelado), atmosfera, temperatura, gravidade e composição. | Parcial: tipos rochoso, gigante gasoso e gigante de gelo, com raio, temperatura, água e atmosfera; desde 11/11/2026 cada planeta tem física própria (estrela, inclinação do eixo, duração do dia, período, pressão e efeito estufa, gravidade tirada do raio), que muda temperatura, estações e vento do mapa. Faltam super-Terra e netuniano como tipos próprios e a composição |
| RF-SYS-03 | Corpos menores: luas, anéis, cinturões de asteroides e cometas, cada um com perfil de recursos. | Parcial: anéis e cometas com recursos; faltam luas e cinturões (Fase 2) |
| RF-SYS-04 | Movimento orbital visível (keplerian simplificado), com tempo do sistema acelerado. | Feito |
| RF-SYS-05 | O Sistema Solar é fiel ao real (planetas, luas principais, anéis de Saturno, cinturão principal) e é o ponto de partida. | Parcial: oito planetas reais e anéis de Saturno; faltam luas e cinturão principal (Fase 2) |
| RF-SYS-06 | Classificação de habitabilidade: zona habitável calculada pela luminosidade da estrela. | Feito |
| RF-SYS-07 | Distâncias e tamanhos dentro do sistema são exibidos em escala comprimida (seção 3.5); o painel de informações mostra os valores reais. | Feito |
| RF-SYS-08 | **Cometas visitantes** aleatórios e determinísticos passando pelos sistemas (detalhes abaixo). | Feito |
| RF-SYS-09 | **Vida nativa nos planetas gerados**, com o nível vindo das chances do REQUISITOS-VIDA.md, e qualquer planeta rochoso pode ser observado em 2D (F). | Feito |

Situação em 20/10/2026:

- **RF-SYS-01 (feito em parte):** toda estrela do catálogo tem um sistema gerado pelo id (`src/nav/systemGen.ts`): número de planetas, órbitas, tipo (rochoso, gigante gasoso, gigante de gelo), raio, temperatura de equilíbrio, água, atmosfera e anéis coerentes com a luminosidade, a zona habitável e a linha de gelo. Cerca de 1 em 6 estrelas não tem planetas; estrelas muito quentes têm poucos. Vizinhas com exoplanetas confirmados usam os planetas reais: Proxima Centauri (b, d), Estrela de Barnard (b), Ross 128 (b), Wolf 1061 (b, c, d), Lalande 21185 (b, c), Estrela de Luyten (b, c) e Ran/Épsilon Eridani (Ægir). A integração completa com o NASA Exoplanet Archive no pipeline continua na Fase 2.
- **RF-SYS-03 (feito em parte):** cometas em órbitas elípticas com cauda apontando para longe da estrela e órbita desenhada; anéis com pedras e blocos de gelo visíveis de perto. Luas e cinturões de asteroides ainda faltam.
- **Cometas visitantes:** a cada janela de 8 minutos de jogo, cada sistema tem 60% de chance de receber um cometa de órbita muito alongada, que passa perto da estrela no meio da janela. O GUIA avisa quando ele entra. Sorteado pelo id da estrela e pela janela, então é igual para todos.
- **RF-SYS-06 (feito):** a zona habitável aparece como duas linhas verdes no sistema e entra nas informações de cada planeta.
- **Vida nativa:** o potencial de vida dos planetas gerados sai da temperatura e da água; o nível (vegetação, animais, inteligente) segue as chances de [REQUISITOS-VIDA.md](REQUISITOS-VIDA.md). Planetas rochosos gerados podem ser observados em 2D (F) como os do Sistema Solar.

### 4.3 Recursos e mineração (RES)

| ID | Requisito | Situação |
|---|---|---|
| RF-RES-01 | Tipos de recurso: metais comuns (ferro, níquel), metais raros/terras-raras, silicatos, voláteis (água, gelo, metano, amônia), físseis, hélio-3 e energia. | Parcial: as sondas trazem metais, silicatos, gelo (água), voláteis e elementos raros; físseis, hélio-3 e energia ficam para a Fase 2 |
| RF-RES-02 | Anéis, asteroides e luas possuem jazidas com quantidade e concentração; recursos se esgotam. | Parcial: planetas rochosos, anéis, cometas e destroços têm depósitos finitos que se esgotam (RF-SON-03); asteroides e luas na Fase 2 |
| RF-RES-03 | A mineração é feita por drones lançados pela nave; o tempo de coleta depende do número e nível dos drones. | Parcial: a nave começa com 3 sondas de extração (seção 4.14); número e nível dos drones na Fase 3 |
| RF-RES-04 | Nave tem capacidade de carga; recursos podem ser processados (refino) em material utilizável. | Parcial: a carga vai para o porão, ainda sem limite; refino na Fase 2 (RF-SON-09) |
| RF-RES-05 | Varredura (scan) revela recursos de um corpo; scans melhores dão mais detalhe. | Parcial: a prospecção da sonda revela o que há num corpo e a varredura do GUIA revela planetas e vida a 4 pc; scans melhores e recursos à distância na Fase 2 (RF-GUI-21) |
| RF-RES-06 | Depósitos/estações orbitais podem armazenar recursos em um sistema. | A fazer (Fase 2) |

Situação em 20/10/2026: RF-RES-02, 03 e 05 implementados em parte pelas sondas (seção 4.14); refino, capacidade de carga e depósitos orbitais continuam na Fase 2.

### 4.4 Fabricação e replicação (FAB)

| ID | Requisito | Situação |
|---|---|---|
| RF-FAB-01 | Uma fábrica automatizada (a bordo ou como estação) converte recursos refinados em componentes, módulos e naves. | A fazer (Fase 3) |
| RF-FAB-02 | **Replicação:** o jogador pode construir uma nova nave-sonda que é uma cópia sua. | A fazer (Fase 3) |
| RF-FAB-03 | Cada cópia recebe um nome (escolhido ou gerado) e um conjunto de **traços de personalidade** com pequenas variações (por exemplo: curiosa, cautelosa, engenheira, combativa) que afetam bônus e comportamento autônomo. | A fazer (Fase 3) |
| RF-FAB-04 | Cópias podem receber ordens (explorar região, minerar sistema, defender, construir) e agir de forma autônoma. | A fazer (Fase 3) |
| RF-FAB-05 | O jogador pode "assumir" qualquer cópia para controlar diretamente. | A fazer (Fase 3) |
| RF-FAB-06 | Árvore genealógica das cópias (quem replicou quem, geração). | A fazer (Fase 3) |
| RF-FAB-07 | Fila de produção com tempo e custo por item. | A fazer (Fase 3) |
| RF-FAB-08 | Construção de outros tipos de estrutura: drones, estações orbitais, satélites, naves de transporte (colonos), armas e defesas. | A fazer (Fase 3) |

### 4.5 Pesquisa e progressão (PES)

| ID | Requisito | Situação |
|---|---|---|
| RF-PES-01 | Árvore tecnológica: propulsão, sensores, mineração, fabricação, comunicação, terraformação, biologia, defesa. | A fazer (Fase 3) |
| RF-PES-02 | Pesquisa consome tempo e recursos; cópias com traço "cientista" pesquisam mais rápido. | A fazer (Fase 3) |
| RF-PES-03 | Descobertas (anomalias, planetas raros, vida) podem desbloquear tecnologias. | A fazer (Fase 3) |

### 4.6 Comunicação e rede (COM)

| ID | Requisito | Situação |
|---|---|---|
| RF-COM-01 | Sem tecnologia avançada, comunicação entre cópias é limitada pela velocidade da luz (atraso real ou comprimido). | A fazer (Fase 3) |
| RF-COM-02 | Tecnologia de **relés de comunicação quântica** permite comunicação instantânea dentro do alcance de relés construídos. | A fazer (Fase 3) |
| RF-COM-03 | Só é possível dar ordens em tempo real a cópias dentro da rede; fora dela, elas agem pela última ordem recebida. | A fazer (Fase 3) |
| RF-COM-04 | Visualização da rede de relés no mapa estelar. | A fazer (Fase 3) |

### 4.7 Observação de planetas e superfície 2D (SUP)

| ID | Requisito | Situação |
|---|---|---|
| RF-SUP-01 | No menu de ações orbital, a opção **Observar** abre a superfície do planeta numa visão 2D de cima **praticamente igual ao WorldBox**: mesmo tipo de enquadramento, mapa em grade onde **cada pixel do mapa representa um elemento** (um tile de terreno, água, árvore, rocha), unidades e construções pequenas em pixel art, barra de ferramentas (poderes) na parte de baixo, câmera com zoom e arrastar. | Feito: mapa de um pixel por tile, sprites em pixel art no zoom, barra de ferramentas embaixo com abas, zoom e arrastar (detalhes no REQUISITOS-VIDA.md, seção 14) |
| RF-SUP-02 | Ao entrar na visão 2D, a cena 3D é descartada da memória (geometrias, texturas, chunks) **depois da fusão**, mantendo só o estado lógico necessário para voltar. Ao sair, a cena 3D é recarregada na mesma posição. (Antes: toda a cena 3D era descarregada na entrada, sem os dois modos vivos ao mesmo tempo.) | Feito: com WebGL, a cena 3D fica viva só durante a fusão de 0,6 s e é descartada no fim dela (`main.ts`, `fusion.ts`); sem WebGL, o 3D e o 2D dividem um canvas e a troca continua sem fusão. Ao sair, a cena é reconstruída na mesma posição; a superfície desenha num canvas 2D próprio |
| RF-SUP-16 | A nave desce voando até perto do chão: com o mapa pronto, o piso é 0,02 raio de altitude, sem frestas no terreno. Abaixo de 0,05 raio, a menos de 20° do prumo e com o motor ligado, ela pousa, ou com a tecla F de qualquer ponto da órbita: o 3D e o mapa se fundem, com a mesma célula no centro. Afastar além do zoom mínimo faz o caminho de volta, e o Esc volta direto. | Feito (Etapas 2 e 3 de [TODO-PLANETAS-E-3D.md](TODO-PLANETAS-E-3D.md)), com testes no navegador sem GPU: falta conferir a imagem e a taxa de quadros numa placa de vídeo de verdade. Sem WebGL, a nave para a 1,6 raio |
| RF-SUP-03 | O mapa 2D é gerado deterministicamente a partir dos parâmetros do planeta (temperatura, água, gravidade, atmosfera, tipo da estrela). Ele "dá a volta" horizontalmente (mundo cilíndrico). | Feito: gerado num Web Worker por ruído determinístico, mundo cilíndrico |
| RF-SUP-13 | O tamanho do mapa é proporcional ao tamanho do planeta: largura = 1024 × raio em raios terrestres, arredondada, entre 192 e 2048 tiles, e altura = metade. Terra = 1024×512, Marte ≈ 544×272, super-Terra (2 raios terrestres) = teto de 2048×1024. Luas pequenas e asteroides grandes podem ter mapas menores. (Antes: Marte ≈ 256×128, Terra ≈ 512×256, super-Terra ≈ 1024×512; os mapas dobraram a pedido do Joab em 19/10/2026, para caber mais coisa e ver as espécies.) | Feito |
| RF-SUP-14 | Gigantes gasosos não têm superfície terraformável; "Observar" mostra apenas a atmosfera em camadas (faixas, tempestades) e recursos coletáveis da atmosfera. | A fazer (Fase 4): hoje o menu de órbita diz "Sem superfície sólida" e só os anéis rendem sondas |
| RF-SUP-04 | Biomas: oceano, costa, planície, floresta, deserto, tundra, gelo, montanha, vulcânico, além de biomas exóticos (lava, metano líquido). | Parcial: oceano profundo, oceano, gelo marinho, praia, planície, floresta, selva, savana, deserto, tundra, neve, rocha, montanha, lava e solo estéril; falta metano líquido |
| RF-SUP-05 | Camadas visualizáveis: relevo, temperatura, umidade, atmosfera, recursos, vida. | Parcial: a inspeção do tile mostra bioma, altitude, temperatura, umidade e vegetação; a janela Mundo liga as camadas de mapa inteiro de placas, relevo, temperatura, umidade e biomas (como vista de depuração), e há as camadas Território (T) e Economia. Faltam atmosfera, recursos e vida como camadas do jogador (Fase 4) |
| RF-SUP-06 | **Ferramentas de terraformação** (desbloqueadas por pesquisa e com custo de recursos): elevar/rebaixar terreno, adicionar/remover água, impacto de cometa (traz voláteis), semear micro-organismos/vegetação, ajustar atmosfera (geradores, espelhos orbitais), aquecer/resfriar regiões. | Parcial: abas Terreno (elevar, rebaixar, montanha, mar, nivelar, areia, veios de minério), Clima (aquecer, esfriar, chuva, secar, plantar, floresta) e Eventos (cometa, terremoto, vulcão, ilha vulcânica, incêndio, seca); ainda sem custo de recursos e sem desbloqueio por pesquisa (Fase 3/5) |
| RF-SUP-07 | Mudanças globais (temperatura média, pressão atmosférica, nível do mar) evoluem com o tempo a partir das ações do jogador, em vez de instantâneas. | A fazer (Fase 4): hoje as mudanças são locais e imediatas |
| RF-SUP-08 | **Gestão de espécies:** planetas podem ter espécies nativas (flora, fauna, espécies inteligentes primitivas). O jogador pode observar, proteger, realocar, controlar populações, introduzir espécies de outros planetas e orientar o desenvolvimento de espécies inteligentes. **Não é possível criar uma espécie do zero.** | Parcial, em grande parte feito: espécies nativas raras, banco genético da Terra a bordo, soltar, alimentar, reduzir; desde 11/11/2026 levar uma espécie a outro planeta custa: a ferramenta Coletar captura a criatura para o porão, e fora da faixa de temperatura ela morre em 5 anos. Proteger falta (Fase 5, REQUISITOS-VIDA.md) |
| RF-SUP-09 | Espécies inteligentes primitivas têm aldeias, população, nível tecnológico e cultura; o jogador pode intervir de forma discreta (ensinar, proteger de predadores, de catástrofes) com consequências. | Feito em grande parte: aldeias, eras, culturas, economia, guerra e diplomacia (REQUISITOS-VIDA.md, seções 9 a 12); as pessoas decidem pelo IAUS, com a conta da decisão na ficha, e há a opção da mente generativa (seção 4.16). Ensinar foi retirado da interface em 24/10/2026 para ser repensado |
| RF-SUP-10 | Colonização humana: naves de transporte trazem colonos humanos (de uma Terra em crise) para planetas habitáveis ou terraformados. | A fazer (Fase 5) |
| RF-SUP-11 | Eventos naturais: terremotos, vulcões, secas, eras glaciais, pragas, impactos. | Parcial: cometa, terremoto, vulcão, ilha vulcânica, incêndio, seca, peste e tempestades no mar (RF-VIDA-68); eras glaciais e pragas na Fase 5 |
| RF-SUP-12 | Indicador de habitabilidade do planeta (para humanos e para espécies nativas). | A fazer (Fase 5, RF-VIDA-07) |
| RF-SUP-15 | **Limite do resfriar/aquecer e terraformação térmica.** Hoje "Resfriar" e "Aquecer" só mexem no `heat` do tile, travado em −150 a +400 K (`SurfaceMode.ts`, ferramentas `heat` e `cool`), somado à temperatura base do planeta (`temperatureK`, em `temperatureAt`, `procgen/surface.ts`), que nunca muda. Resultado: num planeta de ~440 K (tipo Mercúrio) o equador esfria no máximo a ~312 K e continua Barren (> 340 K, ou Rock/Barren com pouca vegetação), e num de ~737 K (tipo Vênus) só chega a ~609 K, ainda acima do limite de Lava (600 K). O jogador acha que a ferramenta "não funciona". A terraformação térmica precisa: (a) mostrar o limite alcançável ("mínimo possível aqui: X °C") no painel de temperatura e na dica da ferramenta; (b) ter um caminho real para mudar a temperatura média do planeta (espelhos/sombrinhas orbitais, ajuste de atmosfera e efeito estufa, cometas de gelo, remoção de CO₂), com custo e evolução lenta (RF-SUP-07), em vez de só pincelar tiles; (c) decidir se o piso de −150 K continua um limite por tile ou passa a depender do planeta; (d) rebalancear os limiares de bioma de `classify` (Lava > 600 K, Barren > 340 K, Snow < 255 K) conforme o que for decidido. | A fazer (Fase 4, ao focar em terraformação; ver questão aberta 8) |

> A vida nos planetas (espécies, ecossistema, evolução, civilizações, assentamentos, guerra, diplomacia e arte em pixel) está detalhada em **[REQUISITOS-VIDA.md](REQUISITOS-VIDA.md)**.

### 4.8 Ameaças, conflito e narrativa (AME)

| ID | Requisito | Situação |
|---|---|---|
| RF-AME-01 | Sondas rivais de outras nações/facções humanas que competem por recursos e podem atacar. | A fazer (Fase 6) |
| RF-AME-02 | Uma facção alienígena hostil (o **Enxame**) que consome sistemas inteiros e avança pela galáxia, como ameaça de longo prazo. | A fazer (Fase 6) |
| RF-AME-03 | Combate simples entre naves (mísseis cinéticos, drones, defesas), resolvido de forma automática ou semiautomática. | A fazer (Fase 6) |
| RF-AME-04 | Narrativa leve com marcos: partida da Terra, primeiro sistema, primeira cópia, primeira espécie encontrada, contato com o Enxame. | Parcial: o GUIA marca a primeira visita a cada sistema e as descobertas no diário de bordo, e chama o jogador de volta quando um povo chega primeiro a uma era ou um planeta passa de um aperto (fome, calor, frio). A linha narrativa com marcos fica para a Fase 6 |
| RF-AME-05 | Eventos e anomalias exploráveis (sinais, ruínas, naves abandonadas). | Parcial: sinais desconhecidos, destroços com história, planetas errantes, nebulosas e anãs marrons no espaço profundo (RF-GUI-17); ruínas e naves abandonadas exploráveis na Fase 6 |

### 4.9 Multiplayer cooperativo (ONL)

O jogo é **solo por padrão**. O multiplayer é **cooperativo e opcional**, e vem depois do jogo solo estar completo.

| ID | Requisito | Situação |
|---|---|---|
| RF-ONL-01 | Conta de jogador e salvamento na nuvem (opcional no solo, obrigatório no coop). | A fazer (Fase 7) |
| RF-ONL-02 | **Coop por convite:** o jogador pode convidar amigos para o seu universo. Todos compartilham o mesmo mapa real e o estado modificado de sistemas e planetas. | A fazer (Fase 7) |
| RF-ONL-03 | Outros jogadores e suas cópias são visíveis quando próximos; troca de recursos e rede de relés compartilhada entre jogadores do mesmo grupo. | A fazer (Fase 7) |
| RF-ONL-04 | Cada jogador mantém a sua própria base secreta (seção 4.11), invisível e inacessível aos outros, mesmo no coop. | A fazer (Fase 7) |
| RF-ONL-05 | Regras de propriedade sobre planetas terraformados (quem pode alterar o quê) para evitar que um jogador desfaça o trabalho de outro. | A fazer (Fase 7) |
| RF-ONL-06 | O jogo continua progredindo enquanto o jogador está fora (minas, fábricas e cópias autônomas trabalham), calculado ao reabrir no solo e no servidor no coop. | A fazer (Fase 2 no solo, Fase 7 no coop) |
| RF-ONL-07 | *(A avaliar depois)* **Universo público:** cada jogador nasce numa posição aleatória da galáxia, longe dos demais, para jogar com tranquilidade; encontros acontecem só se os jogadores se deslocarem um até o outro. Sem PvP por padrão. | A avaliar (Fase 8) |
| RF-ONL-08 | *(Opcional)* Chat com atraso dependente da rede de comunicação do jogo, como elemento de imersão. | A fazer (Fase 7) |

### 4.11 Base secreta e respawn (BAS)

| ID | Requisito | Situação |
|---|---|---|
| RF-BAS-01 | Cada jogador possui uma **base secreta** fixada em um ponto do espaço escolhido por ele (no vazio entre estrelas ou dentro de um sistema). | A fazer (Fase 3) |
| RF-BAS-02 | Só o dono tem acesso à base. Ela não aparece para outros jogadores nem para inimigos e não pode ser atacada. | A fazer (Fase 3) |
| RF-BAS-03 | A base pode ser movida, mas com **custo elevado** em recursos e com **limite de mudança por tempo** (exemplo inicial: uma mudança a cada 24 horas de jogo, valor a balancear). | A fazer (Fase 3) |
| RF-BAS-04 | Quando uma nave é destruída, as outras cópias continuam. Quando **todas** as naves são destruídas, o jogador renasce na base com **uma única nave**. | A fazer (Fase 3) |
| RF-BAS-05 | A nave renascida recupera upgrades, pesquisas e personalidade a partir do **último backup** armazenado na base. A base guarda **um único backup por jogador** (sem versões), sempre substituído pelo mais recente. | A fazer (Fase 3) |
| RF-BAS-06 | Regra de backup a decidir entre duas opções (ver seção 10, questão 1): **(A)** backup manual, com opção de agendar o envio automático; ou **(B)** sincronização automática constante com o estado mais recente das naves. | Decidido em parte: falta escolher a regra (seção 10, questão 1) |
| RF-BAS-07 | Recursos e carga que estavam a bordo das naves destruídas são perdidos (podem ficar como destroços coletáveis no local). Recursos guardados na base não são perdidos. | A fazer (Fase 3) |
| RF-BAS-08 | A base tem funções mínimas: armazém, fábrica básica para reconstruir uma nave e ponto de partida. Não substitui estações de produção em sistemas. | A fazer (Fase 3) |

### 4.12 Direção de arte (ART)

| ID | Requisito | Situação |
|---|---|---|
| RF-ART-01 | **3D simples e belo:** estrelas como pontos luminosos com halo suave, planetas como esferas com textura simples (procedural ou de baixa resolução) e uma atmosfera em brilho na borda, anéis como discos translúcidos com partículas leves, naves low-poly. Sem pós-processamento pesado; bloom leve opcional. | Parcial: estrelas com halo, planetas em esferas com brilho de atmosfera na borda, anéis com pedras e gelo, rastros leves; naves low-poly entram com as cópias (Fase 3) |
| RF-ART-02 | Paleta coerente por tipo de estrela (azul, branco, amarelo, laranja, vermelho), para que a cor diga algo ao jogador. | Feito: cor das estrelas pelo índice de cor do catálogo |
| RF-ART-03 | **2D em pixel art no estilo WorldBox:** um pixel do mapa por elemento, cores fortes e planas por bioma, sombreamento simples de relevo, sprites pequenos para criaturas, vilas e construções. | Feito (REQUISITOS-VIDA.md, seção 14.2) |
| RF-ART-04 | A paleta 2D de cada planeta deriva das suas condições (um planeta frio tem gelo e tons azulados, um planeta de estrela vermelha tem vegetação de tons diferentes etc.). | Parcial: paleta por bioma e clima; a flora com cor derivada da estrela fica para a Fase 5 (RF-VIDA-166) |
| RF-ART-05 | Configuração gráfica com predefinições (baixo, médio, alto) que alteram densidade de estrelas, resolução de texturas e efeitos. | Parcial: a resolução se ajusta sozinha ao FPS (RF-NAV-17); faltam as predefinições baixo, médio e alto (Fase 1) |

### 4.10 Interface e meta (UI)

| ID | Requisito | Situação |
|---|---|---|
| RF-UI-01 | Menu principal, novo jogo, carregar, configurações (gráficos, áudio, controles). | Parcial: o jogo abre direto no espaço, perto da Terra; a barra de save tem Salvar, Carregar e Mundo novo, e o primeiro jogo pergunta como pensam as pessoas (com vilas ou mente generativa). Faltam a tela de menu e as configurações de gráficos, áudio e controles (Fase 1) |
| RF-UI-02 | Painéis: inventário, frota/cópias, produção, pesquisa, mapa estelar, log de descobertas (diário de bordo). | Parcial: painel do GUIA com diário de bordo (G), painel de sondas com o porão, e no 2D as janelas Crônica, Lendas (L), Reinos, Espécies, Itens, Mundo e Humanidade, e as fichas de pessoas, bichos, grupos e assentamentos; inventário completo, frota, produção e pesquisa nas Fases 2 e 3 |
| RF-UI-03 | Tutorial guiado no Sistema Solar. | Parcial: o GUIA ensina o básico (sinal na Nuvem de Oort, dicas quando o jogador fica sem rumo) e o 2D tem cartão de ajuda (H ou ?); tutorial completo na Fase 6 |
| RF-UI-04 | Créditos das fontes de dados científicos exibidos no jogo (exigido pelas licenças). | Parcial: rodapé com os créditos do HYG (CC BY-SA 4.0) e da NASA/JPL; tela de créditos completa na Fase 1 |
| RF-UI-05 | Suporte a mouse/teclado; suporte a toque desejável. | Parcial: mouse e teclado; a barra de ferramentas do 2D aceita arrastar com o dedo; toque no resto a avaliar |
| RF-UI-06 | Internacionalização (pt-BR e en no início). | Parcial: tudo em pt-BR; inglês depois (Fase 8) |

### 4.13 GUIA: assistente de navegação (GUI)

O GUIA (Gerenciador Unificado de Inteligência e Astronavegação) é a inteligência de bordo que ajuda o jogador a não se perder e a decidir para onde ir. É inspirado no assistente da nave do livro, mas com nome próprio, para respeitar a regra de não usar nomes da obra. Ele fala por mensagens curtas no topo da tela e tem radar, marcadores, painel e piloto automático. Tudo é DOM e Canvas 2D, então funciona igual com ou sem placa de vídeo.

| ID | Requisito | Situação |
|---|---|---|
| RF-GUI-01 | **Radar** no canto inferior direito, visto de cima e girando com a nave (a frente é para cima). Escala logarítmica de 0,01 UA a ~50 pc, com anéis em 1 UA, 100 UA, 1 ano-luz e 10 anos-luz, para que planetas e estrelas caibam no mesmo disco. Cada ponto tem uma haste que indica se o objeto está acima ou abaixo do plano da nave. Cores por tipo (estrelas na cor real, planetas por tipo, pontos de interesse, marcadores, casa); sugestões têm anel amarelo e o alvo, anel branco. Cone de visão desenhado. | Feito |
| RF-GUI-02 | **Alvo:** o jogador escolhe um alvo pelo painel, pela mira (**T** trava o que estiver perto da cruz), pelas sugestões (**N**) ou pela casa (**H**). **X** limpa o alvo. | Feito |
| RF-GUI-03 | **Marcador do alvo na tela:** colchete com nome e distância; fora da tela, uma seta na borda aponta para o lado em que ele está. | Feito |
| RF-GUI-04 | **Cartão do alvo:** nome, descrição, distância, tempo estimado de chegada e modo de pilotagem (manual, cruzeiro, automático). Sem alvo, mostra a melhor sugestão. | Feito |
| RF-GUI-05 | **Estimativa de chegada** coerente com a velocidade adaptativa: cresce com o logaritmo da distância e inclui o tempo para se afastar do corpo de onde a nave sai. | Feito |
| RF-GUI-06 | **Piloto automático (J):** a nave vira suavemente para o alvo, acelera quando está alinhada, desvia da colisão como no voo manual, freia sozinha e para na distância de chegada (sistema inteiro à vista, órbita do planeta, borda da nebulosa etc.). Qualquer comando manual (W, S, A, D, Q, E, Espaço, Shift, mouse forte) devolve o controle. O turbo pode ser usado durante o piloto. | Feito |
| RF-GUI-07 | **Rota em duas etapas:** um planeta ou cometa de outro sistema leva primeiro ao sistema e, quando o sistema aparece, segue direto para o corpo. | Feito |
| RF-GUI-08 | **Cruzeiro (C):** mantém a velocidade sem segurar W. | Feito |
| RF-GUI-09 | **Varredura de longo alcance (V):** onda no radar; num raio de 4 pc revela os pontos de interesse e o que existe nos sistemas (planetas, zona habitável, sinais de vida). Recarga de 5 s. Estrelas a menos de 0,3 pc e o sistema em que a nave entra são varridos sozinhos. | Feito |
| RF-GUI-10 | **Sugestões:** o GUIA ordena o que vale visitar por interesse dividido pelo tempo de viagem. Interesse: vida inteligente > animais > vegetação > mundo na zona habitável > planetas > desconhecido > visitado; sinais e destroços valem mais que cometas e planetas errantes; "voltar para casa" aparece quando a nave está longe. Cada sugestão diz o motivo. | Feito |
| RF-GUI-11 | **Ajuda proativa:** sem alvo e sem novidade por 45 s, o GUIA sugere um destino e diz como aceitar (N e depois J). Ao detectar algo por perto, avisa. | Feito |
| RF-GUI-12 | **Painel de navegação (G):** sugestões, corpos do sistema atual, marcadores, pontos de interesse e estrelas próximas, cada um com tipo, informações, distância e botão **Ir**; busca por nome (inclui estrelas com nome entre as carregadas); diário de bordo. Teclado: ↑/↓ escolhe, Enter vai. O painel solta o mouse para clicar. | Feito |
| RF-GUI-13 | **Marcadores do jogador (B):** salva a posição atual com nome; aparecem no radar, na tela e no painel, onde podem ser apagados. A casa (Terra) é um marcador fixo. | Feito |
| RF-GUI-14 | **Diário de bordo:** primeira visita a cada sistema, órbitas, pontos visitados, detecções da varredura, sinais de vida e cargas das sondas, com hora de jogo. | Feito |
| RF-GUI-15 | **Marcador de rumo:** círculo verde onde a nave está de fato indo (o vetor velocidade), para entender a deriva nas curvas. | Feito |
| RF-GUI-16 | **Anúncio de sistema:** ao entrar num sistema, o GUIA resume o que há nele (planetas, rochosos, zona habitável, vida, cometas) e se os planetas são de catálogo real. | Feito |
| RF-GUI-17 | **Pontos de interesse no espaço profundo** (`src/nav/poi.ts`): o espaço é dividido em células de 2 pc e cada célula gera de 0 a 2 pontos pelo próprio índice: nebulosas (vistas de até 3 pc), planetas errantes, cometas interestelares, destroços com história, sinais desconhecidos e anãs marrons. Nada é guardado; a mesma célula sempre gera os mesmos pontos. Ficam ocultos até a varredura ou até a nave chegar a 0,15 pc; visitá-los mostra a descrição e vai para o diário. Um sinal fixo na Nuvem de Oort ensina o piloto automático no começo. | Feito |
| RF-GUI-18 | Mapa estelar em vista de cima, com zoom e rotas desenhadas. | A fazer (Fase 1) |
| RF-GUI-19 | Alertas de perigo (Enxame, radiação, estrelas instáveis) quando as ameaças existirem (Fase 6). | A fazer |
| RF-GUI-20 | Salvar alvo, marcadores, diário e descobertas junto com o save (Fase 2, primeiro save/load). Duram a sessão inteira, inclusive na ida e volta à superfície 2D. | Feito em 22/10/2026 |
| RF-GUI-21 | Melhorias do GUIA como progressão: alcance maior da varredura, sugestões mais detalhadas, varredura que revela recursos à distância. | A fazer (Fase 2/3) |

**Teclas do GUIA:** G painel · T trava alvo na mira · N próxima sugestão · J piloto automático · C cruzeiro · V varredura · B marcador · H casa · X limpa alvo · M/R sonda.

### 4.14 Sondas de extração (SON)

No livro, as naves enviam sondas para explorar e extrair matéria-prima de planetas rochosos, anéis e cometas. No jogo, a nave começa com 3 sondas (`src/explore/probes.ts`).

| ID | Requisito | Situação |
|---|---|---|
| RF-SON-01 | **Fontes:** planetas rochosos (em órbita), anéis de planetas, cometas dos sistemas (inclusive visitantes), cometas interestelares, planetas errantes e destroços. Gigantes gasosos e de gelo só pelos anéis. | Feito |
| RF-SON-02 | **Recursos:** metais, silicatos, gelo (água), voláteis e elementos raros, em quantidades que dependem da fonte (cometas têm gelo e voláteis; anéis, gelo e silicatos; rochosos, metais e silicatos, mais gelo se tiverem água; destroços, sucata de metais e raros). | Feito |
| RF-SON-03 | **Depósitos finitos e determinísticos:** cada corpo tem um total gerado pelo id; o jogo guarda só o quanto já foi extraído (diff, RNF-10). Um corpo esgotado não rende mais nada. | Feito |
| RF-SON-04 | **Missão:** viagem (6 s), prospecção (6 s, revela o que há), extração (até 30 s ou 60 t, na proporção do que existe) e volta (6 s). A carga vai para o porão da nave. | Feito |
| RF-SON-05 | **Comandos:** **M** envia uma sonda ao corpo mais próximo ao alcance, **R** aos anéis. O menu de órbita mostra o que resta em cada corpo depois da prospecção. | Feito |
| RF-SON-06 | **Painel de sondas:** sondas livres, missões com barra de progresso, o que está ao alcance e o porão. O GUIA avisa prospecção, retorno e esgotamento; as cargas vão para o diário. | Feito |
| RF-SON-07 | **Visual:** cada sonda é um ponto verde que voa até o corpo, circula enquanto trabalha e volta para a nave. Os anéis mostram pedras e blocos de gelo de perto (também no modo sem placa de vídeo). | Feito |
| RF-SON-08 | Fabricar mais sondas e melhorar capacidade e velocidade (Fase 3). | A fazer |
| RF-SON-09 | Refino e uso dos recursos na fabricação; limite de carga do porão (Fase 2). | A fazer |
| RF-SON-10 | Sondas que continuam trabalhando enquanto a nave vai embora ou o jogador está na superfície, calculadas por evento ("começou em T, termina em T+Δ", seção 6.5). Hoje elas param enquanto o jogador está no 2D. | A fazer: as sondas só andam no modo espaço |
| RF-SON-11 | Luas e cinturões de asteroides como fontes (com RF-SYS-03). | A fazer (Fase 2) |
| RF-SON-12 | Os recursos do porão pagam as ferramentas de terraformação, vida e civilização da superfície 2D (custo e recarga, RF-VIDA-143), ligando a mineração no espaço à gestão dos planetas. | A avaliar (Fase 3/5, questão aberta 6) |

### 4.15 Save e continuidade (SAV)

Requisitos novos, gerados pelo que já foi implementado. (Antes de 22/10/2026 o estado do jogo vivia só na memória e se perdia ao fechar a aba.)

| ID | Requisito | Situação |
|---|---|---|
| RF-SAV-01 | **Save local** no IndexedDB com tudo o que o jogo tem hoje: posição e rumo da nave, tempo de jogo, GUIA (alvo, marcadores, descobertas, diário), sondas (missões, porão, quanto já foi extraído de cada corpo), espécies conhecidas, e por planeta visitado o terreno alterado (diff), o ecossistema, os assentamentos, os reinos e a crônica (RNF-VIDA-09). Também guarda onde o jogador estava (espaço ou superfície) e a câmera e a velocidade da superfície. | Feito em 22/10/2026 (versão simples: guarda o mapa e o ecossistema inteiros, não só o diff; ver seção 19.20 do REQUISITOS-VIDA.md) |
| RF-SAV-02 | **Autosave** periódico (a cada 20 s), ao sair da superfície e ao esconder ou fechar a aba, e botões para salvar (Ctrl+S), carregar e começar mundo novo. | Feito em 22/10/2026 |
| RF-SAV-03 | **Versão do save** com migração: uma versão nova do jogo não quebra saves antigos (IDs de estrela e geradores versionados, seção 3.3). | Feito: o save tem versão (`SAVE_VERSION` 2) e `migrate` traz os saves da versão 1 para a atual; geradores versionados (`GENERATOR_VERSION`), e um save de versão desconhecida ou corrompido é guardado à parte e o jogo começa um mundo novo |
| RF-SAV-04 | **Tempo que passou fora:** ao carregar, o que estava em andamento (sondas, planetas com vida) avança pelo tempo de jogo que passou, calculado por evento ou de forma agregada (RF-SON-10, RNF-VIDA-05, RF-ONL-06). | Parcial: os planetas com vida são postos em dia num Worker ao voltar (teto de 200 anos e 5 s de máquina; o resto vira nota na crônica), e os visitados andam aos poucos enquanto a nave voa. Falta para as sondas (RF-SON-10) |
| RF-SAV-05 | Exportar e importar o save como arquivo, para levar a outro computador antes de existir a nuvem. | A avaliar (Fase 2) |

### 4.16 Mente das pessoas (MEN)

Requisitos novos (06/12/2026), registrando o que entrou entre 03/11 e 06/12/2026 (PRs #48, #56 a #60). O detalhe está em [COMPORTAMENTOS.md](COMPORTAMENTOS.md) e [MENTE-GENERATIVA.md](MENTE-GENERATIVA.md); a vida em geral, no [REQUISITOS-VIDA.md](REQUISITOS-VIDA.md).

| ID | Requisito | Situação |
|---|---|---|
| RF-MEN-01 | As pessoas decidem pelo **IAUS** (`src/IAUS`): cada ação atômica tem considerações com curva de resposta, e a rotina segue a hora do dia (trabalho, comida, conversa, reza, sono). Quem vive sozinho também decide o que fazer. | Feito (PRs #48, #56 e #57) |
| RF-MEN-02 | A **ficha** mostra a mente: o pensamento de agora, as alternativas que perderam com a conta inteira, a curva de cada consideração com o ponto de agora, o histórico, e o jogo pausa enquanto o jogador lê. | Feito (PRs #56 e #57) |
| RF-MEN-03 | **Mente generativa** como opção: as pessoas começam espalhadas, só com o instinto e sem vila, geram o que pensam em fazer (verbo × coisa percebida) e aprendem pela experiência, pela imitação, pela conversa e pela herança. O Mundo novo pergunta qual mente usar, e a escolha vai no save. | Feito (PRs #59 e #60); o mundo de vilas continua o padrão |
| RF-MEN-04 | Janela **Humanidade**: agrupamentos, quem segue quem e trilhas desenhados no mapa, e as "primeiras vezes" (o primeiro monte, abrigo, costume) no painel, no ano em que aconteceram. | Feito (PR #60) |
| RF-MEN-05 | Estruturas grandes surgem sem regra escrita no mundo generativo: travessia, troca, chefia, tributo. | Parcial: a física está feita e testada, e a sonda viu travessia, tomar e derrubar árvore; em 200 anos com 50 a 125 pessoas não surgiu chefia nem tributo |
| RF-MEN-06 | Trocar a máquina de vilas (Decisor anual, fundação, colônias, reinos por regra) pela mente generativa em todo o jogo. | A avaliar: hoje significaria trocar cidades, reinos, guerra e comércio por bandos (MENTE-GENERATIVA.md, "O que ficou de fora") |

---

## 5. Requisitos não funcionais

| ID | Categoria | Requisito | Situação |
|---|---|---|---|
| RNF-01 | Desempenho | 60 FPS em notebook de gama média com GPU integrada (referência: Intel Iris Xe) em 1080p; mínimo aceitável de 30 FPS. | Parcial: medido na Fase 0 com 2 a 3 ms de CPU por quadro e resolução dinâmica; falta medir no notebook de referência com a superfície cheia |
| RNF-02 | Memória | Uso de memória do jogo abaixo de ~1 GB no navegador; nunca manter 3D e 2D carregados ao mesmo tempo. | Feito: 9 a 17 MB medidos no espaço; o 3D é descartado ao entrar no 2D |
| RNF-03 | Carregamento | Primeira tela jogável em menos de 10 s numa conexão de 10 Mbps; download inicial abaixo de 15 MB. | Feito: cerca de 2,2 MB com gzip no primeiro acesso |
| RNF-04 | Streaming | Chunks pequenos (alvo: menos de 100 KB comprimidos) carregados de forma assíncrona, sem travar o frame. | Feito: chunks de estrelas pequenos, carregados de forma assíncrona e guardados no IndexedDB |
| RNF-05 | Precisão | Sem tremedeira (jitter) de vértices em qualquer escala: uso de **origem flutuante** (floating origin), coordenadas em double na simulação e relativas à câmera na GPU, e depth buffer logarítmico. | Feito: origem flutuante e depth logarítmico |
| RNF-06 | Determinismo | Geração procedural idêntica em qualquer máquina e no servidor (PRNG próprio e versionado, sem `Math.random` no conteúdo). | Feito: PRNG próprio (`src/core/rng.ts`), passo fixo de 0,25 s na simulação da vida (`SimDriver`), teste de pureza que proíbe `Math.random`, `Date.now` e `performance.now` no motor, impressão digital por passo e replay do save que reproduz o mesmo mundo. `Math.random` só em efeitos visuais |
| RNF-07 | Compatibilidade | Chrome, Edge, Firefox e Safari atuais com WebGL2. WebGPU como melhoria opcional futura. | Feito, com mudança: o 3D usa WebGL quando existe e cai num renderizador por software em Canvas 2D quando não existe (RF-NAV-16); a superfície 2D não usa placa de vídeo (RNF-15) |
| RNF-08 | Escalabilidade do coop | Grupos cooperativos pequenos (alvo inicial: até 4 jogadores por universo) com baixa latência; arquitetura que permita, no futuro, um universo público escalável por região do espaço. | A fazer (Fase 7) |
| RNF-09 | Segurança | No coop, servidor autoritativo: o cliente nunca decide recursos, produção ou combate; validação de todas as ações. No solo, a simulação roda localmente. | A fazer (Fase 7); no solo a simulação já roda localmente |
| RNF-10 | Persistência | O estado do universo é salvo como diferenças em relação à geração procedural (não se armazena o universo inteiro). | Parcial: as sondas guardam só o quanto foi extraído de cada corpo; o save local guarda o mapa e o ecossistema inteiros de cada planeta visitado (RF-SAV-01), sem diff, e também o log de comandos para o replay |
| RNF-11 | Manutenibilidade | TypeScript estrito; núcleo de simulação independente de renderização e testável em Node. | Feito: TypeScript estrito; o motor (`src/core`, `src/sim`, `src/IAUS`, `src/nav`, `src/explore`, `src/procgen`) não importa three.js nem DOM (`purity.test.ts`), roda em Node e num Web Worker, e o cliente lê o mundo pela fachada (`engine.view`, `engine.debug`, eventos), com catraca em `boundary.test.ts`. Cerca de 100 arquivos de teste no vitest (461 testes no `test:rapido`) |
| RNF-12 | Licenciamento | Respeitar licenças dos dados (CC BY-SA do HYG, crédito ESA/Gaia, crédito NASA) e evitar elementos protegidos da obra original. | Feito: créditos no rodapé e nomes próprios (GUIA, Enxame) em vez dos do livro |
| RNF-13 | Acessibilidade | Tamanho de fonte ajustável, paleta amigável a daltônicos nas camadas do mapa 2D, remapeamento de teclas. | A fazer (Fase 6) |
| RNF-14 | Preservação | Nada do que já está implementado pode sumir sem pedido (seção 0.1). Antes de cada entrega: rodar os testes, abrir o jogo e conferir os elementos visuais já existentes (fogueiras, plantações, estradas, ruas, cores dos reinos, portos, barcos, minas). Testes automáticos protegem as regras da simulação (por exemplo, extinções raras em 200 anos na Terra). | Parcial: testes do núcleo (`npm test`), impressão digital do mundo, teste de que salvar e carregar não muda o mundo, e teste de fumaça do jogo no navegador (`npm run test:jogo`), que guarda capturas da tela; comparar as capturas ainda é manual |
| RNF-15 | Compatibilidade | **A superfície 2D não depende de placa de vídeo:** desenha sempre em Canvas 2D, igual em qualquer computador; só o espaço 3D usa WebGL, com o renderizador por software como reserva. Arte detalhada só no zoom bem próximo, guardada em cache. | Feito (RNF-VIDA-07) |
| RNF-16 | Publicação | O jogo é um site estático (Vite). Publicação no Netlify, que compila só a branch `main` (sem prévias de PR nem de outras branches, e pulando pushes que só mexem em documentação), para poupar créditos. Todo PR vai para a `development`; o Joab testa localmente e abre o PR da `development` para a `main`. Nunca fazer push direto na `main`. | Feito (`netlify.toml` e README) |

---

## 6. Arquitetura proposta

### 6.0 Como está implementado hoje (06/12/2026)

As seções 6.1 a 6.5 são a arquitetura proposta. O que existe no código hoje, e onde ele difere da proposta:

| Tema | Hoje | Diferença da proposta |
|---|---|---|
| Linguagem e build | TypeScript estrito, Vite, vitest (cerca de 100 arquivos de teste; `npm run test:rapido`, `npm test` e o teste de fumaça no navegador `npm run test:jogo`, com Playwright) | Igual, mais o teste no navegador |
| 3D | three.js com WebGL: estrelas por chunks, planetas com shader por longitude e latitude, relevo, terminador e atmosfera, e na descida uma cube-sphere com quadtree por face que se funde com o mapa 2D. Sem WebGL, renderizador por software em Canvas 2D (`src/client/renderer.ts`), sem descida | A reserva por software não estava prevista; entrou porque o jogo não pode exigir placa de vídeo. O pouso em 3D estava em *Won't* e foi liberado em 05/11/2026 |
| 2D (superfície) | Canvas 2D próprio, sem placa de vídeo, com arte detalhada pintada na CPU em blocos de 32×32 tiles guardados em cache | A proposta era three.js com câmera ortográfica e shader; mudou a pedido do Joab (seção 13) |
| UI | DOM e CSS puros sobre o canvas (HUD do espaço, GUIA, painéis, janelas do mundo, fichas com abas, janela Humanidade e painel de depuração F3 com `?debug`) | Sem React nem Zustand por enquanto; reavaliar quando inventário, produção e pesquisa chegarem |
| Workers | A geração do mapa 2D roda num Web Worker (junto com o sorteio da vida de um planeta novo, que testa sementes e fica com a que aguenta), e o motor da vida também roda num Worker a partir de um retrato (`src/sim/api/worker.ts`) para pôr em dia os planetas não olhados e fazer andar os mundos de fundo enquanto a nave voa. O planeta que está na tela roda na thread principal, com passo fixo de 0,25 s | Falta levar o planeta da tela para o Worker (RNF-VIDA-01) |
| Organização | Uma pasta `src/` com `core`, `nav`, `explore`, `sim` (motor da vida, com a fachada `sim/api`), `IAUS` (a mente das pessoas), `procgen`, `universe`, `save` e `client` (ver README e [ARQUITETURA.md](ARQUITETURA.md)) | A proposta era um monorepo com pacotes; a separação entre motor sem three.js e cliente foi mantida e é conferida por testes (`purity.test.ts`, `boundary.test.ts`) |
| Estado | `GameState` (`src/client/state.ts`): nave, tempo, superfícies e ecossistemas por planeta, espécies conhecidas, GUIA, sondas e a mente escolhida no Mundo novo. Vai inteiro para o save no IndexedDB (`src/save`, versão 2 com migração), com autosave e o log de comandos para o replay | O save guarda mapas e ecossistemas inteiros, não o diff (RNF-10) |
| Cache | Chunks de estrelas no IndexedDB | Igual |
| Publicação | Netlify, só a `main` (RNF-16); `vercel.json` mantido como alternativa | GitHub Pages foi tentado e removido (seção 13) |

### 6.1 Stack

| Camada | Tecnologia sugerida | Motivo |
|---|---|---|
| Linguagem | TypeScript | Mesmo código de simulação no cliente e no servidor. |
| Build | Vite | Rápido, bom suporte a workers e assets. |
| 3D | three.js (WebGL2) | Pedido do projeto; ecossistema maduro. |
| 2D (superfície) | three.js com câmera ortográfica e tilemap renderizado em shader (DataTexture) | Mantém uma só engine e um só contexto WebGL. Alternativa: PixiJS se o 2D crescer muito. |
| UI | React (ou Svelte) sobreposto ao canvas, estado com Zustand | Painéis complexos (inventário, pesquisa) são mais fáceis em DOM. |
| Concorrência | Web Workers (com Comlink) | Decodificação de chunks, geração procedural e simulação da superfície fora da thread principal. |
| Cache local | IndexedDB | Chunks e saves locais. |
| Pipeline de dados | Python (astroquery, astropy, pandas, numpy) | Ferramentas padrão da astronomia. |
| Servidor (fase coop) | Node.js + WebSocket (Colyseus ou uWebSockets), PostgreSQL, Redis | Reaproveita o núcleo TS; Colyseus resolve salas e sincronização. |
| Hospedagem de dados | CDN estática (Cloudflare R2/Pages, S3 + CloudFront) | Chunks imutáveis e baratos de servir. |

### 6.2 Módulos

```
packages/
  core/          Simulação pura (sem three.js): tempo, órbitas, recursos, produção, cópias,
                 pesquisa, ecossistema. Roda no navegador e no servidor.
  procgen/       Geração determinística: sistemas, planetas, anéis, mapas de superfície, espécies.
  universe-data/ Leitura do manifest, octree, decodificação de chunks.
  client/        three.js, câmera, origem flutuante, LOD, cenas 3D e 2D, UI.
  server/        (fase coop) autoridade, persistência, salas por universo.
tools/
  pipeline/      Scripts Python que geram os chunks a partir dos catálogos.
```

### 6.3 Sistema de escalas (o problema mais difícil do 3D)

- **Unidades:** posição galáctica em parsecs (double), posição no sistema em UA, órbita em km.
- **Cenas aninhadas:** um "frame de referência" ativo por vez. Longe: só o campo de estrelas. Perto de uma estrela: a cena do sistema é instanciada com origem na estrela. Em órbita: a cena local é instanciada com origem no planeta. O campo de estrelas continua ao fundo, desenhado em outra camada.
- **Origem flutuante:** a câmera está sempre próxima de (0,0,0) no espaço da GPU; o mundo é transladado em torno dela.
- **Profundidade:** `logarithmicDepthBuffer` ou renderização em múltiplas passadas (fundo, sistema, objetos próximos) com limpeza do depth entre elas.
- **Brilho aparente:** tamanho e intensidade das estrelas calculados pela magnitude aparente real a partir da distância da câmera, o que faz as estrelas "crescerem" naturalmente ao se aproximar.

### 6.4 Transição 3D ⇄ 2D

1. Jogador escolhe **Observar** no menu orbital.
2. Fade de saída; o estado lógico (posição, alvo, tempo) é guardado no `core`.
3. A cena 3D é descartada (`dispose()` em geometrias, materiais, texturas; chunks liberados, só os mais próximos ficam em cache no IndexedDB).
4. Worker gera ou carrega o mapa 2D do planeta (semente + diffs salvos).
5. Cena 2D ortográfica é montada; a simulação do ecossistema roda em worker.
6. Ao sair, o processo inverso: estado 2D salvo como diff, cena 2D descartada, cena 3D reconstruída a partir do estado lógico.

### 6.5 Modelo solo e cooperativo

- **Solo:** o núcleo `core` roda no navegador (em worker). O save fica em IndexedDB, com opção de salvar na nuvem.
- **Coop:** o mesmo `core` roda num servidor Node.js. O anfitrião cria o universo e convida amigos; o servidor é a autoridade sobre o estado.
- **Universo estático** (estrelas, planetas base) vem da CDN, igual para todos.
- **Estado dinâmico** (jazidas consumidas, estruturas, terraformação, cópias, base secreta) é salvo como diff em relação à geração procedural.
- **Simulação por eventos:** atividades longas (mineração, produção, pesquisa) são armazenadas como "começou em T, termina em T+Δ" e calculadas sob demanda. Isso permite progresso enquanto o jogador está fora e deixa o servidor barato.
- **Superfície 2D no coop:** um planeta tem um "dono" da simulação ativa por vez; os outros jogadores veem a mesma simulação em modo espectador ou com permissões dadas pelo dono.
- **Universo público (futuro, a avaliar):** jogadores nascem em posições aleatórias distantes entre si; o servidor particiona o estado por região do octree.

---

## 7. Priorização (MoSCoW)

| Prioridade | Requisitos |
|---|---|
| **Must** (MVP jogável) | RF-NAV-01 a 07, 09, 10, RF-SYS-01 a 05, 07, RF-RES-01 a 05, RF-FAB-01, 02, 07, RF-SUP-01 a 06, 13, RF-ART-01 a 03, RF-UI-01, 02, 04, RNF-01 a 07, 11, 12 |
| **Should** (primeira versão completa, solo) | RF-NAV-08, 11, RF-SYS-06, RF-RES-06, RF-FAB-03 a 06, 08, RF-PES-01 a 03, RF-COM-01 a 04, RF-SUP-07 a 12, 14, RF-BAS-01 a 08, RF-ART-04, 05, RF-AME-01, 03, 04, RF-UI-03, 05, 06 |
| **Could** (coop e expansão) | RF-AME-02, 05, RF-ONL-01 a 06, 08, RNF-08 a 10, Gaia completo, pouso em planetas em 3D (descida com quadtree e fusão até o mapa 2D; etapas 2 e 3 de [TODO-PLANETAS-E-3D.md](TODO-PLANETAS-E-3D.md); feito em 05/11/2026, RF-SUP-16) |
| **Won't** (por enquanto) | Monetização, universo público (RF-ONL-07), PvP, combate em tempo real detalhado, criação de espécies do zero (decisão de design), WebGPU obrigatório, mobile |

Requisitos que nasceram depois desta tabela (RF-NAV-12 a 17, RF-SYS-08 e 09, RF-GUI, RF-SON, RNF-14 a 16 e quase todo o REQUISITOS-VIDA.md) já foram feitos ou estão priorizados no backlog da seção 8.1. Muitos itens **Should** e **Could** foram adiantados a pedido do Joab, principalmente a vida nos planetas e as sondas.

---

## 8. Plano de desenvolvimento por fases

Cada fase termina com algo jogável ou demonstrável. Fases 1 a 6 são **solo**, mas já com a separação `core` × `client` que permite o coop na Fase 7.

### Fase 0: Pré-produção e provas técnicas

**Objetivo:** reduzir os riscos técnicos antes de construir o jogo.

- Repositório monorepo (TypeScript, Vite, lint, testes).
- **Spike 1:** renderizar as ~120 mil estrelas do HYG com `THREE.Points` e shader de magnitude a 60 FPS.
- **Spike 2:** origem flutuante, controles WASD + mouse + Espaço/Shift e **velocidade adaptativa**: voo contínuo de Alfa Centauri até a órbita da Terra sem jitter e dentro das metas de tempo da seção 3.5.
- **Spike 3:** pipeline Python gerando octree de chunks binários a partir do HYG e carregamento por proximidade.
- **Spike 4:** tela 2D estilo WorldBox com mapa de 512×256 (um pixel por elemento) renderizado por shader, com zoom, arrastar e edição em tempo real.
- Definir nomes próprios do jogo e a bíblia de arte (paleta 3D por tipo de estrela, paleta 2D por bioma).

**Critério de saída:** os quatro spikes funcionam num notebook de referência.

**Situação: concluída e ampliada (PRs #1 a #10 e commit 0f7b0c7 na `development`).** Os quatro spikes funcionam: 109 mil estrelas a 60 FPS, voo contínuo com velocidade adaptativa, pipeline de chunks e superfície estilo WorldBox (com mapa de 1024×512 para a Terra em vez de 512×256, e em Canvas 2D em vez de shader). A Fase 0 também adiantou trabalho de outras fases, a pedido do Joab:

- da Fase 1: HUD de navegação, piloto automático, painel com busca, informações reais de planetas (GUIA, seção 4.13);
- da Fase 2: sistemas gerados para toda estrela, exoplanetas reais das vizinhas, sondas de extração com recursos finitos (seção 4.14);
- da Fase 4: Observar com troca 3D ⇄ 2D, mapa proporcional ao planeta, biomas, ferramentas de terreno e clima;
- das Fases 5 e 6: quase toda a vida nos planetas (espécies, ecossistema, civilizações, economia, guerra, diplomacia, eventos e crônica, ver REQUISITOS-VIDA.md);
- extras: modo sem placa de vídeo, resolução dinâmica, publicação no Netlify.

Ficou de fora da Fase 0: lint (só a checagem de tipos do `npm run build`) e a bíblia de arte como documento separado (as regras de arte estão nas seções 4.12 e no REQUISITOS-VIDA.md, seção 14.2).

### Fase 1: MVP de navegação

**Objetivo:** voar livremente pela vizinhança estelar real.

- Campo de estrelas HYG com streaming por chunks e cache em IndexedDB.
- Controles finais da nave, velocidade adaptativa, HUD, seleção de estrela, informações reais.
- Sistema Solar fiel (dados) com escala comprimida (visual) e órbitas animadas.
- Aproximação: estrela → sistema → órbita, com parada na distância mínima.
- Menu de ações orbital (ainda com ações de placeholder).
- Mapa estelar com busca por nome e piloto automático.
- Tela de créditos das fontes de dados.

**Critério de saída:** sair da Terra, voar até Alfa Centauri em menos de 2 minutos, entrar em órbita de Proxima b (planeta real) e ver seus dados.

**Situação: quase concluída.** O critério de saída já é atendido (Alfa Centauri em cerca de 55 s com o piloto automático; Proxima b com dados reais). Faltam: mapa estelar em vista de cima com rotas (RF-GUI-18), remapeamento de teclas (RF-NAV-01), a tela de menu e as configurações com predefinições gráficas (RF-UI-01, RF-ART-05; Salvar, Carregar e Mundo novo já existem), tela de créditos completa (RF-UI-04) e a comparação automática das capturas de tela (RNF-14; o teste de fumaça no navegador já existe).

### Fase 2: Sistemas e recursos

**Objetivo:** ter algo para fazer em cada sistema.

- Integração do NASA Exoplanet Archive no pipeline.
- Gerador procedural de sistemas (planetas, luas, anéis, cinturões) determinístico.
- Scan de corpos e perfil de recursos.
- Drones de mineração, carga, refino e inventário.
- Energia/combustível e upgrades de motor que aumentam o teto da velocidade.
- Primeiro save/load local.

**Critério de saída:** ciclo explorar → escanear → minerar → refinar funcionando em qualquer estrela.

**Situação: em parte adiantada.** Feito: gerador de sistemas determinístico (sem luas e cinturões), prospecção e extração por sondas com recursos finitos, porão. Feito também: o save local com autosave e migração (22/10/2026, RF-SAV-01 a 03) e física própria por planeta (11/11/2026, RF-SYS-02). Faltam: NASA Exoplanet Archive no pipeline, luas e cinturões, refino, limite do porão, energia/combustível e upgrades de motor.

### Fase 3: Fabricação, replicação e base secreta

**Objetivo:** o "We Are Many" de fato.

- Fábrica, receitas, fila de produção.
- Construção de nova sonda-cópia com nome e traços de personalidade.
- Ordens para cópias (explorar, minerar, construir) e comportamento autônomo básico.
- Trocar o controle entre cópias; árvore genealógica.
- Árvore tecnológica inicial (propulsão, mineração, fabricação, sensores).
- Comunicação com atraso e relés quânticos.
- **Base secreta:** fixar, mover (custo e limite por tempo), armazém, backup único e respawn com uma nave.

**Critério de saída:** o jogador cria 5 ou mais cópias que exploram e mineram sozinhas; perde todas e renasce na base com os upgrades do último backup.

**Situação: a fazer.** Só existe o botão "Construir (Fase 3)" desativado no menu de órbita.

### Fase 4: Superfície 2D e terraformação básica

**Objetivo:** a segunda metade do jogo.

- Ação "Observar" com transição 3D ⇄ 2D e descarga de memória.
- Tela no estilo WorldBox: barra de poderes, câmera com zoom e arrastar, um pixel por elemento.
- Geração do mapa 2D a partir dos parâmetros do planeta, com tamanho proporcional ao raio.
- Biomas, camadas de visualização.
- Ferramentas de terraformação iniciais (relevo, água, impacto de cometa, semear vida simples).
- Simulação climática simplificada (temperatura, umidade, nível do mar) em worker.
- Persistência do planeta como diff.

**Critério de saída:** pegar um planeta árido, terraformar e vê-lo mudar de bioma ao longo do tempo, voltar ao 3D e encontrar o planeta alterado.

**Situação: em grande parte adiantada na Fase 0.** Feito: Observar e a descida contínua do 3D ao mapa 2D (RF-SUP-16), tela estilo WorldBox, mapa proporcional, biomas, ferramentas de terreno, clima e eventos, temperatura, estações e vento por planeta, e o planeta alterado continua igual ao voltar, também depois de carregar o save, com a esfera mostrando as ruas e casas. Faltam: camadas do mapa inteiro para o jogador (hoje há vistas de depuração), simulação climática global que evolui com o tempo (RF-SUP-07), gigantes gasosos com luas (RF-SUP-14), custo das ferramentas e persistência como diff no save.

### Fase 5: Espécies e colonização

**Objetivo:** vida e consequências.

- Espécies nativas geradas (flora, fauna, uma espécie inteligente primitiva em planetas raros).
- Ecossistema simplificado (populações, cadeia alimentar, migração).
- Ferramentas de gestão: proteger, realocar, controlar populações, introduzir espécies de outro planeta.
- Espécies primitivas com aldeias e evolução tecnológica; intervenção discreta.
- Naves de transporte de colonos humanos e colônias.
- Eventos naturais.

**Critério de saída:** acompanhar uma espécie primitiva por várias gerações, com intervenções do jogador mudando seu destino.

**Situação: em grande parte adiantada na Fase 0.** Feito: espécies nativas raras, ecossistema com cadeia alimentar e natalidade controlada, espécies primitivas com aldeias, eras e intervenção (soltar, alimentar; ensinar foi retirado da interface em 24/10/2026), eventos naturais. Feito depois: levar espécies entre planetas com custo (Coletar), planetas não olhados postos em dia ao voltar, e a mente das pessoas pelo IAUS e a mente generativa (seção 4.16). Faltam: proteger e controlar populações com custo, doenças por contato, colonos humanos (RF-SUP-10) e o indicador de habitabilidade (RF-SUP-12). O detalhe está no REQUISITOS-VIDA.md, seções 16 a 21.

### Fase 6: Ameaças, narrativa e conteúdo

**Objetivo:** tensão e propósito.

- Sondas rivais com IA (competem por sistemas, atacam).
- Combate automático/semiautomático e defesas; destruição de naves e destroços coletáveis.
- O Enxame como ameaça crescente de longo prazo.
- Anomalias, eventos e linha narrativa com marcos.
- Tutorial completo e balanceamento.

**Critério de saída:** uma campanha solo com começo, meio e um "fim de ato" jogável do início ao fim.

**Situação: a fazer**, menos os pontos de interesse do espaço profundo (sinais, destroços), que já existem, e a parte da vida (guerra, diplomacia, crônica), já adiantada.

### Fase 7: Multiplayer cooperativo

**Objetivo:** jogar com amigos.

- Servidor autoritativo usando o `core` existente; contas, login e save na nuvem.
- Criar universo coop e convidar amigos (até 4 jogadores).
- Visibilidade de outros jogadores, troca de recursos, rede de relés compartilhada.
- Bases secretas individuais e regras de permissão sobre planetas.
- Progresso enquanto os jogadores estão fora, calculado no servidor.

**Critério de saída:** 4 jogadores no mesmo universo por várias sessões, sem inconsistências de estado.

### Fase 8: Escala e polimento

- Expansão do catálogo com GCNS e fatias do Gaia DR3 (e DR4 quando disponível).
- Fundo galáctico procedural para além do catálogo.
- Otimizações (WebGPU opcional, compressão de texturas KTX2/Basis).
- Localização adicional.
- Avaliar universo público com nascimento em posições aleatórias distantes (RF-ONL-07) e possíveis recursos pagos.

### 8.1 Backlog revisado em 06/12/2026: próximos passos

Do backlog de 20/10/2026 ficaram feitos o save local (item 1, com migração), boa parte da proteção contra regressões (item 2: teste de fumaça no navegador, impressão digital do mundo e teste de que salvar e carregar não muda o mundo), a vida fora da tela (item 3, menos as sondas) e o motor num Web Worker para o que está fora da tela (item 4, menos o planeta que está na tela). Também entraram fora da lista: física própria por planeta, descida contínua até o chão, levar espécies com custo, motivo para voltar e a mente das pessoas (seção 4.16).

A ordem abaixo segue o objetivo do jogo (seção 1.1): primeiro dar sentido ao ciclo coletar → replicar → transformar, que hoje está partido no meio. A ordem é sugestão; o Joab decide.

| Ordem | O que | Requisitos | Fase | Por que agora |
|---|---|---|---|---|
| 1 | **Ligar as duas metades:** os recursos do porão pagam as ferramentas da superfície (custo e recarga), com limite do porão e um refino simples | RF-SON-09, RF-SON-12, RF-RES-04, RF-VIDA-175, questão aberta 6 | 2 e 3 | Hoje coletar não serve para nada. É o menor passo que faz o espaço e os planetas virarem um jogo só. |
| 2 | **Fabricação e cópias:** fábrica com fila, nova sonda-cópia com nome e traços, ordens básicas (explorar, minerar), trocar de cópia e árvore genealógica | RF-FAB-01 a 07, RF-SON-08, RF-ART-01 (naves) | 3 | É o "We Are Many" de fato e ainda não começou. |
| 3 | **Pesquisa, relés e base secreta** | RF-PES, RF-COM, RF-BAS, questão aberta 1 | 3 | Completa o critério de saída da Fase 3 (perder todas as cópias e renascer na base). |
| 4 | **Fechar a Fase 1:** mapa estelar de cima com rotas, remapeamento de teclas, tela de menu, configurações e créditos | RF-GUI-18, RF-NAV-01, RF-NAV-08, RF-UI-01, RF-UI-04, RF-ART-05 | 1 | O critério de saída já é atendido; falta o acabamento, e o mapa de cima fica mais útil quando houver cópias para acompanhar. |
| 5 | **Luas, cinturões e gasosos com luas**, e NASA Exoplanet Archive no pipeline | RF-SYS-01 a 03, 05, RF-NAV-04, RF-SON-11, RF-SUP-14, tarefa C4 de [TODO-PLANETAS-E-3D.md](TODO-PLANETAS-E-3D.md) | 2 e 4 | Dá destino às cópias e mais fontes de recurso. |
| 6 | **Sondas que trabalham fora da tela** | RF-SON-10, RF-SAV-04, RF-ONL-06 | 2 | Os planetas já andam sem o jogador; as sondas ainda param. |
| 7 | **Superfície:** camadas do mapa para o jogador, clima global que evolui e limite térmico da terraformação | RF-SUP-05, 07, 15, questão aberta 8 | 4 | Fecha o critério de saída da Fase 4. |
| 8 | **Vida, o que falta:** trazer a calibração longa para as metas (poucas metrópoles, fome acima da meta, lugares que morrem cedo; [CALIBRACAO-LONGA.md](CALIBRACAO-LONGA.md)), o que está em aberto nas seções 16 e 19 a 21 do REQUISITOS-VIDA.md (caixa e falência, arte dos elementos novos, doenças, evolução, colonos humanos) e decidir o futuro da mente generativa | REQUISITOS-VIDA.md, RF-MEN-05 e 06, RF-SUP-10, 12 | 5 e 6 | A vida é a metade mais forte; o que falta é equilíbrio e a decisão sobre qual mente é o padrão. |
| 9 | **Desempenho e save:** o planeta da tela no Worker e o save como diff | RNF-VIDA-01, RNF-10, RNF-01 | 5 | Mapas de até 2048×1024 com muitos lugares vivos ainda pesam na thread principal, e o save cresce com cada planeta visitado. |
| 10 | **Ameaças e narrativa:** sondas rivais, Enxame, combate, marcos, tutorial | RF-AME, RF-GUI-19, RF-UI-03 | 6 | Dá tensão e um fim de ato à campanha. |
| 11 | **Coop** e **escala** | RF-ONL, RNF-08, 09, Fase 8 | 7 e 8 | |

---

## 9. Riscos e mitigação

| Risco | Impacto | Mitigação |
|---|---|---|
| Precisão numérica em escalas gigantes (jitter, z-fighting) | Alto | Spike na Fase 0; origem flutuante, frames aninhados e depth logarítmico desde o início. |
| Escopo enorme (dois jogos em um: 4X espacial + god game) | Alto | Fases com critério de saída jogável; superfície 2D só depois do loop espacial estar divertido. |
| Velocidade adaptativa desconfortável (enjoo, perda de referência) | Médio | Efeitos visuais de velocidade (streaks de estrelas), desaceleração suave, testes cedo no Spike 2. |
| Universo real é "vazio" e repetitivo | Médio | Conteúdo procedural rico, anomalias, eventos, e foco em sistemas com dados reais interessantes. |
| Volume do Gaia | Médio | Começar com HYG; Gaia só em fatias e LOD por brilho. |
| Mapas 2D grandes (super-Terras) pesados | Médio | Teto técnico de tamanho, simulação em worker, renderização do mapa inteiro como textura. |
| Simulação de ecossistema pesada no navegador | Médio | Rodar em worker, com tick reduzido e simplificação estatística em vez de agentes individuais em larga escala. |
| Transição 3D/2D com vazamento de memória | Médio | Rotina de `dispose` testada e medição de memória em CI (Playwright + métricas). |
| Propriedade intelectual da obra original | Alto | Termos genéricos permitidos; nomes específicos da obra proibidos. |
| Custo de servidor no coop | Baixo | Grupos pequenos, simulação por eventos, dados estáticos em CDN. |
| Perder algo já implementado numa mudança (regressão) | Alto | Regra de preservação (seção 0), registro de remoções (seção 13), testes do núcleo e teste automático de captura de tela (RNF-14). |
| Perder o progresso ao fechar a aba (save local feito em 22/10/2026) | Alto | Save e autosave como primeiro item do backlog (RF-SAV, seção 8.1). |
| Custo da publicação (créditos do Netlify) | Baixo | Só a `main` compila; mudanças acumuladas na `development` (RNF-16). |

---

## 10. Questões em aberto

1. **Backup para o respawn:** escolher entre
   - **(A) Backup manual com agendamento:** o jogador envia o backup para a base quando quer ou programa envios automáticos (por exemplo, a cada X minutos). Dá uma decisão a mais ao jogador e um risco real ao explorar.
   - **(B) Sincronização automática:** a base sempre tem o estado mais recente das naves. Mais simples e sem frustração.
   - **Sugestão:** um meio-termo entre os dois. A sincronização é automática (B), mas só acontece enquanto a nave está ligada à base pela rede de relés de comunicação. Fora da rede, vale o último backup recebido. Isso reaproveita a mecânica de comunicação, mantém um backup único e dá motivo para expandir a rede, sem exigir que o jogador lembre de enviar backups.
2. **Custo e limite para mover a base:** valores iniciais para balancear (sugestão: grande quantidade de recursos raros e uma mudança a cada 24 horas de jogo).
3. **Nomes próprios:** nome da rede de comunicação, da facção hostil (o nome provisório é "Enxame"), da primeira espécie primitiva de destaque e da própria base secreta.
4. **Fator de compressão dos sistemas:** escala logarítmica ou fator fixo? A decisão sai do Spike 2, testando as duas.
5. **Universo público:** confirmar, mais adiante, se vale a pena além do coop por convite.
6. **Custo das ferramentas do 2D:** sair dos recursos que as sondas trazem (RF-SON-12), da energia da nave ou de uma recarga por tempo? (Também no REQUISITOS-VIDA.md, seção 17.)
7. **Ordem do backlog** (seção 8.1): a sugestão de 20/10/2026 era começar pelo save, que já foi feito. A de 06/12/2026 é ligar as duas metades (os recursos pagam as ferramentas) e depois começar a replicação.
8. **Limite térmico da terraformação** (RF-SUP-15): resfriar e aquecer devem continuar limitados por tile (−150 a +400 K), passar a depender da temperatura base do planeta, ou só ser vencidos por mudanças globais (espelhos orbitais, atmosfera, cometas)? Sugestão: manter o limite por tile como "ajuste local" e exigir ações globais, pagas e lentas, para mover a temperatura média; mostrar sempre o limite na interface.

---

## 11. Glossário

| Termo | Significado |
|---|---|
| Chunk | Bloco de dados de uma região do espaço, carregado e descarregado sob demanda. |
| Octree | Estrutura que divide o espaço em cubos, cada um subdividido em 8, usada para indexar chunks. |
| LOD | Nível de detalhe: menos detalhe para o que está longe. |
| Origem flutuante | Técnica que mantém a câmera perto da origem numérica para evitar erros de precisão. |
| Paralaxe | Deslocamento aparente de uma estrela usado para medir sua distância. |
| Magnitude | Medida de brilho; quanto menor o número, mais brilhante. |
| Diff | Registro apenas do que mudou em relação ao estado gerado proceduralmente. |
| TAP/ADQL | Protocolo e linguagem de consulta padrão de arquivos astronômicos (similar a SQL). |
| Cópia | Nova sonda criada por replicação do jogador, com personalidade levemente diferente. |
| GUIA | Gerenciador Unificado de Inteligência e Astronavegação: o assistente de bordo (radar, alvos, piloto automático, sugestões, varredura, diário). |
| Sonda de extração | Pequena nave lançada pela nave do jogador para prospectar e extrair recursos de um corpo e voltar com a carga. |
| Ponto de interesse | Algo para visitar no espaço profundo (nebulosa, planeta errante, cometa interestelar, destroço, sinal, anã marrom), gerado pela célula do espaço. |
| `development` | Branch onde entram todos os PRs; só o PR da `development` para a `main` publica o jogo. |

---

### Fontes de dados citadas

- HYG Database: github.com/astronexus/HYG-Database
- ESA Gaia Archive: gea.esac.esa.int/archive
- NASA Exoplanet Archive: exoplanetarchive.ipac.caltech.edu
- Exoplanet.eu: exoplanet.eu · Open Exoplanet Catalogue: github.com/OpenExoplanetCatalogue
- JPL Horizons: ssd.jpl.nasa.gov/horizons
- SIMBAD: simbad.cds.unistra.fr
- Solar System Scope Textures: solarsystemscope.com/textures

---

## 12. Registro de decisões

| Data | Decisão |
|---|---|
| 19/10/2026 | Tempo de viagem: nada de horas reais. Posições reais das estrelas, com velocidade adaptativa e sistemas em escala comprimida, para que o próximo ponto de interesse fique sempre a poucos minutos. |
| 19/10/2026 | Plataforma PC; controles WASD + mouse para mirar, Espaço sobe, Shift desce. |
| 19/10/2026 | Arte 3D simples e bela, leve. Arte 2D simples, praticamente igual ao WorldBox (um pixel por elemento), com tamanho do mapa proporcional ao planeta. |
| 19/10/2026 | Naves podem ser destruídas. Base secreta privada, posicionável, móvel com custo alto e limite por tempo; respawn com uma nave a partir de um backup único (regra exata do backup em aberto). |
| 19/10/2026 | Sem monetização por enquanto; recursos pagos podem ser avaliados no futuro. |
| 19/10/2026 | Solo como modo principal, coop opcional. Universo público com nascimento em pontos distantes fica para avaliar depois. |
| 19/10/2026 | Termos genéricos (motor, propulsor, espécie primitiva) liberados; nomes específicos da obra (Deltanos, Bobiverse, Bob etc.) proibidos. |
| 19/10/2026 | O jogo deve ser leve para PCs modestos: medido na Fase 0 (2,2 MB de download, 9 a 17 MB de memória, 2 a 3 ms por quadro) e resolução dinâmica. |
| 19/10/2026 | Pilotagem mais fluida: inércia, A/D fazem curva inclinando a nave (no lugar do deslocamento lateral), turbo com energia que recarrega (Tab). |
| 19/10/2026 | Mapas 2D maiores (Terra 1024×512) para caber mais coisa e ver cada espécie como um pixel. |
| 19/10/2026 | Vida nativa fora da Terra é rara: 25% dos planetas favoráveis só com vegetação, 8% com animais e 1 em 10 destes com inteligentes (o 1% inicial foi considerado raro demais). |
| 19/10/2026 | O jogo não pode exigir placa de vídeo: renderizador por software em Canvas 2D quando não há WebGL. |
| 19/10/2026 | Vida nos planetas detalhada em [REQUISITOS-VIDA.md](REQUISITOS-VIDA.md): vida nativa rara em três níveis (25% vegetação, 8% animais, 1 em 10 destes inteligente), assentamentos com níveis, áreas, ruas e reinos, arte 16 bits. |
| 20/10/2026 | Navegação revista: velocidade direcional (só freia para o que está à frente), ganho 0,4, cruzeiro e passo de simulação maior para PCs lentos. |
| 20/10/2026 | Assistente de navegação com nome próprio, **GUIA**, em vez do nome do livro: radar, alvos, piloto automático, sugestões, varredura, marcadores e diário (seção 4.13). |
| 20/10/2026 | Toda estrela tem sistema planetário gerado pelo id; vizinhas com exoplanetas confirmados usam os reais. Pontos de interesse procedurais no espaço profundo e cometas visitantes garantem algo interessante sempre por perto. |
| 20/10/2026 | Sondas de extração adiantadas da Fase 2: planetas rochosos, anéis, cometas e destroços, com recursos finitos por corpo (seção 4.14). |
| 20/10/2026 | Publicação: a Vercel não funcionou para o Joab e o GitHub Pages também não; o jogo é publicado no Netlify. |
| 20/10/2026 | Para poupar créditos do Netlify, só a `main` é publicada. Todo PR vai para a branch `development`; o Joab testa localmente e abre o PR da `development` para a `main` (RNF-16). |
| 20/10/2026 | A superfície 2D não usa placa de vídeo: desenha sempre em Canvas 2D, com arte detalhada só no zoom bem próximo e textura mais leve (RNF-15). |
| 20/10/2026 | **Regra de preservação:** nada é removido sem necessidade ou pedido, e toda remoção é registrada com o motivo (seção 0 e seção 13). Os documentos ganharam a coluna Situação e o backlog revisado (seção 8.1). |

---
| 22/10/2026 | Joab pediu salvar o progresso no navegador, de forma simples. Escolhido o IndexedDB em vez do localStorage porque o mapa de um planeta (arrays tipados de até 2048×1024) passa de 20 MB, muito acima da cota do localStorage (~5 MB). O localStorage ficou fora. |
| 24/10/2026 | Progressão tecnológica reformulada (Opção 1): sem temporizador artificial de séculos nem trava rígida de pontos; o avanço é orgânico e segue a sequência física dos materiais (ferramentas iniciais de pedra e madeira → cerâmica e fornos → fundição de cobre, estanho ou bronze → siderurgia do ferro → aço com carvão e alvenaria → vapor), a divisão do trabalho pelas necessidades e a experimentação individual de moradores no ofício (cada NPC tem aptidão/curiosidade própria, descobre uma técnica trabalhando com o recurso e a ensina aos poucos para a aldeia; se morrer antes de ensinar, a descoberta se perde). |
| 24/10/2026 | A ferramenta "📜 Ensinar" na aba Civilização foi retirada da interface por enquanto a pedido do Joab, por ser vaga demais, ficando para ser repensada no futuro. |
| 27/10/2026 | Continuação da progressão orgânica (RF-VIDA-419 a 421): a ficha mostra quem está ensinando uma técnica; a morte ou partida do sábio abala a aldeia e, com o ensino adiantado, um aprendiz guarda parte; quem tem mais jeito para o ofício que falta muda primeiro; caravanas levam amostras que inspiram os artesãos do destino. Limites (60%, 30%, 2,5×, 10 anos) são padrão proposto, não decisão do Joab. |
| 05/11/2026 | Pouso em 3D liberado: o pilar "Escala contínua" passa a dizer que o 3D e o 2D mostram o mesmo mapa e trocam por altitude, com fusão; o RF-SUP-02 descarta o 3D depois da fusão; o pouso 3D sai de *Won't* e vai para *Could*. Os planetas continuam com 100× o raio real (`PLANET_SCALE`). |
| 05/11/2026 | Pouso em 3D feito (RF-SUP-16). Três escolhas fora do que a decisão acima previa: o pouso sozinho também pede o motor ligado, para a nave parada poder olhar o chão de perto; a volta pelo zoom nasce na altitude do zoom (até 2,9 raios, para continuar em órbita), e não a 0,05 raio, ou o gesto de afastar viraria um salto para dentro; o nivelamento perto do chão só desfaz a rolagem, para a nave conseguir apontar para baixo. |
| 05/11/2026 | O tempo passa nos planetas que não estão sendo olhados: ao voltar, o motor põe em dia os anos perdidos, com teto de 200 anos e 5 s de máquina; o que passar disso vira uma nota na crônica. |
| 05/11/2026 | Levar uma espécie a outro planeta custa carga, coletada na superfície de origem e levada no porão. Fora da faixa de temperatura ela morre, e a ficha diz por quê. A Terra inicial continua de graça. |
| 06/12/2026 | Revisão do documento contra a `development` (PR #60), a pedido do Joab. A visão ganhou o objetivo do jogador (seção 1.1: espalhar a linhagem e a vida pela galáxia, sem vitória obrigatória) e o retrato de onde o jogo está (seção 1.2); o passo 4 do ciclo virou "Transformar e cultivar"; entrou o pilar "Mundos que vivem sozinhos" e a seção 4.16 (mente das pessoas). Nada foi removido. O backlog (seção 8.1) passa a pôr a ligação entre as metades e a replicação à frente do resto. |

## 13. Registro de remoções

Tudo o que saiu do jogo ou dos documentos, com o motivo (regra da seção 0.1). Vale para os dois documentos de requisitos e para o código. Uma linha nova entra no mesmo PR que faz a remoção.

As linhas de 19/10 e 20/10/2026 foram levantadas na revisão de 20/10/2026, a partir do histórico de pedidos e dos commits.

| Data | O que saiu | Motivo | Pedido por | O que ficou no lugar |
|---|---|---|---|---|
| 31/10/2026 | Cache anual de `uid` para índice que `indexOfUid` usava (refeito uma vez por ano, com o ano em `uidYear`) | O cache não via quem nasceu ou desembarcou no ano: o ofício do pai, o cônjuge no nascimento, o luto e as jornadas perdiam essas pessoas até o ano virar | Tarefa de padrões do motor (Game Programming Patterns) | O índice `uid` -> índice exato (`uidIndex`), mantido por `spawn`, `kill` e `restore`; o campo `uidYear` sai (saves antigos são refeitos em `fixAfterLoad`) |
| 31/10/2026 | Passo da simulação da superfície que mudava com a velocidade (0,1 s em 1x, 0,2 s em 2x, 0,25 s em 5x; `SurfaceMode.ts`) | A mesma semente dava mundos diferentes em cada velocidade, e o jogo não rodava a simulação que a calibração mede | Tarefa de padrões (Game Programming Patterns) | Passo fixo de 0,25 s, o `dt` de `src/sim/calibrate.ts`, com teto de 3 passos por quadro e o desenho interpolado entre os passos (`SimDriver.ts`) |
| 31/10/2026 | Reclassificação do bioma pela tela a cada tile avisado (`onTileChanged` no `SurfaceMode.ts`) | A tela escrevia estado da simulação dentro do passo, e o jogo divergia da calibração (que roda sem tela) | Tarefa de padrões (Game Programming Patterns) | O motor reclassifica onde muda o terreno (vegetação, pincéis e comandos em `src/sim/api/commands.ts`); a tela só marca o tile para repintar. O sobrepastoreio em volta dos currais (`updateHerd`, em `src/sim/eco/people/herds.ts`) também reclassifica o bioma antes de avisar (antes: não reclassificava, e a cor do tile só acompanhava quando a vegetação passava por ali) |
| 31/10/2026 | Ordem fixa do Esc (lista, janela do assentamento, janela, ajuda, destaque, ficha, ferramenta) | Com duas camadas abertas, o Esc às vezes fechava a de baixo | Tarefa de padrões (Game Programming Patterns) | Pilha de sobreposições: o Esc fecha a última que abriu, depois guarda a ferramenta e, de mão vazia, volta à órbita (`overlays.ts`, RF-VIDA-349b) |
| 24/10/2026 | Temporizador fixo de séculos por era (`ERA_YEARS = [300, 350, 450, 550]`) e trava tripla rígida (`ERA_POINTS` + exigência simultânea de cobre e estanho para sair da Pedra) | Os povos ficavam presos em `0,99` na Idade da Pedra e nunca mudavam de era | Joab | Evolução orgânica por sequência física de materiais (17 técnicas encadeadas), trabalho no ofício e descoberta individual com ensino gradual à aldeia (RF-VIDA-73, 270, 271) |
| 24/10/2026 | Botão "📜 Ensinar" na barra da aba Civilização (`SurfaceMode.ts`, RF-VIDA-75 e 141) | Habilidade vaga demais; ensinar tudo de forma descontrolada não é interessante agora | Joab | Retirado da interface para ser repensado futuramente (métodos `teach` e `teachVillage` preservados em `Ecosystem` para testes) |
| 19/10/2026 | A/D deslocando a nave para os lados (RF-NAV-01) | Deixar o voo mais interessante, com curvas e inclinação | Joab | A/D fazem curva inclinando a nave; Q/E giram |
| 19/10/2026 | Exigência de WebGL para abrir o jogo | Nem todo PC tem placa de vídeo liberada | Joab | Renderizador por software em Canvas 2D (RF-NAV-16) |
| 19/10/2026 | Vida nativa em 1% dos planetas favoráveis | Raro demais para a diversão | Joab | Três níveis: 25% vegetação, 8% animais, 1 em 10 destes inteligente (RF-VIDA-02) |
| 19/10/2026 | Tamanhos de mapa 2D da versão 0.2 (Terra 512×256) | Caber mais coisa e ver as espécies | Joab | Terra 1024×512, teto 2048×1024 (RF-SUP-13) |
| 21/10/2026 | Reaproveitamento automático dos recursos (RF-VIDA-368): entulho de volta ao estoque (`SALVAGE`), excedente vendido por ouro (`SURPLUS_SALE`), estoque abandonado ao vizinho (`ABANDON_RECOVER`) e material tirado do mapa ao assentamento mais perto (`HAUL_FROM_MAP`) | Recursos não podem se transferir sozinhos; a economia tem que pesar | Joab | O que sobra ou é abandonado se perde; só o saque, as carroças do reino e o comércio levam bens (RF-VIDA-376) |
| 21/10/2026 | Cercas, estacas, paliçadas e muralhas de defesa em volta de vilas e cidades (RF-VIDA-106, 250), com os sprites `palisade`, `wall` e `gate` | Não têm função no jogo e poluem o mapa | Joab | A defesa na guerra segue pelos soldados e pela fortaleza da praça (RF-VIDA-242); a muralha como força na defesa volta só se tiver efeito de jogo |
| 20/10/2026 | Publicação no GitHub Pages (workflow e base `/We-Are-Many/` do Vite) | Não funcionou para o Joab | Joab | Netlify (RNF-16). O `vercel.json` continua no repositório como alternativa |
| 20/10/2026 | Ruas em cruz (decisão de 19/10/2026) e grade quadrada de ruas e casas | Traçado rígido demais | Joab | Ruas orgânicas que serpenteiam a partir da praça (RF-VIDA-101) |
| 20/10/2026 | Ferramenta já selecionada ao entrar na superfície | Evitar alterar o mapa sem querer | Joab | Mão vazia (RF-VIDA-150b) |
| 20/10/2026 | Soltar um grupo de criaturas por clique, e inteligentes já chegando com uma tribo | O jogador quer colocar uma criatura por vez | Joab | Uma criatura por clique; o inteligente chega sozinho e decide onde viver (RF-VIDA-140 e 141) |
| 20/10/2026 | Solitário fundando aldeia em qualquer lugar | A aldeia sumia porque ele morria de fome | Joab (defeito relatado) | Funda só onde dá para viver sozinho (RF-VIDA-141) |
| 20/10/2026 | Ruínas que ficavam para sempre | Pedido para reaproveitar ou limpar | Joab | Ruínas somem em três etapas ou são reocupadas (RF-VIDA-108) |
| 20/10/2026 | Peixe ganhando energia sem limite na água, e teto fixo que segurava o peixe sempre no máximo | Desequilíbrio: peixe nunca caía e outras espécies sumiam | Joab | Plâncton implícito e natalidade logística (RF-VIDA-20, 37) |
| 20/10/2026 | Superfície 2D desenhada com three.js e WebGL (proposta da seção 6.1 e Spike 4) | O 2D não deve depender de placa de vídeo | Joab | Canvas 2D próprio (RNF-15) |
| 20/10/2026 | Textura granulada do chão (grama, areia, ruas de terra) | Exagerada e pesada | Joab | Só manchas suaves no chão, com 8 pixels de arte por tile (a escala das casas e criaturas), no zoom bem próximo; árvores, pedras e trigo mantêm a arte original de 16 pixels (RNF-VIDA-07) |
| 20/10/2026 | Nas cidades que passavam da Idade da Pedra, a fogueira da praça virava fortaleza ou poço (parecia que as fogueiras tinham sumido) | Não foi removido: com as eras mais lentas, roças e fogueiras apareciam tarde | Joab (defeito relatado) | Fogueira animada em todo assentamento da Idade da Pedra e roças desde o fim dela (RF-VIDA-100, 164) |
| 20/10/2026 | Estrada traçada na hora entre colônia e origem, entre reinos que se unem e até o reino protetor de uma vassala | Estradas grosseiras e desnecessárias, que enfeavam o mapa | Joab | Estrada só dentro do reino, até 40 tiles, quando os dois assentamentos já têm gente (RF-VIDA-190b) |
| 20/10/2026 | Planta de ruas do nível aberta inteira de uma vez | As ruas apareciam em bloco | Joab | Ruas abertas trecho a trecho conforme faltam lotes (RF-VIDA-207) |
| 20/10/2026 | Estoque único do reino guardado na capital (RF-VIDA-124), com limite de armazém de 200 + 20 por habitante, e a fusão dos estoques quando dois reinos se unem | Cada assentamento tem o seu estoque, e é a falta num e a sobra no outro que faz o comércio acontecer | Joab | Estoque próprio de cada assentamento com teto por recurso, carroças dentro do reino e comércio entre reinos (RF-VIDA-212 e 218) |
| 20/10/2026 | Seção "Situação em 20/10/2026" abaixo da tabela de navegação (4.1) | O conteúdo passou para a nova coluna Situação da própria tabela | Revisão da documentação | Coluna Situação em RF-NAV-08, 09 e 11 |
