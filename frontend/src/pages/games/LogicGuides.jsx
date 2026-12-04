import { useState } from "react"

const INFO_PORTAS = {
    AND: {
        apelido: "E",
        regra: "A saída só liga quando as duas entradas estão ligadas.",
        exemplo: "Dois interruptores em sequência: a lâmpada só acende se os dois estiverem ligados."
    },
    OR: {
        apelido: "OU",
        regra: "A saída liga quando pelo menos uma das entradas está ligada.",
        exemplo: "A luz interna de um carro acende quando qualquer uma das portas é aberta."
    },
    NOT: {
        apelido: "NÃO",
        regra: "Inverte o sinal: o que era 0 vira 1, e o que era 1 vira 0.",
        exemplo: "Uma luz automática que acende quando não há claridade."
    },
    NAND: {
        apelido: "NÃO E",
        regra: "Faz o contrário da AND: a saída só desliga quando as duas entradas estão ligadas.",
        exemplo: "É como colocar uma porta NOT logo depois de uma AND."
    },
    NOR: {
        apelido: "NÃO OU",
        regra: "Faz o contrário da OR: a saída só liga quando as duas entradas estão desligadas.",
        exemplo: "É como colocar uma porta NOT logo depois de uma OR."
    },
    XOR: {
        apelido: "OU exclusivo",
        regra: "A saída liga quando as entradas são diferentes.",
        exemplo: "Dois interruptores de uma escada: ao mudar qualquer um deles, a luz troca de estado."
    },
    XNOR: {
        apelido: "NÃO OU exclusivo",
        regra: "A saída liga quando as entradas são iguais.",
        exemplo: "Funciona como um comparador: responde 1 quando os dois sinais combinam."
    }
}

const REGRAS = [
    {
        nome: "Uma letra ou o seu contrário",
        formulas: [<>A + <Nao>A</Nao> = 1</>, <>A · <Nao>A</Nao> = 0</>],
        explicacao: "Um dos dois sempre vale 1, mas os dois nunca valem 1 ao mesmo tempo."
    },
    {
        nome: "Valores que não mudam nada",
        formulas: [<>A + 0 = A</>, <>A · 1 = A</>],
        explicacao: "Nesses casos, o resultado depende apenas de A."
    },
    {
        nome: "Valores que decidem tudo",
        formulas: [<>A + 1 = 1</>, <>A · 0 = 0</>],
        explicacao: "Aqui, não importa quanto vale A."
    },
    {
        nome: "Repetição",
        formulas: [<>A + A = A</>, <>A · A = A</>],
        explicacao: "Usar o mesmo sinal duas vezes não muda o resultado."
    },
    {
        nome: "Inverter duas vezes",
        formulas: [<><Nao><Nao>A</Nao></Nao> = A</>],
        explicacao: "A segunda inversão desfaz a primeira."
    },
    {
        nome: "Colocar em evidência",
        formulas: [<>A · B + A · C = A · (B + C)</>],
        explicacao: "Quando uma letra se repete nas duas partes, ela pode ser escrita uma vez só."
    },
    {
        nome: "Absorção",
        formulas: [<>A + A · B = A</>],
        explicacao: "Se A vale 1, o resultado é 1. Se A vale 0, o resultado é 0. B não faz diferença."
    },
    {
        nome: "Leis de De Morgan",
        formulas: [
            <><Nao>A · B</Nao> = <Nao>A</Nao> + <Nao>B</Nao></>,
            <><Nao>A + B</Nao> = <Nao>A</Nao> · <Nao>B</Nao></>
        ],
        explicacao: "Ao dividir a barra, troque E por OU, ou OU por E."
    }
]

function Nao({ children }) {
    return (
        <span className="inline-block border-t-2 border-current pt-0.5 leading-tight">
            <span className="sr-only">não </span>
            {children}
        </span>
    )
}

function PainelGuia({ nome, children }) {
    const [aberto, setAberto] = useState(false)

    return (
        <div>
            <button
                type="button"
                onClick={() => setAberto((atual) => !atual)}
                aria-expanded={aberto}
                className="w-full rounded-lg bg-[#731717] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#8F1D1D]">
                {aberto ? "OCULTAR" : "EXIBIR"} {nome}
            </button>

            {aberto && (
                <div className="mt-3 rounded-xl border border-[#731717]/15 bg-white p-4 text-[#18244B] shadow-sm sm:p-5">
                    {children}
                </div>
            )}
        </div>
    )
}

function TabelaPorta({ calcular, entradas }) {
    const nomes = entradas === 1 ? ["A"] : ["A", "B"]
    const linhas = Array.from({ length: 2 ** entradas }, (_, linha) =>
        nomes.map((_, i) => (linha >> (entradas - 1 - i)) & 1)
    )

    return (
        <table className="w-full text-center text-xs">
            <thead className="bg-[#731717] text-white">
                <tr>
                    {nomes.map((nome) => (
                        <th key={nome} className="py-1">{nome}</th>
                    ))}
                    <th className="py-1">Saída</th>
                </tr>
            </thead>
            <tbody className="bg-[#FFE5E5]">
                {linhas.map((valores) => (
                    <tr key={valores.join("")} className="border-b border-white">
                        {valores.map((valor, i) => (
                            <td key={nomes[i]} className="py-0.5">{valor}</td>
                        ))}
                        <td className="py-0.5 font-bold">{calcular(...valores)}</td>
                    </tr>
                ))}
            </tbody>
        </table>
    )
}

export function GuiaPortas({ portas, Simbolo }) {
    return (
        <PainelGuia nome="GUIA DAS PORTAS LÓGICAS">
            <p className="mb-1 text-base font-bold">Guia das portas lógicas</p>
            <p className="mb-4 text-sm leading-relaxed">
                Uma porta lógica recebe sinais, que podem ser 0 (desligado) ou 1 (ligado), segue uma regra e entrega um resultado na saída. Uma bolinha na ponta do desenho indica que o sinal é invertido. Nem todas as portas aparecem em todas as fases.
            </p>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
                {Object.entries(portas).map(([tipo, porta]) => (
                    <div key={tipo} className="flex flex-col gap-2 rounded-lg border border-[#731717]/30 p-3">
                        <p className="text-center text-sm font-bold">
                            {tipo} <span className="font-normal">({INFO_PORTAS[tipo].apelido})</span>
                        </p>
                        <svg viewBox="0 0 100 60" className="mx-auto h-10 w-20" aria-hidden="true">
                            <Simbolo tipo={tipo} traco="#731717" preenchimento="#FFFFFF" comNome={false} />
                        </svg>
                        <p className="text-xs font-semibold leading-relaxed">{INFO_PORTAS[tipo].regra}</p>
                        <p className="text-xs leading-relaxed text-gray-600">{INFO_PORTAS[tipo].exemplo}</p>
                        <div className="mt-auto">
                            <TabelaPorta calcular={porta.calcular} entradas={porta.entradas} />
                        </div>
                    </div>
                ))}
            </div>
        </PainelGuia>
    )
}

export function GuiaSimplificacao() {
    return (
        <PainelGuia nome="GUIA DE SIMPLIFICAÇÃO DE EXPRESSÕES">
            <p className="mb-1 text-base font-bold">Guia de simplificação de expressões</p>
            <p className="mb-4 text-sm leading-relaxed">
                Uma expressão é um jeito de escrever o circuito usando letras e sinais. Simplificar é encontrar uma expressão menor que dá os mesmos resultados. Assim, o circuito costuma precisar de menos portas.
            </p>

            <p className="mb-2 text-sm font-bold">Como ler uma expressão</p>
            <div className="mb-5 grid grid-cols-1 gap-2 text-sm sm:grid-cols-3">
                <p className="rounded-lg bg-[#FFE5E5] p-3"><span className="font-bold">A · B</span> significa A <span className="font-bold">E</span> B (porta AND). Também pode ser escrito como AB.</p>
                <p className="rounded-lg bg-[#FFE5E5] p-3"><span className="font-bold">A + B</span> significa A <span className="font-bold">OU</span> B (porta OR). Aqui, o sinal + não é uma soma comum.</p>
                <p className="rounded-lg bg-[#FFE5E5] p-3"><span className="font-bold"><Nao>A</Nao></span> significa <span className="font-bold">NÃO</span> A (porta NOT). A barra inverte o valor.</p>
            </div>

            <p className="mb-2 text-sm font-bold">Da tabela-verdade até a expressão</p>
            <ol className="mb-5 list-decimal space-y-1 pl-5 text-sm leading-relaxed">
                <li>Separe as linhas em que a saída S vale 1.</li>
                <li>Para cada uma delas, junte as letras com E. Use a letra sem barra quando ela valer 1 e com barra quando valer 0.</li>
                <li>Una os resultados de cada linha com OU (+).</li>
                <li>Use as regras abaixo para deixar a expressão menor.</li>
            </ol>

            <div className="mb-5 rounded-lg border border-[#731717]/30 p-3 text-sm leading-relaxed">
                <p className="mb-2 font-bold">Exemplo</p>
                <p>Imagine que S vale 1 em duas linhas: (A = 1 e B = 0) e (A = 1 e B = 1).</p>
                <p className="mt-2">Escrevendo as duas linhas: S = A · <Nao>B</Nao> + A · B</p>
                <p className="mt-2">Colocando A em evidência: S = A · (<Nao>B</Nao> + B)</p>
                <p className="mt-2">Como <Nao>B</Nao> + B sempre vale 1: S = A · 1</p>
                <p className="mt-2 font-bold">Resultado: S = A</p>
                <p className="mt-2">Repare que B mudou de uma linha para a outra, mas S continuou valendo 1. Por isso, B não faz diferença aqui.</p>
            </div>

            <p className="mb-2 text-sm font-bold">Regras úteis</p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-4">
                {REGRAS.map((regra) => (
                    <div key={regra.nome} className="rounded-lg bg-[#FFE5E5] p-3">
                        <p className="text-xs font-bold">{regra.nome}</p>
                        {regra.formulas.map((formula, i) => (
                            <p key={i} className="mt-2 text-center text-sm font-bold text-[#731717]">{formula}</p>
                        ))}
                        <p className="mt-2 text-xs leading-relaxed">{regra.explicacao}</p>
                    </div>
                ))}
            </div>
        </PainelGuia>
    )
}
