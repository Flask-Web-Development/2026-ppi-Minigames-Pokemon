
import { useState, useEffect } from "react"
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
                ...linha.toString(2).padStart(bitsLinhas, "0"),
                ...coluna.toString(2).padStart(bitsColunas, "0")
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

    useEffect(() => {
        setRespostas({})
        setVerificado(false)
        setExpressao(null)
        setGrupos([])
    }, [entradas, tabela])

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
            <div className="w-full rounded-xl border border-[#39445B] bg-[#18244B] p-6 text-center text-white">
                <div className="mb-3 flex justify-center">
                    <span className="text-3xl">ℹ️</span>
                </div>
    
                <h3 className="mb-2 text-lg font-bold">
                    Mapa de Karnaugh indisponível
                </h3>
    
                <p className="text-sm text-gray-300">
                    O mapa de Karnaugh automático está disponível apenas
                    para funções com até 4 entradas.
                </p>
    
                <p className="mt-2 text-sm text-gray-400">
                    Você ainda pode utilizar a tabela-verdade normalmente.
                </p>
            </div>
        )
    }
    return (
        <div className="mt-4 rounded-xl bg-[#17264B] p-4 sm:p-5">
            <h3 className="mb-2 text-base font-bold">
                Mapa de Karnaugh
            </h3>

            <p className="mb-5 text-xs text-gray-300">
                Clique nas células para alternar entre vazio, 0 e 1.
                Preencha o mapa e verifique suas respostas.
            </p>

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(220px,0.7fr)]">
                <div className="flex flex-col justify-center rounded-xl bg-[#0F1730] p-3 sm:p-5">
                    <div className="overflow-x-auto">
                        <table className="mx-auto border-collapse text-center">
                            <thead>
                                <tr>
                                    <th className="border-b-2 border-r-2 border-[#6479A7] px-3 py-3">
                                        <span className="text-xs text-gray-400">
                                            {entradas.slice(0, bitsLinhas).join("")}
                                            {bitsLinhas > 0 && bitsColunas > 0 ? " / " : ""}
                                            {entradas.slice(bitsLinhas).join("")}
                                        </span>
                                    </th>

                                    {valoresColunas.map((valor, i) => (
                                        <th
                                            key={i}
                                            className="border-2 border-[#6479A7] bg-[#25365F] px-3 py-3"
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
                                        <th className="border-2 border-[#6479A7] bg-[#25365F] px-3 py-3">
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
                                                    className="border-2 border-[#6479A7] p-1"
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
                                                                ? "bg-[#29395D] text-gray-400 hover:bg-[#3A4D77]"
                                                                : valor === 0
                                                                    ? "bg-blue-700 text-white hover:bg-blue-600"
                                                                    : "bg-green-700 text-white hover:bg-green-600"
                                                        } ${
                                                            verificado
                                                                ? correto
                                                                    ? "ring-2 ring-green-400"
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
                            className="rounded-full bg-[#29395D] px-5 py-2 text-xs font-semibold hover:bg-[#3A4D77]"
                        >
                            LIMPAR
                        </button>

                        <button
                            onClick={verificar}
                            className="rounded-full bg-[#4779E8] px-5 py-2 text-xs font-semibold hover:bg-blue-600"
                        >
                            VERIFICAR
                        </button>
                    </div>

                    {verificado && (
                        <p className={`mt-3 text-center text-sm font-semibold ${
                            mapaCorreto
                                ? "text-green-400"
                                : "text-yellow-400"
                        }`}>
                            {mapaCorreto
                                ? "Mapa preenchido corretamente!"
                                : `${acertos} de ${total} células corretas. ${
                                    completo
                                        ? "Revise as células destacadas."
                                        : "Ainda existem células vazias."
                                }`}
                        </p>
                    )}
                </div>

                <div className="flex min-h-[240px] flex-col items-center justify-center rounded-xl border border-[#344B78] bg-[#0F1730] p-5">
                    <h4 className="mb-5 text-xs font-bold tracking-widest text-gray-400">
                        EXPRESSÃO SIMPLIFICADA
                    </h4>

                    {expressao !== null ? (
                        <>
                            <div className="rounded-lg border border-green-500/30 bg-green-500/10 px-5 py-4">
                                <p className="text-center text-3xl font-bold text-green-400">
                                    {expressao}
                                </p>
                            </div>

                            <p className="mt-4 text-center text-xs text-gray-400">
                                Obtida a partir dos agrupamentos do mapa.
                            </p>
                        </>
                    ) : (
                        <>
                            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#25365F]">
                                <span className="text-2xl font-bold text-gray-400">
                                    ?
                                </span>
                            </div>

                            <p className="mt-4 max-w-[220px] text-center text-sm text-gray-400">
                                A expressão simplificada será exibida após o preenchimento correto do mapa.
                            </p>
                        </>
                    )}
                </div>
            </div>
        </div>
    )
}

export default KarnaughMap
