import { useState } from "react"
import { simplificarFuncao } from "./booleanSimplifier"

const CORES_GRUPOS = [
    "#22C55E",
    "#06B6D4",
    "#D946EF",
    "#FACC15",
    "#F97316",
    "#A78BFA",
    "#EC4899",
    "#14B8A6"
]

function ordemGray(bits) {
    return Array.from(
        { length: 2 ** bits },
        (_, i) => i ^ (i >> 1)
    )
}

function paraBits(valor, quantidade) {
    return quantidade === 0
        ? []
        : [...valor.toString(2).padStart(quantidade, "0")]
}

function gerarMapa(entradas, tabela) {
    const quantidade = entradas.length
    const bitsLinhas = Math.floor(quantidade / 2)
    const bitsColunas = quantidade - bitsLinhas

    const valoresLinhas = ordemGray(bitsLinhas)
    const valoresColunas = ordemGray(bitsColunas)

    const mapa = []

    for (const linha of valoresLinhas) {
        const celulas = []

        for (const coluna of valoresColunas) {
            const combinacao = [
                ...paraBits(linha, bitsLinhas),
                ...paraBits(coluna, bitsColunas)
            ]

            const valores = {}

            entradas.forEach((nome, i) => {
                valores[nome] = Number(combinacao[i])
            })

            const indice = tabela.findIndex((item) =>
                entradas.every(
                    (nome) => item.valores[nome] === valores[nome]
                )
            )

            celulas.push({
                valores,
                esperado: tabela[indice].esperado
            })
        }

        mapa.push(celulas)
    }

    return {
        mapa,
        bitsLinhas,
        bitsColunas,
        valoresLinhas,
        valoresColunas
    }
}

function renderizarRotulo(entradas, valor) {
    const bits = valor
        .toString(2)
        .padStart(entradas.length, "0")

    return (
        <span className="inline-flex items-center justify-center gap-1">
            {entradas.map((nome, i) => (
                <span
                    key={nome}
                    className="text-base font-bold"
                    style={
                        bits[i] === "0"
                            ? {
                                textDecoration: "overline",
                                textDecorationThickness: "2px"
                            }
                            : {}
                    }
                >
                    {nome}
                </span>
            ))}
        </span>
    )
}

function KarnaughMap({ entradas, tabela }) {
    const [respostas, setRespostas] = useState({})
    const [verificado, setVerificado] = useState(false)
    const [expressao, setExpressao] = useState(null)
    const [grupos, setGrupos] = useState([])

    const {
        mapa,
        bitsLinhas,
        bitsColunas,
        valoresLinhas,
        valoresColunas
    } = gerarMapa(entradas, tabela)

    function alternarCelula(linha, coluna) {
        const chave = `${linha}-${coluna}`

        setRespostas((atuais) => {
            const valor = atuais[chave]

            return {
                ...atuais,
                [chave]:
                    valor === undefined
                        ? 0
                        : valor === 0
                            ? 1
                            : undefined
            }
        })

        setVerificado(false)
        setExpressao(null)
        setGrupos([])
    }

    function verificar() {
        setVerificado(true)

        if (completo && acertos === total) {
            const resultado = simplificarFuncao(entradas, tabela)

            setExpressao(resultado.expressao)
            setGrupos(resultado.implicantes)
        } else {
            setExpressao(null)
            setGrupos([])
        }
    }

    function limpar() {
        setRespostas({})
        setVerificado(false)
        setExpressao(null)
        setGrupos([])
    }

    const total = mapa.length * mapa[0].length

    const acertos = mapa.reduce(
        (soma, linha, i) =>
            soma +
            linha.filter(
                (celula, j) =>
                    respostas[`${i}-${j}`] === celula.esperado
            ).length,
        0
    )

    const completo = Object.keys(respostas).filter(
        (chave) => respostas[chave] !== undefined
    ).length === total

    const mapaCorreto = completo && acertos === total && verificado

    function encontrarGrupo(celula) {
        const mintermo = entradas.reduce(
            (numero, nome) =>
                (numero << 1) | celula.valores[nome],
            0
        )

        return grupos.findIndex((grupo) =>
            grupo.cobertos.includes(mintermo)
        )
    }
    if (entradas.length >= 5) {
        return (
            <div className="w-full rounded-xl border border-[#731717]/15 bg-white p-6 text-center text-[#18244B]">
                <div className="mb-3 flex justify-center">
                    <span className="text-3xl">ℹ️</span>
                </div>
    
                <p className="mb-2 text-lg font-bold">
                    Mapa de Karnaugh indisponível
                </p>
    
                <p className="text-sm text-gray-600">
                    O mapa de Karnaugh deste jogo funciona com até
                    4 entradas.
                </p>
    
                <p className="mt-2 text-sm text-gray-500">
                    Você ainda pode usar a tabela-verdade para resolver a fase.
                </p>
            </div>
        )
    }
    return (
        <div className="mt-4 rounded-xl border border-[#731717]/15 bg-white p-4 text-[#18244B] shadow-sm sm:p-5">
            <p className="mb-2 text-base font-bold">
                Mapa de Karnaugh
            </p>

            <div className="mb-5 space-y-2 text-sm leading-relaxed">
                <p>
                    O mapa de Karnaugh é a tabela-verdade organizada de outra forma. Cada quadrado representa uma linha da tabela, e ele ajuda a encontrar uma expressão mais simples para o circuito.
                </p>
                <ol className="list-decimal space-y-1 pl-5">
                    <li>
                        Leia os nomes das linhas e das colunas. Uma letra <span className="font-bold">sem barra</span> vale 1. Uma letra <span className="font-bold">com barra em cima</span> vale 0.
                    </li>
                    <li>
                        Para cada linha da tabela-verdade, encontre o quadrado com os mesmos valores e marque nele o resultado de S.
                    </li>
                    <li>
                        Clique em um quadrado para alternar entre vazio, 0 e 1.
                    </li>
                    <li>
                        Preencha todos os quadrados e clique em VERIFICAR.
                    </li>
                </ol>
                <p className="rounded-lg bg-[#FFE5E5] p-3">
                    <span className="font-bold">Exemplo com A e B:</span> se a tabela mostra que S = 1 quando A = 1 e B = 0, procure o quadrado em que A aparece sem barra e <span className="font-bold" style={{ textDecoration: "overline", textDecorationThickness: "2px" }}>B</span> aparece com barra. Depois, marque 1 nele.
                </p>
                <p>
                    <span className="font-bold">Como a expressão fica menor:</span> os quadrados vizinhos com 1 são reunidos em grupos de 2, 4, 8 ou 16 (um quadrado sem par forma um grupo sozinho). As bordas opostas do mapa também contam como vizinhas. Se uma letra aparece com e sem barra dentro do mesmo grupo, ela sai daquela parte da expressão. Quando o mapa estiver correto, as cores mostrarão os grupos. Se um quadrado fizer parte de mais de um grupo, apenas uma das cores aparecerá nele.
                </p>
            </div>

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(220px,0.7fr)]">
                <div className="flex flex-col justify-center rounded-xl bg-[#FFE5E5] p-3 sm:p-5">
                    <div className="overflow-x-auto">
                        <table className="mx-auto border-collapse text-center">
                            <thead>
                                <tr>
                                    <th className="border-b-2 border-r-2 border-[#731717]/40 px-3 py-3">
                                        <span className="text-xs text-gray-600">
                                            {entradas.slice(0, bitsLinhas).join("")}
                                            {bitsLinhas > 0 && bitsColunas > 0 ? " / " : ""}
                                            {entradas.slice(bitsLinhas).join("")}
                                        </span>
                                    </th>

                                    {valoresColunas.map((valor, i) => (
                                        <th
                                            key={i}
                                            className="border-2 border-[#731717]/40 bg-[#731717] px-3 py-3 text-white"
                                        >
                                            {renderizarRotulo(
                                                entradas.slice(bitsLinhas),
                                                valor
                                            )}
                                        </th>
                                    ))}
                                </tr>
                            </thead>

                            <tbody>
                                {mapa.map((linha, i) => (
                                    <tr key={i}>
                                        <th className="border-2 border-[#731717]/40 bg-[#731717] px-3 py-3 text-white">
                                            {renderizarRotulo(
                                                entradas.slice(0, bitsLinhas),
                                                valoresLinhas[i]
                                            )}
                                        </th>

                                        {linha.map((celula, j) => {
                                            const valor = respostas[`${i}-${j}`]
                                            const correto = valor === celula.esperado
                                            const grupo = mapaCorreto
                                                ? encontrarGrupo(celula)
                                                : -1

                                            const cor = grupo >= 0
                                                ? CORES_GRUPOS[grupo % CORES_GRUPOS.length]
                                                : null

                                            return (
                                                <td
                                                    key={j}
                                                    className="border-2 border-[#731717]/40 p-1"
                                                >
                                                    <button
                                                        onClick={() =>
                                                            alternarCelula(i, j)
                                                        }
                                                        aria-label={`Linha ${i + 1}, coluna ${j + 1}: ${
                                                            valor === undefined
                                                                ? "vazio"
                                                                : valor
                                                        }`}
                                                        style={
                                                            cor
                                                                ? {
                                                                    boxShadow: `inset 0 0 0 3px ${cor}`
                                                                }
                                                                : {}
                                                        }
                                                        className={`flex h-12 w-12 items-center justify-center rounded-sm text-lg font-bold transition-colors sm:h-14 sm:w-14 ${
                                                            valor === undefined
                                                                ? "bg-white text-gray-500 hover:bg-gray-100"
                                                                : valor === 0
                                                                    ? "bg-blue-700 text-white hover:bg-blue-600"
                                                                    : "bg-green-700 text-white hover:bg-green-600"
                                                        } ${
                                                            verificado
                                                                ? correto
                                                                    ? "ring-2 ring-green-500"
                                                                    : "ring-2 ring-red-400"
                                                                : ""
                                                        }`}
                                                    >
                                                        {valor === undefined ? "—" : valor}
                                                    </button>
                                                </td>
                                            )
                                        })}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div className="mt-5 flex flex-wrap justify-center gap-2">
                        <button
                            onClick={limpar}
                            className="rounded-full bg-white px-5 py-2 text-xs font-semibold text-[#731717] hover:bg-gray-100"
                        >
                            LIMPAR
                        </button>

                        <button
                            onClick={verificar}
                            className="rounded-full bg-[#731717] px-5 py-2 text-xs font-semibold text-white hover:bg-[#8F1D1D]"
                        >
                            VERIFICAR
                        </button>
                    </div>

                    {verificado && (
                        <p className={`mt-3 text-center text-sm font-semibold ${
                            mapaCorreto
                                ? "text-green-700"
                                : "text-amber-700"
                        }`}>
                            {mapaCorreto
                                ? "Muito bem! O mapa está correto."
                                : `Você acertou ${acertos} de ${total} quadrados. ${
                                    completo
                                        ? "Revise os que estão com contorno vermelho."
                                        : "Ainda há quadrados vazios."
                                }`}
                        </p>
                    )}
                </div>

                <div className="flex min-h-[240px] flex-col items-center justify-center rounded-xl border border-[#731717]/15 bg-[#FFE5E5] p-5">
                    <p className="mb-5 text-xs font-bold tracking-widest text-gray-600">
                        EXPRESSÃO SIMPLIFICADA
                    </p>

                    {expressao !== null ? (
                        <>
                            <div className="rounded-lg border border-green-500/30 bg-green-500/10 px-5 py-4">
                                <p className="text-center text-3xl font-bold text-green-700">
                                    {expressao}
                                </p>
                            </div>

                            <p className="mt-4 text-center text-xs text-gray-600">
                                Ela foi montada a partir dos grupos de quadrados com 1.
                            </p>
                        </>
                    ) : (
                        <>
                            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white">
                                <span className="text-2xl font-bold text-gray-400">
                                    ?
                                </span>
                            </div>

                            <p className="mt-4 max-w-[220px] text-center text-sm text-gray-600">
                                Preencha o mapa corretamente e clique em VERIFICAR para ver a expressão.
                            </p>
                        </>
                    )}
                </div>
            </div>
        </div>
    )
}

export default KarnaughMap
