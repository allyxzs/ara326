/**
 * ARA 326 — interface de linha de comando.
 *
 * Uso:
 *   ara326                     roda o demo
 *   ara326 --version           mostra a versão
 *   ara326 soma 3+2i 1-4i      soma dois complexos
 *   ara326 exp 0+3.14159i      e^z
 *   ara326 log -1              logaritmo (ramo principal)
 *   ara326 raizes 1,0,0,-1     raízes de z³ − 1 (Durand-Kerner)
 *   ara326 mobius 0            m(z) = i(1+z)/(1−z) em z
 *   ara326 mobius a b c d z    Möbius geral (a·z+b)/(c·z+d)
 *   ara326 integral 1/z circulo
 *   ara326 integral exp segmento 0 1
 *   ara326 serve [--port 3260] servidor web local
 *
 * Erros de uso saem com código 1 e mensagem em pt-BR.
 */
import { Complex } from "./complex";
import { exp, log, MOBIUS_DISCO_SEMIPLANO, mobiusApply } from "./functions";
import { circle, contourIntegral, segment } from "./contour";
import { durandKernerReal } from "./roots";
import { start } from "./web";

export const VERSION = "ARA 326 1.0.0";

function falha(mensagem: string): never {
    console.error(`Erro: ${mensagem}`);
    process.exit(1);
}

function lerComplexo(arg: string | undefined, nome: string): Complex {
    if (arg === undefined) {
        falha(`falta o número complexo ${nome} (ex.: 3+2i)`);
    }
    try {
        return Complex.parse(arg as string);
    } catch {
        falha(`"${arg}" não é um número complexo válido (ex.: 3+2i, 1-4i, 2i)`);
    }
}

function funcaoPorNome(nome: string): (z: Complex) => Complex {
    switch (nome) {
        case "1/z":
            return (z) => Complex.ONE.div(z);
        case "z":
            return (z) => z;
        case "exp":
            return exp;
        case "z2":
            return (z) => z.mul(z);
        default:
            falha(`função desconhecida: "${nome}" (use 1/z, z, exp ou z2)`);
    }
}

function demo(): void {
    console.log("ARA 326 — Análise Complexa");
    console.log('"Onde os números ganham uma segunda dimensão."\n');
    console.log("1) A identidade de Euler: e^{iπ} = −1");
    const euler = exp(new Complex(0, Math.PI));
    console.log(`   e^(iπ) = ${euler}   (erro ${Math.abs(euler.re + 1).toExponential(1)})\n`);
    console.log("2) O teorema dos resíduos: ∮ 1/z dz ao redor do círculo unitário = 2πi");
    const res = contourIntegral((z) => Complex.ONE.div(z), circle(Complex.ZERO, 1));
    console.log(`   ∮ 1/z dz = ${res}   (2πi = 6.283185307179586i)\n`);
    console.log("3) Função analítica em caminho fechado: ∮ e^z dz = 0");
    const fechada = contourIntegral(exp, circle(Complex.ZERO, 1));
    console.log(`   ∮ e^z dz = ${fechada}\n`);
    console.log("4) Raízes de z³ − 1 (Durand-Kerner):");
    const r = durandKernerReal([1, 0, 0, -1]);
    for (const z of r.roots) console.log(`   z = ${z}`);
    console.log(`   (${r.iterations} iterações, convergiu: ${r.converged ? "sim" : "não"})\n`);
    console.log("5) Möbius disco → semiplano: m(z) = i(1+z)/(1−z)");
    console.log(`   m(0) = ${mobiusApply(MOBIUS_DISCO_SEMIPLANO, Complex.ZERO)}`);
    console.log(`   m(−1) = ${mobiusApply(MOBIUS_DISCO_SEMIPLANO, new Complex(-1, 0))}`);
    console.log(`   m(i) = ${mobiusApply(MOBIUS_DISCO_SEMIPLANO, Complex.I)}\n`);
    console.log("6) Coloração de domínio: rode `ara326 serve` e abra");
    console.log("   http://127.0.0.1:3260 para ver o plano pintado por f(z) = z².");
}

function cmdSoma(args: string[]): void {
    if (args.length !== 2) falha("uso: ara326 soma <a> <b>  (ex.: ara326 soma 3+2i 1-4i)");
    const a = lerComplexo(args[0], "a");
    const b = lerComplexo(args[1], "b");
    console.log(`${a} + ${b} = ${a.add(b)}`);
}

function cmdExp(args: string[]): void {
    if (args.length !== 1) falha("uso: ara326 exp <z>  (ex.: ara326 exp 0+3.14159i)");
    const z = lerComplexo(args[0], "z");
    console.log(`e^(${z}) = ${exp(z)}`);
}

function cmdLog(args: string[]): void {
    if (args.length !== 1) falha("uso: ara326 log <z>  (ex.: ara326 log -1)");
    const z = lerComplexo(args[0], "z");
    try {
        console.log(`log(${z}) = ${log(z)}`);
    } catch (e) {
        falha(e instanceof Error ? e.message : "não foi possível calcular o logaritmo");
    }
}

function cmdRaizes(args: string[]): void {
    if (args.length !== 1) {
        falha("uso: ara326 raizes <c0,c1,...,cn>  (ex.: ara326 raizes 1,0,0,-1 para z³ − 1)");
    }
    const partes = (args[0] as string).split(",").map((p) => p.trim());
    if (partes.length < 2 || partes.some((p) => p === "" || Number.isNaN(Number(p)))) {
        falha(`"${args[0]}" não é uma lista de coeficientes válida (ex.: 1,0,0,-1)`);
    }
    const coeffs = partes.map((p) => Number(p));
    const r = durandKernerReal(coeffs);
    console.log(`Raízes de ${coeffs.join(", ")} (grau ${coeffs.length - 1}):`);
    for (const z of r.roots) console.log(`  z = ${z}`);
    console.log(`(${r.iterations} iterações, convergiu: ${r.converged ? "sim" : "não"})`);
}

function cmdMobius(args: string[]): void {
    if (args.length === 1) {
        const z = lerComplexo(args[0], "z");
        try {
            console.log(`m(z) = i(1+z)/(1−z) em ${z} = ${mobiusApply(MOBIUS_DISCO_SEMIPLANO, z)}`);
        } catch (e) {
            falha(e instanceof Error ? e.message : "não foi possível aplicar a transformação");
        }
        return;
    }
    if (args.length !== 5) {
        falha("uso: ara326 mobius <z>  ou  ara326 mobius <a> <b> <c> <d> <z>");
    }
    const [a, b, c, d, z] = args.map((x, k) => lerComplexo(x, ["a", "b", "c", "d", "z"][k]));
    try {
        const m = { a: a as Complex, b: b as Complex, c: c as Complex, d: d as Complex };
        console.log(`(${a}·z + ${b}) / (${c}·z + ${d}) em ${z} = ${mobiusApply(m, z as Complex)}`);
    } catch (e) {
        falha(e instanceof Error ? e.message : "não foi possível aplicar a transformação");
    }
}

function cmdIntegral(args: string[]): void {
    if (args.length < 2) {
        falha("uso: ara326 integral <f> circulo [raio]  ou  ara326 integral <f> segmento <z0> <z1>");
    }
    const f = funcaoPorNome(args[0] as string);
    if (args[1] === "circulo") {
        const raio = args[2] === undefined ? 1 : Number(args[2]);
        if (Number.isNaN(raio) || raio <= 0) falha(`raio inválido: "${args[2]}" (deve ser um número positivo)`);
        const valor = contourIntegral(f, circle(Complex.ZERO, raio));
        console.log(`∮ ${args[0]} dz ao redor do círculo unitário (raio ${raio}) = ${valor}`);
        return;
    }
    if (args[1] === "segmento") {
        if (args.length !== 4) falha("uso: ara326 integral <f> segmento <z0> <z1>");
        const z0 = lerComplexo(args[2], "z0");
        const z1 = lerComplexo(args[3], "z1");
        const valor = contourIntegral(f, segment(z0, z1));
        console.log(`∫ ${args[0]} dz de ${z0} a ${z1} = ${valor}`);
        return;
    }
    falha(`caminho desconhecido: "${args[1]}" (use circulo ou segmento)`);
}

function cmdServe(args: string[]): void {
    let port = 3260;
    for (let k = 0; k < args.length; k++) {
        if (args[k] === "--port") {
            const v = Number(args[k + 1]);
            if (Number.isNaN(v) || v <= 0 || v > 65535) {
                falha(`porta inválida: "${args[k + 1]}"`);
            }
            port = v;
            k++;
        } else {
            falha(`opção desconhecida: "${args[k]}" (use --port N)`);
        }
    }
    start(port);
    console.log(`ARA 326 servindo em http://127.0.0.1:${port}`);
    console.log("Pressione Ctrl+C para parar.");
}

export function main(argv: string[]): void {
    const [cmd, ...rest] = argv;
    if (cmd === undefined || cmd === "demo") {
        demo();
        return;
    }
    if (cmd === "--version" || cmd === "-v") {
        console.log(VERSION);
        return;
    }
    if (cmd === "soma") { cmdSoma(rest); return; }
    if (cmd === "exp") { cmdExp(rest); return; }
    if (cmd === "log") { cmdLog(rest); return; }
    if (cmd === "raizes") { cmdRaizes(rest); return; }
    if (cmd === "mobius") { cmdMobius(rest); return; }
    if (cmd === "integral") { cmdIntegral(rest); return; }
    if (cmd === "serve") { cmdServe(rest); return; }
    falha(`comando desconhecido: "${cmd}" (use: soma, exp, log, raizes, mobius, integral, demo, serve, --version)`);
}

if (require.main === module) {
    main(process.argv.slice(2));
}
