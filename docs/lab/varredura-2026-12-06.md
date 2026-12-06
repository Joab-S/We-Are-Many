# Varredura de parâmetros · 06/12/2026

Cada número do modelo generativo pela metade e em dobro, um de cada vez, mais quatro combinações. Sementes de treino 11, 12 e 13, 20 anos, 16 pessoas no vale farto (`npm run lab:varredura`). Os gêmeos usam quatro traços: gentileza, sociabilidade, ganância e curiosidade.

Com três sementes o ruído é grande: diferenças de menos de uns 10 pontos em "Sobrevivem" ou de 0,1 no d são ruído. O acerto do arquétipo oscila entre 4% e 26% sem padrão (o acaso é 11%).

| Variante | Sobrevivem | Fome | Satisfeito | Atos livres/ano | Social | Laços bons | d médio (4 traços) | d gentileza | d sociab. | Acerto arquétipo | ms/ano |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| base | 81% | 6,7 | 19% | 1,7 | 5,3% | 0,87 | 0,49 | 0,17 | 0,22 | 17% | 218 |
| jeito 2 | 77% | 8,0 | 18% | 1,6 | 4,6% | 0,80 | 0,51 | 0,12 | 0,46 | 22% | 226 |
| jeito 3 | 88% | 3,3 | 19% | 1,6 | 4,2% | 1,09 | 0,54 | 0,16 | 0,45 | 15% | 229 |
| tracoNec 0 | 88% | 4,7 | 21% | 1,8 | 5,7% | 1,04 | 0,47 | 0,17 | 0,23 | 6% | 223 |
| tracoNec 2 | 81% | 7,7 | 22% | 1,6 | 4,9% | 1,02 | 0,64 | -0,14 | 0,16 | 19% | 112 |
| janela 0,7 | 67% | 9,0 | 21% | 1,8 | 4,7% | 0,63 | 0,51 | 0,23 | 0,16 | 24% | 111 |
| janela 0,95 | 85% | 5,3 | 20% | 1,6 | 6,0% | 1,10 | 0,47 | -0,01 | 0,35 | 4% | 110 |
| topN 1 | 77% | 9,0 | 24% | 1,7 | 6,2% | 0,72 | 0,52 | 0,10 | 0,34 | 19% | 120 |
| topN 5 | 77% | 7,0 | 20% | 1,6 | 6,1% | 0,96 | 0,58 | 0,23 | 0,35 | 22% | 118 |
| ritmo 2 | 8% | 22,3 | 21% | 1,4 | 3,3% | 0,15 | 0,39 | 0,14 | 0,14 | 24% | 84 |
| ritmo 8 | 100% | 0,0 | 34% | 2,1 | 8,1% | 1,67 | 0,38 | 0,02 | 0,23 | 4% | 126 |
| rebrota 6 | 94% | 1,3 | 25% | 1,9 | 6,2% | 1,41 | 0,44 | -0,09 | 0,33 | 7% | 134 |
| rebrota 36 | 60% | 13,3 | 20% | 1,7 | 6,2% | 0,61 | 0,47 | 0,16 | 0,20 | 15% | 117 |
| bocado 0,15 | 8% | 21,3 | 19% | 1,7 | 2,6% | 0,03 | 0,50 | -0,09 | 0,14 | 13% | 100 |
| bocado 0,6 | 98% | 1,3 | 28% | 1,9 | 6,7% | 1,68 | 0,52 | 0,18 | 0,40 | 9% | 137 |
| sede 22 | 63% | 10,7 | 14% | 1,4 | 3,7% | 0,68 | 0,55 | -0,03 | 0,19 | 17% | 115 |
| sede 90 | 85% | 4,0 | 26% | 1,9 | 5,8% | 1,10 | 0,56 | 0,10 | 0,36 | 9% | 137 |
| sono 37 | 88% | 3,0 | 14% | 1,5 | 3,8% | 0,93 | 0,56 | 0,07 | 0,13 | 26% | 124 |
| sono 150 | 75% | 9,0 | 24% | 1,7 | 5,6% | 1,02 | 0,47 | 0,26 | 0,20 | 11% | 124 |
| tedio 35 | 81% | 6,0 | 15% | 1,8 | 5,7% | 0,91 | 0,54 | 0,22 | 0,28 | 19% | 129 |
| tedio 140 | 69% | 8,7 | 23% | 1,5 | 4,9% | 0,76 | 0,45 | 0,14 | 0,28 | 15% | 122 |
| solidao 45 | 81% | 6,3 | 19% | 1,7 | 5,4% | 0,88 | 0,48 | 0,12 | 0,22 | 24% | 112 |
| solidao 180 | 81% | 7,0 | 19% | 1,7 | 5,4% | 0,78 | 0,49 | 0,21 | 0,22 | 17% | 127 |
| aprende 0,17 | 58% | 9,7 | 19% | 1,7 | 5,3% | 0,79 | 0,46 | -0,03 | 0,28 | 24% | 122 |
| aprende 0,7 | 77% | 7,0 | 22% | 1,7 | 5,6% | 0,89 | 0,47 | 0,28 | 0,28 | 11% | 120 |
| esperanca 0,15 | 83% | 5,0 | 20% | 1,7 | 5,7% | 0,90 | 0,48 | 0,09 | 0,14 | 22% | 119 |
| esperanca 0,6 | 60% | 8,7 | 21% | 1,7 | 5,1% | 0,69 | 0,44 | 0,24 | 0,20 | 20% | 129 |
| adiante 0,35 | 79% | 7,0 | 22% | 1,5 | 5,1% | 0,87 | 0,54 | 0,33 | 0,49 | 17% | 116 |
| adiante 0,9 | 69% | 6,7 | 20% | 1,9 | 4,9% | 0,90 | 0,58 | -0,03 | 0,31 | 24% | 124 |
| visto 0,1 | 79% | 6,7 | 19% | 1,7 | 5,0% | 0,81 | 0,53 | 0,26 | 0,24 | 15% | 120 |
| visto 0,6 | 85% | 5,0 | 21% | 1,7 | 4,9% | 0,97 | 0,50 | 0,07 | 0,19 | 19% | 110 |
| ouvido 0,2 | 83% | 6,3 | 18% | 1,7 | 5,3% | 0,87 | 0,44 | 0,00 | 0,21 | 17% | 124 |
| ouvido 0,8 | 77% | 6,7 | 19% | 1,7 | 5,6% | 1,09 | 0,49 | 0,09 | 0,28 | 20% | 108 |
| ano 60 s, rebrota 3,6 | 35% | 27,0 | 13% | 7,6 | 5,2% | 0,32 | 0,50 | 0,29 | 0,30 | 15% | 315 |
| ano 120 s, rebrota 1,8 | 19% | 31,3 | 14% | 14,5 | 4,5% | 0,12 | 0,49 | 0,17 | 0,33 | 15% | 402 |
| ano 120 s, rebrota 1,8, ritmo 8 | 63% | 30,7 | 19% | 17,5 | 6,1% | 0,30 | 0,44 | 0,30 | 0,51 | 19% | 1239 |
| jeito 3, tracoNec 2, janela 0,95 | 81% | 6,7 | 23% | 1,6 | 4,9% | 0,86 | 0,62 | 0,14 | 0,57 | 19% | 130 |

## Leitura

1. **A comida manda em tudo.** `ritmo` (o quanto o corpo gasta devagar) e `bocado` (o que um bocado de mato dá) são os únicos números que mudam muito a vida: com `ritmo 8` todos sobrevivem, ninguém morre de fome, o corpo fica satisfeito 34% do tempo (19% na base), o tempo social sobe de 5,3% para 8,1% e os laços bons dobram. Com `ritmo 2` ou `bocado 0,15`, o grupo some.
2. **Aumentar o peso da personalidade não basta.** Multiplicar o jeito por 3, dobrar o peso dos traços nas necessidades e firmar a escolha levam o d médio de 0,49 para no máximo 0,64, e a gentileza continua perto de 0 em todas as variantes. O caminho que mais rendeu foi o peso dos traços nas necessidades (`tracoNec 2`). A gentileza não aparece porque nada na conta faz dar valer a pena: falta o alívio do outro contar para quem dá.
3. **Hoje as pessoas sobrevivem porque vivem pouco.** Com o ano de 60 ou 120 s e o mato rebrotando no mesmo tempo de relógio, a sobrevivência em 20 anos cai para 35% e 19%, e a fome mata 27 a 31. Em 20 anos de base uma pessoa vive uns 4 dias; com 2 dias por ano, vive 40. A economia da comida não aguenta uma vida longa. Com `ritmo 8` junto, 63% sobrevivem.
4. **O custo sobe quando o ano é longo e as pessoas vivem.** O ano de 120 s com `ritmo 8` custou 1,2 s de máquina por ano, seis vezes a base. Os atos longos longe da tela entram junto com o ano longo.
5. **Aprender importa.** Com `aprende 0,17` sobrevivem 58%. Mais esperança no desconhecido (`esperanca 0,6`) faz andar demais e sobreviver menos (60%).
6. **Solidão, ouvir e ver mudam pouco**, dentro do ruído.
