# Laboratório da Vida

Documento técnico · 06/12/2026

O laboratório mede a mente das pessoas num cenário controlado, sem tela, para que cada mudança na mente seja comparada com a de antes por números, e não por impressão. Ele só lê o mundo: nada dele entra no jogo nem no build. Esta é a primeira parte do plano "NPCs: avaliação da mente e proposta do Laboratório da Vida": o laboratório e a linha de base, sem mudar a mente.

O laboratório mede só a **mente generativa**, que é a base da mente única. A mente da aldeia não é medida aqui.

## Como rodar

| O quê | Comando |
| --- | --- |
| A linha de base, nas sementes de prova | `npm run lab` (cerca de 40 min num núcleo), ou em 4 partes paralelas: `PARTE=0..3 TOTAL=4 npm run lab` e depois `JUNTAR=1 TOTAL=4 npm run lab` (cerca de 12 min) |
| Gravar a linha de base | `GRAVAR=1 npm run lab` (escreve `docs/lab/linha-de-base.json` e `.md`) |
| Uma variante, comparada com a linha de base | `VARIANTE=ano-2-dias npm run lab` |
| Rápido, enquanto mexe | `SEMENTES=treino ANOS=10 GENTE=10 TRACOS=kindness,sociability CENARIOS=vale npm run lab` (`TRACOS=nenhum` pula os gêmeos) |
| Com a câmera em cima do grupo (detalhe de perto) | `PERTO=1 npm run lab` |
| Varredura de parâmetros (cada número pela metade e em dobro) | `npm run lab:varredura`, ou em 4 partes paralelas com `PARTE=0..3 TOTAL=4` e depois `JUNTAR=1 TOTAL=4` (cerca de 15 min em 4 núcleos) |
| Grade do tempo (dias por ano × gasto do corpo × comida) | `GRADE=tempo npm run lab:varredura` (as mesmas partes) |
| Grade do longe (pensar menos longe da tela) | `GRADE=longe npm run lab:varredura` |
| Grade da gente (quantos começam, intervalo entre filhos, energia para conceber, gravidez) | `GRADE=gente npm run lab:varredura`; `SO='1 dia: base;1 dia: 12 pessoas'` roda só essas |
| Grade do perigo (conhecer o ato, susto, saliência, risco no corte; cada um desligado sozinho) | `GRADE=perigo npm run lab:varredura` |
| Grade do custo (pensar menos longe, olhar o bicho menos vezes, menos opções) | `GRADE=custo npm run lab:varredura` |
| Perfil de custo (onde vai o tempo, e a impressão digital da corrida) | `npm run lab:perfil` (`PERFIL=0` só mede); o .cpuprofile abre no Chrome DevTools |
| Testes das contas | `npx vitest run src/lab` |

Sem `GRAVAR`, o relatório vai para `lab-resultados/<variante>.md` e `.json`, fora do git. No PowerShell, defina as variáveis com `$env:VARIANTE="ano-2-dias"` antes do comando.

## O que tem

Tudo fica em `src/lab`.

| Arquivo | O que é |
| --- | --- |
| `cenarios.ts` | Monta um mundo da Terra (fauna nativa, modelo generativo ligado, nenhuma vila) e põe um grupo num lugar bom para viver, escolhido pela semente |
| `arquetipos.ts` | Os nove arquétipos e a expectativa de cada traço (que verbos um traço alto deveria fazer mais ou menos) |
| `medir.ts` | Roda o mundo e anota, a cada passo de 0,25 s, o que cada adulto faz e sente |
| `experimentos.ts` | Os três experimentos, as contas, as sementes de treino e de prova e as variantes |
| `relatorio.ts` | O relatório em Markdown, sozinho ou comparado com a linha de base |
| `lab.calib.ts` | O comando `npm run lab` |

### Cenários

| Cenário | O que muda | O que testa |
| --- | --- | --- |
| Vale farto | Mato 30% mais denso num raio de 22 tiles | Com o corpo satisfeito, sobra espaço para a personalidade aparecer? |
| Seca | Mato 55% mais ralo num raio de 30 tiles | Quem divide, quem toma, quem sai, quem morre |
| Encontro | Metade do grupo a uns 20 tiles da outra metade | Amizade, briga e troca entre desconhecidos |
| Predador | Três do maior predador do planeta a 8 tiles do grupo | Medo, coragem, proteção dos filhos |

A ilha (atravessar água) ficou para depois: achar uma ilha boa em cada semente pede um gerador de lugar próprio.

### Experimentos

- **Viver**: cada cenário com 16 pessoas de traços sorteados como no jogo.
- **Gêmeos**: o mesmo povo, no mesmo lugar e com a mesma semente, com um traço em +8 em todos ou em −8 em todos. Mede o efeito de cada traço nos verbos que ele deveria mover (d de Cohen; 0,2 pequeno, 0,5 médio, 0,8 grande).
- **Arquétipos**: os nove arquétipos, dois de cada, no mesmo vale. O laboratório tenta adivinhar o arquétipo de cada pessoa só pelo que ela fez (centroide mais perto, sem contar a própria pessoa). O acaso é 11%.

### Métricas

| Grupo | Métricas |
| --- | --- |
| Personalidade aparece | Acerto ao adivinhar o arquétipo; correlação entre distância de personalidade e de comportamento; efeito de cada traço nos gêmeos |
| Tempo vivido | Tempo com o corpo satisfeito; satisfeito e entediado; tempo livre (fora de comer, beber, dormir, descansar e abrigar); tempo andando; atos e atos livres por ano |
| Autonomia | Duração média de um ato; variedade do que faz (entropia dos verbos) |
| Inteligência | Surpresa (esperado contra real) no começo e no fim; crenças aprendidas; primeiras vezes |
| Viver bem | Sobreviventes; gente no fim; nascidos; mortes de fome e por predador |
| Coletivo | Tempo em atos sociais; dar e bater; laços bons; maior agrupamento e quem segue alguém; abrigos, comida guardada e plantas |
| Custo | ms de máquina por ano simulado |

### Como não se enganar

- **Sementes de treino (11 a 15) e de prova (42, 7, 3).** A busca de ajustes só deve olhar as de treino; a linha de base e o relatório final usam as de prova.
- **Várias metas.** O relatório não junta tudo numa nota. Cada métrica diz qual lado é melhor, ou se é só observação.
- **Ruído.** Cada número sai com a média e o desvio entre as sementes. Na comparação, ▲ e ▼ só aparecem quando a diferença passa de duas vezes o erro padrão.

## Variantes

Uma variante é um conjunto de ajustes nos números do modelo (`GEN`) e na duração do ano, em `VARIANTES` (`experimentos.ts`). O laboratório troca os números durante a corrida e devolve tudo como estava depois.

| Variante | O que é |
| --- | --- |
| `base` | A mente como está na `development` |
| `ano-2-dias` | Dois dias vividos por ano, com o mato rebrotando nos mesmos dias |
| `mente-antiga` | A mente de antes do ano longo: ano de 12 s, `ritmo` 4, `bocado` 0,3, mato em 18 anos, sem o alívio do outro |

O ano de cada corrida é o do mundo generativo no jogo (`GEN.dia × GEN.diasPorAno`), a menos que a variante diga outro.

### Os botões da personalidade

Para a varredura poder mexer no peso da personalidade, quatro números saíram do código para `GEN` (`src/sim/generativa/tipos.ts`). Com os valores de hoje a mente é a mesma.

| Número | Hoje | O que faz |
| --- | --- | --- |
| `jeito` | 1 | Multiplica a força do traço de cada verbo (a consideração "jeito") |
| `tracoNec` | 1 | Multiplica o quanto os traços mudam o peso das necessidades |
| `janela` | 0,85 | Entram no sorteio as ideias que valem pelo menos isto da melhor |
| `topN` | 3 | Quantas ideias, no máximo, entram no sorteio |

A primeira varredura está em `docs/lab/varredura-2026-12-06.md`; a grade do tempo, em `docs/lab/grade-tempo-2026-12-06.md`; a comparação da mente nova com a antiga, em `docs/lab/comparacao-2026-12-06.md`.

Depois, para o ano longo e o alívio do outro, entraram também `diasPorAno`, `empatia` e `atoLongo` (ver docs/MENTE-GENERATIVA.md).

## Limites conhecidos

- Os gêmeos mudam o traço de todo o povo de uma vez, então medem o traço junto com o que ele faz ao grupo.
- A expectativa de cada traço (`EXPECTATIVA`) é uma hipótese. Se a mente mudar o que um verbo significa, ela precisa ser revista.
- O detalhe de longe é o padrão (como quase todo o mundo, quase todo o tempo). `PERTO=1` mede o detalhe de perto, que custa mais.
