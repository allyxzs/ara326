# Changelog — ARA 326

## 1.0.0 — 2026-12-08

Primeira versão do ARA 326, agente de análise complexa em TypeScript.

- Números complexos imutáveis: soma, subtração, multiplicação, divisão,
  conjugado, módulo, argumento, forma polar e parsing de "3+2i".
- Funções analíticas: exp, log (ramo principal), potências, raízes
  n-ésimas, seno e cosseno complexos, polinômios e transformações
  de Möbius (composição, inversa, pontos fixos, disco → semiplano).
- Integração de contorno por Simpson: segmentos, círculos e poligonais;
  verificação do teorema dos resíduos (∮ 1/z dz = 2πi) e de Cauchy.
- Raízes de polinômios pelo método de Durand-Kerner.
- Coloração de domínio em SVG (matiz = argumento, brilho = módulo).
- CLI (`soma`, `exp`, `log`, `raizes`, `mobius`, `integral`, `demo`,
  `serve`) e servidor web local na porta 3260 com API JSON.
- 69 testes com o test runner nativo do Node, sem frameworks.
