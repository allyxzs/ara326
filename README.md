# ARA 326 — Análise Complexa

![ARA 326](assets/logo.svg)

> **"Onde os números ganham uma segunda dimensão."**

Agente de **análise complexa em TypeScript** (Node.js): números complexos, funções analíticas, integrais de contorno, raízes de polinômios, transformações de Möbius e coloração de domínio — com CLI e servidor web local.

![Demo](assets/demo.gif)

*Coloração de domínio animada de f(z) = z² + c, com c girando no círculo |c| = 0,4.*

| | |
|---|---|
| **Linguagem** | TypeScript (Node.js) — primeiro ARA em TypeScript |
| **Dependências de runtime** | zero (só Node + `http` nativo) |
| **Versão** | 1.0.0 |
| **Porta web** | 3260 |
| **Testes** | 69, com o test runner nativo do Node (`node:test`) |
| **Licença** | MIT — por [allyxzs](https://github.com/allyxzs) |

---

## O que é análise complexa?

Um número complexo **z = a + bi** vive no **plano complexo**: a parte real `a` no eixo horizontal, a imaginária `b` no vertical. Somar é andar no plano; multiplicar é **girar e escalar**. É nessa geometria que moram algumas das ideias mais bonitas da matemática:

- **A identidade de Euler**: e^{iπ} = −1 — cinco constantes fundamentais numa só igualdade.
- **O teorema dos resíduos**: ∮ 1/z dz ao redor da origem vale **2πi** — a integral "sente" o que há dentro do caminho.
- **O teorema de Cauchy**: a integral de uma função analítica em caminho fechado é **zero**.
- **A coloração de domínio**: pintar cada ponto z com a cor de f(z) revela zeros, polos e o comportamento global da função num só olhar.

O ARA 326 calcula tudo isso — e mostra.

## Coloração de domínio

![Coloração de domínio de z²](assets/coloring.svg)

*Coloração de domínio de f(z) = z². O matiz é o argumento de z², o brilho é o módulo (em escala logarítmica, com anéis a cada dobra). O zero, no centro, é o ponto onde todas as cores se encontram.*

![Coloração de domínio de exp(z)](assets/print.png)

*Coloração de domínio de f(z) = e^z. A faixa repete-se a cada 2πi — a exponencial complexa é periódica na direção imaginária.*

**Como ler a imagem:** o **matiz** é o argumento (vermelho = 0, verde = 2π/3, azul = 4π/3); o **brilho** é o módulo, em escala logarítmica; as linhas escuras marcam |w| = 1, 2, 4, 8… e os argumentos múltiplos de 30°. Um **zero** aparece como um centro de arco-íris; um **polo**, como um centro de arco-íris invertido.

---

## Como rodar

Pré-requisitos: **Node.js 20+** e npm.

```bash
git clone https://github.com/allyxzs/ara326.git
cd ara326
npm ci          # instala o TypeScript (devDependency)
npm run build   # compila src/ e test/ para dist/
npm test        # 69 testes, 0 falhas
```

O executável `bin/ara326` chama `node dist/src/cli.js` (rode `npm run build` antes, ou use `npm start`).

---

## CLI — passo a passo

Sem argumentos, o `demo` roda e mostra os destaques:

```bash
bin/ara326
```

```
ARA 326 — Análise Complexa
"Onde os números ganham uma segunda dimensão."

1) A identidade de Euler: e^{iπ} = −1
   e^(iπ) = -1   (erro 0.0e+0)

2) O teorema dos resíduos: ∮ 1/z dz ao redor do círculo unitário = 2πi
   ∮ 1/z dz = 0+6.2831853072i   (2πi = 6.283185307179586i)

3) Função analítica em caminho fechado: ∮ e^z dz = 0
   ∮ e^z dz = 0

4) Raízes de z³ − 1 (Durand-Kerner):
   z = 1
   z = -0.5-0.8660254038i
   z = -0.5+0.8660254038i
   (7 iterações, convergiu: sim)

5) Möbius disco → semiplano: m(z) = i(1+z)/(1−z)
   m(0) = i
   m(−1) = 0
   m(i) = -1
```

### Tabela de comandos

| Comando | O que faz | Exemplo |
|---|---|---|
| `--version` | Mostra a versão | `bin/ara326 --version` → `ARA 326 1.0.0` |
| `demo` | Roda a demonstração | `bin/ara326 demo` |
| `soma <a> <b>` | Soma dois complexos | `bin/ara326 soma 3+2i 1-4i` → `4-2i` |
| `exp <z>` | e^z | `bin/ara326 exp 0+3.14159i` → `-1` |
| `log <z>` | Logaritmo, ramo principal | `bin/ara326 log -1` → `3.1415926536i` |
| `raizes <c0,c1,…>` | Raízes do polinômio (Durand-Kerner) | `bin/ara326 raizes 1,0,0,-1` |
| `mobius <z>` | m(z) = i(1+z)/(1−z) | `bin/ara326 mobius 0` → `i` |
| `mobius <a> <b> <c> <d> <z>` | Möbius geral (az+b)/(cz+d) | `bin/ara326 mobius 0 1 1 0 2` → `0.5` |
| `integral <f> circulo [raio]` | ∮ f dz no círculo | `bin/ara326 integral 1/z circulo` → `6.2831853072i` |
| `integral <f> segmento <z0> <z1>` | ∫ f dz no segmento | `bin/ara326 integral z segmento 0 1` → `0.5` |
| `serve [--port 3260]` | Servidor web local | `bin/ara326 serve` |

Os números complexos são lidos como `3+2i`, `1-4i`, `2i`, `-i`, `3` ou `3+i`. Erros de uso saem com código 1 e mensagem em pt-BR.

### Exemplos resolvidos

**1. Quanto é (3 + 2i) + (1 − 4i)?**

Somamos parte real com parte real e imaginária com imaginária:

```bash
bin/ara326 soma 3+2i 1-4i
# (3+2i) + (1-4i) = 4-2i
```

**2. As raízes cúbicas da unidade**

z³ = 1 tem três raízes — os vértices de um triângulo equilátero no círculo unitário:

```bash
bin/ara326 raizes 1,0,0,-1
# z = 1
# z = -0.5-0.8660254038i
# z = -0.5+0.8660254038i
```

São 1, (−1 − i√3)/2 e (−1 + i√3)/2, encontradas pelo método de Durand-Kerner em 7 iterações.

**3. O resíduo de 1/z**

```bash
bin/ara326 integral 1/z circulo
# ∮ 1/z dz ao redor do círculo unitário (raio 1) = 0+6.2831853072i
```

É 2πi — e o erro é menor que 10⁻⁶. Já a integral de e^z no mesmo caminho dá zero: função analítica em caminho fechado não acumula nada (teorema de Cauchy).

---

## Web

```bash
bin/ara326 serve
# ARA 326 servindo em http://127.0.0.1:3260
```

Abra [http://127.0.0.1:3260](http://127.0.0.1:3260): a página explica a coloração de domínio, mostra o plano pintado por f(z) = z² e lista a API.

### API JSON

| Rota | Parâmetros | Exemplo |
|---|---|---|
| `GET /api/complexo` | `op` (soma, sub, mult, div, exp, log, conj, modulo, argumento), `a`, `b` | `/api/complexo?op=soma&a=3+2i&b=1-4i` |
| `GET /api/integral` | `f` (1/z, z, exp, z2), `caminho` (circulo, segmento) | `/api/integral?f=1/z&caminho=circulo` |
| `GET /api/raizes` | `polinomio` (coeficientes separados por vírgula) | `/api/raizes?polinomio=1,0,0,-1` |
| `GET /api/coloring.svg` | `f` (z2, exp, inv) | `/api/coloring.svg?f=exp` |

Parâmetro ausente ou inválido → **400**; rota desconhecida → **404**; método diferente de GET → **405**. Respostas JSON usam `application/json; charset=utf-8` e o SVG usa `image/svg+xml`.

```bash
curl "http://127.0.0.1:3260/api/complexo?op=exp&a=0+3.141592653589793i"
# {"re":-1,"im":1.2246467991473532e-16,"texto":"-1"}
```

---

## A matemática por dentro

### Números complexos (`src/complex.ts`)

Classe imutável (`readonly re`, `readonly im`): soma, subtração, multiplicação, divisão, conjugado, módulo, argumento principal em (−π, π], forma polar e parsing de `"3+2i"`.

### Funções analíticas (`src/functions.ts`)

`exp`, `log` (ramo principal, corte no eixo real negativo), potências `a^b = e^{b·log a}`, raízes n-ésimas, `sen`/`cos` complexos, polinômios (avaliação por Horner e derivada) e transformações de Möbius — composição, inversa, pontos fixos e a clássica `i(1+z)/(1−z)`, que leva o disco unitário no semiplano superior.

### Integração de contorno (`src/contour.ts`)

Caminhos (segmento, círculo, poligonal) e integral por **Simpson composta** (2000 subintervalos por padrão). Caminhos com cantos precisam de mais pontos — a poligonal quadrada usa 20000 no teste.

### Raízes de polinômios (`src/roots.ts`)

**Durand-Kerner**: todas as raízes de uma vez, começando em potências distintas de 0,4 + 0,9i no círculo unitário, até a maior correção ficar abaixo de 10⁻¹² (máximo 1000 iterações).

### Coloração de domínio (`src/coloring.ts`)

Matiz = argumento, brilho = log₂|w| (com grade em |w| = 2^k e argumentos múltiplos de 30°). Gera o SVG usado na web e no `assets/coloring.svg`. O `tools/make_gifs.py` replica a mesma regra em Python/PIL para gerar o GIF e o print.

---

## Estrutura do projeto

```
ara326/
├── README.md               este arquivo
├── LICENSE                 MIT
├── CHANGELOG.md
├── package.json            scripts: build, test, start, demo
├── tsconfig.json           TypeScript estrito
├── bin/ara326              executável (node dist/src/cli.js)
├── src/
│   ├── complex.ts          números complexos imutáveis
│   ├── functions.ts        exp, log, potências, Möbius…
│   ├── contour.ts          caminhos e integral de contorno
│   ├── roots.ts            Durand-Kerner
│   ├── coloring.ts         coloração de domínio → SVG
│   ├── web.ts              servidor http nativo
│   └── cli.ts              linha de comando
├── test/ara326.test.ts     69 testes (node:test)
├── tools/make_gifs.py      gera demo.gif e print.png (PIL)
├── assets/                 logo.svg, coloring.svg, demo.gif, print.png
└── .github/workflows/ci.yml
```

## Testes

```bash
npm test
# 69 testes, 0 falhas
```

Cobertura: aritmética e parsing; exp/log e a identidade de Euler; potências e raízes n-ésimas; Möbius; integral de contorno = 2πi e integral fechada de analítica ≈ 0; Durand-Kerner em z³−1 e em polinômio de grau 4; coloração de domínio em SVG; web (200/400/404/405) e CLI (`--version`, erros com código 1).

## Licença

MIT — veja [LICENSE](LICENSE).
