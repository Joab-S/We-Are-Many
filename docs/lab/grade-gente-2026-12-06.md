# Menos gente e filho mais caro (2026-12-06)

Pergunta: começar com menos gente e deixar o filho mais caro (intervalo entre filhos, mais energia para conceber,
gravidez mais longa) deixa o mundo menos lotado e mais barato sem piorar a vida? E ajuda o ano de 2 dias?

`GRADE=gente npm run lab:varredura`, vale, 20 anos, sem ninguém olhando.

## Primeira rodada (3 sementes de treino, ano de 1 e de 2 dias)

| Variante | Dias vividos em 20 anos | Sobrevivem | Gente fim/posta | Nascidos | Fome | Predador | Satisfeito | Satisfeito e entediado | Atos livres/ano | Social | Laços bons | ms/ano | ms por s de jogo |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 dia: base | 20 | 88% | 3,77 | 50,3 | 4,3 | 4,3 | 22% | 10,6% | 9,4 | 18,8% | 0,95 | 643 | 10,7 |
| 2 dias: base | 40 | 69% | 4,19 | 64,7 | 14,0 | 15,7 | 22% | 12,7% | 18,7 | 18,5% | 0,47 | 1310 | 10,9 |
| 1 dia: 8 pessoas | 20 | 92% | 4,75 | 28,7 | 2,3 | 3,3 | 23% | 11,5% | 8,9 | 17,7% | 1,00 | 428 | 7,1 |
| 2 dias: 8 pessoas | 40 | 67% | 3,42 | 25,3 | 6,7 | 7,7 | 21% | 14,6% | 18,2 | 16,2% | 0,25 | 663 | 5,5 |
| 1 dia: 10 pessoas | 20 | 83% | 3,97 | 30,3 | 1,3 | 3,0 | 24% | 12,2% | 9,0 | 16,8% | 1,09 | 367 | 6,1 |
| 2 dias: 10 pessoas | 40 | 70% | 3,50 | 31,3 | 5,3 | 10,0 | 24% | 13,7% | 17,7 | 16,9% | 0,47 | 608 | 5,1 |
| 1 dia: intervalo 3 | 20 | 79% | 3,17 | 35,7 | 6,0 | 2,3 | 27% | 11,7% | 9,0 | 16,5% | 0,68 | 439 | 7,3 |
| 2 dias: intervalo 3 | 40 | 60% | 2,83 | 40,7 | 14,0 | 15,3 | 25% | 12,7% | 17,9 | 16,1% | 0,29 | 930 | 7,7 |
| 1 dia: intervalo 5 | 20 | 88% | 2,58 | 28,0 | 3,3 | 4,3 | 30% | 13,0% | 9,0 | 15,4% | 0,59 | 415 | 6,9 |
| 2 dias: intervalo 5 | 40 | 63% | 1,71 | 27,0 | 10,0 | 17,3 | 26% | 13,5% | 17,8 | 14,8% | 0,16 | 699 | 5,8 |
| 1 dia: conceber 0,75 | 20 | 85% | 3,71 | 45,7 | 4,7 | 4,7 | 22% | 10,3% | 9,3 | 16,4% | 1,05 | 540 | 9,0 |
| 2 dias: conceber 0,75 | 40 | 65% | 2,42 | 41,0 | 9,0 | 15,3 | 23% | 12,4% | 17,9 | 16,2% | 0,40 | 874 | 7,3 |
| 1 dia: conceber 0,85 | 20 | 79% | 2,79 | 33,3 | 5,0 | 4,7 | 24% | 10,8% | 9,3 | 14,8% | 0,74 | 452 | 7,5 |
| 2 dias: conceber 0,85 | 40 | 56% | 2,17 | 41,7 | 9,3 | 21,3 | 20% | 12,3% | 17,5 | 14,1% | 0,53 | 811 | 6,8 |
| 1 dia: gestação 1,5 | 20 | 83% | 3,46 | 43,7 | 3,0 | 4,0 | 25% | 10,9% | 9,2 | 18,1% | 0,85 | 516 | 8,6 |
| 2 dias: gestação 1,5 | 40 | 50% | 2,25 | 41,3 | 11,0 | 17,3 | 24% | 12,1% | 17,7 | 15,6% | 0,20 | 833 | 6,9 |
| 1 dia: 10 pessoas, intervalo 3, conceber 0,75 | 20 | 80% | 2,57 | 19,0 | 2,0 | 4,3 | 25% | 10,9% | 8,4 | 13,3% | 0,51 | 311 | 5,2 |
| 2 dias: 10 pessoas, intervalo 3, conceber 0,75 | 40 | 47% | 2,10 | 18,3 | 3,3 | 12,7 | 30% | 16,6% | 18,2 | 15,3% | 0,29 | 402 | 3,3 |
| 1 dia: 10 pessoas, intervalo 3, conceber 0,75, gestação 1,5 | 20 | 83% | 2,77 | 16,0 | 2,0 | 3,3 | 28% | 12,6% | 8,5 | 12,2% | 0,51 | 275 | 4,6 |
| 2 dias: 10 pessoas, intervalo 3, conceber 0,75, gestação 1,5 | 40 | 37% | 1,27 | 15,0 | 7,0 | 15,3 | 24% | 13,1% | 16,1 | 12,3% | 0,03 | 394 | 3,3 |
| 1 dia: 8 pessoas, intervalo 4, conceber 0,8, gestação 1,5 | 20 | 96% | 2,92 | 12,3 | 2,3 | 1,7 | 25% | 12,7% | 8,2 | 14,2% | 0,40 | 232 | 3,9 |
| 2 dias: 8 pessoas, intervalo 4, conceber 0,8, gestação 1,5 | 40 | 46% | 1,96 | 12,7 | 8,0 | 10,7 | 24% | 13,0% | 16,0 | 12,0% | 0,11 | 413 | 3,4 |

## Conferência (8 sementes: 11 a 15, 42, 7 e 3; ano de 1 dia)

| Variante | Dias vividos em 20 anos | Sobrevivem | Gente fim/posta | Nascidos | Fome | Predador | Satisfeito | Satisfeito e entediado | Atos livres/ano | Social | Laços bons | ms/ano | ms por s de jogo |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 dia: base | 20 | 91% | 4,10 | 52,0 | 2,9 | 3,0 | 25% | 11,7% | 9,6 | 19,7% | 1,04 | 601 | 10,0 |
| 1 dia: 10 pessoas | 20 | 83% | 3,99 | 32,4 | 1,8 | 3,5 | 25% | 11,9% | 9,3 | 17,7% | 1,11 | 417 | 7,0 |
| 1 dia: 10 pessoas, intervalo 3, conceber 0,75 | 20 | 81% | 2,52 | 21,1 | 3,0 | 7,0 | 27% | 11,9% | 9,0 | 15,5% | 0,54 | 341 | 5,7 |
| 1 dia: 8 pessoas, intervalo 4, conceber 0,8, gestação 1,5 | 20 | 80% | 2,55 | 12,1 | 1,4 | 3,9 | 31% | 13,0% | 9,0 | 14,0% | 0,36 | 295 | 4,9 |
| 1 dia: intervalo 3 | 20 | 85% | 3,04 | 35,5 | 4,3 | 3,4 | 28% | 13,1% | 9,2 | 16,9% | 0,68 | 500 | 8,3 |
| 1 dia: 12 pessoas | 20 | 91% | 4,31 | 41,3 | 2,3 | 3,3 | 25% | 12,1% | 9,6 | 19,4% | 1,05 | 524 | 8,7 |
| 1 dia: 12 pessoas, intervalo 3 | 20 | 84% | 3,17 | 28,5 | 4,0 | 4,3 | 27% | 12,4% | 9,1 | 16,8% | 0,72 | 409 | 6,8 |
| 1 dia: intervalo 3, conceber 0,75 | 20 | 84% | 2,99 | 33,0 | 3,4 | 5,4 | 27% | 12,0% | 9,2 | 16,8% | 0,59 | 490 | 8,2 |
| 1 dia: 12 pessoas, intervalo 3, conceber 0,75 | 20 | 84% | 2,82 | 25,6 | 2,4 | 4,4 | 28% | 13,6% | 9,4 | 17,0% | 0,73 | 338 | 5,6 |

## O que se aprende

- **Começar com menos gente não custa nada.** Com 12 em vez de 16, quem foi posto sobrevive igual (91%), a vida
  social e os laços ficam iguais, e o custo cai uns 13%. Com 10, a sobrevivência já cai para 83%.
- **Filho mais caro corta nascimentos e custo, mas tira vida.** Intervalo de 3 anos entre filhos corta um terço dos
  nascimentos e uns 20% do custo, mas a sobrevivência cai de 91% para uns 85%, o tempo social de 20% para 17% e os
  laços bons de 1,0 para 0,7 por pessoa. A família é a maior fonte de laço e de cuidado: com menos filhos, cada um tem
  menos gente em volta.
- **O ano de 2 dias não é um problema de lotação.** Com qualquer combinação, sobrevivem 37% a 70%, e as mortes por
  predador dobram por dia vivido. É o predador (de dia e de noite, por mais tempo), não a falta de comida, que segura o
  ano mais longo.
- **Aplicado:** o mundo generativo começa com 45 pessoas em vez de 60 (três quartos, como 12 de 16). O intervalo entre
  filhos virou um número do modelo (`GEN.intervalo`, ainda 1,5 ano).
