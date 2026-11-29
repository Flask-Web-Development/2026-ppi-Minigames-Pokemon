
import { useState, useEffect, useRef } from "react"
import { useSearchParams } from "react-router-dom"
import Header from "../../components/header"
import Comments from "../../components/Comments"
import KarnaughMap from "./KarnaughMap"

const CHAVE_LOGIN = "access_token"
const ID_MINIGAME = 3

const API_BASE_URL = (
    import.meta.env.VITE_API_URL || "http://127.0.0.1:5000"
).replace(/\/+$/, "")

function usuarioEstaLogado() {
    try {
        return Boolean(localStorage.getItem(CHAVE_LOGIN))
    } catch {
        return false
    }
}

async function carregarProgresso() {
    const token = localStorage.getItem(CHAVE_LOGIN)

    if (!token) {
        throw new Error("Token de autenticação não encontrado.")
    }

    const resposta = await fetch(
        `${API_BASE_URL}/progresso/${ID_MINIGAME}`,
        {
            method: "GET",
            headers: {
                Authorization: `Bearer ${token}`
            }
        }
    )

    const dados = await resposta.json().catch(() => ({}))

    if (!resposta.ok) {
        throw new Error(
            dados.erro || "Não foi possível carregar o progresso."
        )
    }

    const fases = Array.isArray(dados.fases_concluidas)
        ? dados.fases_concluidas
        : []

    return fases.reduce(
        (maior, fase) =>
            Number.isInteger(fase) && fase > maior
                ? fase
                : maior,
        0
    )
}

async function salvarProgresso(faseConcluida) {
    const token = localStorage.getItem(CHAVE_LOGIN)

    if (!token) {
        throw new Error("Token de autenticação não encontrado.")
    }

    const resposta = await fetch(
        `${API_BASE_URL}/progresso/${ID_MINIGAME}`,
        {
            method: "PUT",
            headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                fase_concluida: faseConcluida
            })
        }
    )

    const dados = await resposta.json().catch(() => ({}))

    if (!resposta.ok) {
        throw new Error(
            dados.erro || "Não foi possível salvar o progresso."
        )
    }

    return dados
}

const PORTAS = {
    AND: { entradas: 2, calcular: (a, b) => a & b },
    OR: { entradas: 2, calcular: (a, b) => a | b },
    NOT: { entradas: 1, calcular: (a) => 1 - a },
    NAND: { entradas: 2, calcular: (a, b) => 1 - (a & b) },
    NOR: { entradas: 2, calcular: (a, b) => 1 - (a | b) },
    XOR: { entradas: 2, calcular: (a, b) => a ^ b },
    XNOR: { entradas: 2, calcular: (a, b) => 1 - (a ^ b) }
}

const BASICAS = ["AND", "OR", "NOT"]

const FASES = [
    {
        entradas: ["A", "B"],
        portas: ["OR"],
        saida: ({ A, B }) => A | B,
        dica: "Observe em quais linhas a saída vale 1. Basta uma das entradas estar ligada?"
    },
    {
        entradas: ["A", "B"],
        portas: ["AND"],
        saida: ({ A, B }) => A & B,
        dica: "Agora a saída só liga em uma situação específica."
    },
    {
        entradas: ["A"],
        portas: ["NOT"],
        saida: ({ A }) => 1 - A,
        dica: "Compare a entrada com a saída. O que acontece com o sinal?"
    },
    {
        entradas: ["A", "B"],
        portas: ["OR", "NOT"],
        saida: ({ A, B }) => 1 - (A | B),
        dica: "A saída é o contrário de uma porta que você já conhece."
    },
    {
        entradas: ["A", "B"],
        portas: BASICAS,
        saida: ({ A, B }) => A & (1 - B),
        dica: "Só uma linha liga a saída. Talvez uma das entradas precise ser invertida."
    },
    {
        entradas: ["A", "B", "C"],
        portas: BASICAS,
        saida: ({ A, B, C }) => (A | B) & C,
        dica: "Repare no que acontece com a saída sempre que C vale 0."
    },
    {
        entradas: ["A", "B"],
        portas: BASICAS,
        saida: ({ A, B }) => A ^ B,
        dica: "A saída liga quando as entradas são diferentes. Um ponto pode alimentar várias portas."
    },
    {
        entradas: ["A", "B", "C"],
        portas: BASICAS,
        saida: ({ A, B, C }) => (A & B) | (A & C) | (B & C),
        dica: "É uma votação: a saída segue a maioria das entradas."
    },
    {
        entradas: ["A", "B", "C"],
        portas: ["AND", "OR", "NOT", "NAND", "NOR"],
        saida: ({ A, B, C }) => (A & (1 - C)) | (B & C),
        dica: "C funciona como um seletor. Compare a saída quando C = 0 e quando C = 1."
    },
    {
        entradas: ["A", "B", "C", "D"],
        portas: Object.keys(PORTAS),
        saida: ({ A, B, C, D }) => (A ^ B) & (1 - (C & D)),
        dica: "Divida o problema: analise primeiro o par A e B, depois o par C e D."
    }
]

const TOTAL_FASES = FASES.length

function gerarTabela(fase) {
    const quantidade = fase.entradas.length

    return Array.from({ length: 2 ** quantidade }, (_, linha) => {
        const valores = {}

        fase.entradas.forEach((nome, i) => {
            valores[nome] = (linha >> (quantidade - 1 - i)) & 1
        })

        return { valores, esperado: fase.saida(valores) }
    })
}

function calcularSinal(origem, valores, portas, fios, memoria = {}) {
    if (!origem) return null
    if (origem in valores) return valores[origem]
    if (origem in memoria) return memoria[origem]

    const porta = portas.find((p) => p.id === origem)
    if (!porta) return null

    const { entradas, calcular } = PORTAS[porta.tipo]

    const sinais = Array.from({ length: entradas }, (_, i) =>
        calcularSinal(fios[`${porta.id}:${i}`], valores, portas, fios, memoria)
    )

    memoria[origem] = sinais.includes(null) ? null : calcular(...sinais)

    return memoria[origem]
}

function dependeDe(origem, alvo, fios) {
    if (origem === alvo) return true

    return [0, 1].some((i) => {
        const anterior = fios[`${origem}:${i}`]
        return anterior ? dependeDe(anterior, alvo, fios) : false
    })
}

const LARGURA = 1000
const ALTURA = 520
const ALTURA_BARRA = 90
const PORTA_L = 100
const PORTA_A = 60
const POSICAO_S = { x: 930, y: 290 }
const RAIO_ENCAIXE = 28

function limitar(valor, minimo, maximo) {
    return Math.min(Math.max(valor, minimo), maximo)
}

function posicaoEntrada(indice, total) {
    return {
        x: 70,
        y: ALTURA_BARRA + ((indice + 1) * 370) / (total + 1)
    }
}

function posicaoPinoEntrada(porta, indice) {
    const unica = PORTAS[porta.tipo].entradas === 1

    return {
        x: porta.x,
        y: porta.y + (unica ? 30 : 18 + indice * 24)
    }
}

function caminhoFio(inicio, fim) {
    const curva = Math.max(40, Math.abs(fim.x - inicio.x) / 2)

    return `M ${inicio.x} ${inicio.y} C ${inicio.x + curva} ${inicio.y}, ${fim.x - curva} ${fim.y}, ${fim.x} ${fim.y}`
}

function SimboloPorta({ tipo }) {
    const negada = ["NOT", "NAND", "NOR", "XNOR"].includes(tipo)
    let corpo
    let ponta

    if (tipo === "NOT") {
        corpo = "M 22 6 L 72 30 L 22 54 Z"
        ponta = 72
    } else if (tipo === "AND" || tipo === "NAND") {
        corpo = "M 22 6 H 50 A 28 24 0 0 1 50 54 H 22 Z"
        ponta = 78
    } else {
        corpo = "M 18 6 Q 62 6 80 30 Q 62 54 18 54 Q 34 30 18 6 Z"
        ponta = 80
    }

    const linhasEntrada = tipo === "NOT" ? [30] : [18, 42]

    return (
        <g>
            {linhasEntrada.map((y) => (
                <line
                    key={y}
                    x1="0"
                    y1={y}
                    x2="24"
                    y2={y}
                    stroke="#FFFFFF"
                    strokeWidth="3"
                />
            ))}

            <line
                x1={ponta}
                y1="30"
                x2="100"
                y2="30"
                stroke="#FFFFFF"
                strokeWidth="3"
            />

            <path
                d={corpo}
                fill="#29395D"
                stroke="#FFFFFF"
                strokeWidth="3"
                strokeLinejoin="round"
            />

            {(tipo === "XOR" || tipo === "XNOR") && (
                <path
                    d="M 10 6 Q 26 30 10 54"
                    fill="none"
                    stroke="#FFFFFF"
                    strokeWidth="3"
                />
            )}

            {negada && (
                <circle
                    cx={ponta + 6}
                    cy="30"
                    r="6"
                    fill="#29395D"
                    stroke="#FFFFFF"
                    strokeWidth="3"
                />
            )}

            <text
                x={tipo === "NOT" ? 40 : 48}
                y="35"
                textAnchor="middle"
                fill="#FFFFFF"
                fontSize={tipo.length > 3 ? 12 : 14}
                fontWeight="bold"
            >
                {tipo}
            </text>
        </g>
    )
}

function Pino({ x, y, ativo }) {
    return (
        <circle
            cx={x}
            cy={y}
            r="8"
            fill={ativo ? "#4779E8" : "#17264B"}
            stroke="#FFFFFF"
            strokeWidth="2.5"
        />
    )
}

function Fase({ numero, concluida, onConcluir, onProxima, seletor }) {
    const fase = FASES[numero - 1]
    const tabela = gerarTabela(fase)

    const [portas, setPortas] = useState([])
    const [fios, setFios] = useState({})
    const [arraste, setArraste] = useState(null)
    const [resultado, setResultado] = useState(null)
    const [mensagem, setMensagem] = useState("")
    const [mostrarMapa, setMostrarMapa] = useState(false)

    const svgRef = useRef(null)
    const proximoId = useRef(1)

    const entradas = fase.entradas.map((nome, i) => ({
        nome,
        ...posicaoEntrada(i, fase.entradas.length)
    }))

    function converterPonto(evento) {
        const svg = svgRef.current
        const matriz = svg?.getScreenCTM()

        if (!matriz) {
            return { x: 0, y: 0 }
        }

        const ponto = new DOMPoint(evento.clientX, evento.clientY)

        return ponto.matrixTransform(matriz.inverse())
    }

    function circuitoMudou() {
        setResultado(null)
        setMensagem("")
    }

    function posicaoOrigem(origem) {
        const entrada = entradas.find((e) => e.nome === origem)

        if (entrada) {
            return { x: entrada.x, y: entrada.y }
        }

        const porta = portas.find((p) => p.id === origem)

        if (!porta) {
            return { x: 0, y: 0 }
        }

        return {
            x: porta.x + PORTA_L,
            y: porta.y + 30
        }
    }

    function posicaoDestino(destino) {
        if (destino === "S") return POSICAO_S

        const [id, indice] = destino.split(":")
        const porta = portas.find((p) => p.id === id)

        if (!porta) {
            return { x: 0, y: 0 }
        }

        return posicaoPinoEntrada(porta, Number(indice))
    }

    function destinoMaisProximo(ponto) {
        const destinos = ["S"]

        portas.forEach((porta) => {
            for (let i = 0; i < PORTAS[porta.tipo].entradas; i++) {
                destinos.push(`${porta.id}:${i}`)
            }
        })

        let melhor = null
        let menorDistancia = RAIO_ENCAIXE

        destinos.forEach((destino) => {
            const pino = posicaoDestino(destino)
            const distancia = Math.hypot(
                ponto.x - pino.x,
                ponto.y - pino.y
            )

            if (distancia <= menorDistancia) {
                melhor = destino
                menorDistancia = distancia
            }
        })

        return melhor
    }

    function pegarNovaPorta(evento, tipo) {
        if (arraste || evento.button !== 0) return

        const ponto = converterPonto(evento)

        setArraste({
            modo: "nova",
            tipo,
            pointerId: evento.pointerId,
            dx: PORTA_L / 2,
            dy: PORTA_A / 2,
            ponto
        })
    }

    function moverPorta(evento, porta) {
        if (arraste || evento.button !== 0) return

        const ponto = converterPonto(evento)

        setArraste({
            modo: "mover",
            id: porta.id,
            pointerId: evento.pointerId,
            dx: ponto.x - porta.x,
            dy: ponto.y - porta.y,
            ponto
        })
    }

    function puxarFio(evento, origem) {
        evento.stopPropagation()

        if (arraste || evento.button !== 0) return

        setArraste({
            modo: "fio",
            origem,
            pointerId: evento.pointerId,
            ponto: converterPonto(evento)
        })
    }

    function apagarFio(destino) {
        setFios((atuais) => {
            const novos = { ...atuais }
            delete novos[destino]
            return novos
        })

        circuitoMudou()
    }

    function apagarPorta(id) {
        setPortas((atuais) => atuais.filter((p) => p.id !== id))

        setFios((atuais) =>
            Object.fromEntries(
                Object.entries(atuais).filter(
                    ([destino, origem]) =>
                        origem !== id && !destino.startsWith(`${id}:`)
                )
            )
        )

        circuitoMudou()
    }

    function limparCircuito() {
        setPortas([])
        setFios({})
        setArraste(null)
        circuitoMudou()
    }

    useEffect(() => {
        if (!arraste) return

        function posicaoDaPorta(ponto) {
            return {
                x: limitar(ponto.x - arraste.dx, 110, 780),
                y: limitar(ponto.y - arraste.dy, ALTURA_BARRA + 10, 395)
            }
        }

        function mover(evento) {
            if (evento.pointerId !== arraste.pointerId) return

            const ponto = converterPonto(evento)

            setArraste((atual) => atual && { ...atual, ponto })

            if (arraste.modo === "mover") {
                const posicao = posicaoDaPorta(ponto)

                setPortas((atuais) =>
                    atuais.map((p) =>
                        p.id === arraste.id ? { ...p, ...posicao } : p
                    )
                )
            }
        }

        function soltar(evento) {
            if (evento.pointerId !== arraste.pointerId) return

            const ponto = converterPonto(evento)

            if (arraste.modo === "nova") {
                const dentroDoCampo =
                    ponto.x >= 0 &&
                    ponto.x <= LARGURA &&
                    ponto.y > ALTURA_BARRA &&
                    ponto.y <= ALTURA

                if (dentroDoCampo) {
                    const nova = {
                        id: `g${proximoId.current++}`,
                        tipo: arraste.tipo,
                        ...posicaoDaPorta(ponto)
                    }

                    setPortas((atuais) => [...atuais, nova])
                    circuitoMudou()
                }
            }

            if (arraste.modo === "fio") {
                const destino = destinoMaisProximo(ponto)

                if (destino) {
                    const portaDestino =
                        destino === "S" ? null : destino.split(":")[0]

                    if (
                        portaDestino &&
                        dependeDe(arraste.origem, portaDestino, fios)
                    ) {
                        setMensagem(
                            "Essa ligação criaria um ciclo no circuito."
                        )
                    } else {
                        setFios((atuais) => ({
                            ...atuais,
                            [destino]: arraste.origem
                        }))

                        circuitoMudou()
                    }
                }
            }

            setArraste(null)
        }

        function cancelar(evento) {
            if (evento.pointerId === arraste.pointerId) {
                setArraste(null)
            }
        }

        window.addEventListener("pointermove", mover)
        window.addEventListener("pointerup", soltar)
        window.addEventListener("pointercancel", cancelar)

        return () => {
            window.removeEventListener("pointermove", mover)
            window.removeEventListener("pointerup", soltar)
            window.removeEventListener("pointercancel", cancelar)
        }
    })

    useEffect(() => {
        const svg = svgRef.current

        if (!svg) return

        function bloquearRolagem(evento) {
            if (evento.target.closest("[data-arrastavel]")) {
                evento.preventDefault()
            }
        }

        svg.addEventListener("touchstart", bloquearRolagem, {
            passive: false
        })

        return () => {
            svg.removeEventListener("touchstart", bloquearRolagem)
        }
    }, [])

    function verificar() {
        if (!fios.S) {
            setResultado(null)
            setMensagem("Ligue um fio até a saída S.")
            return
        }

        const saidas = tabela.map((linha) =>
            calcularSinal(fios.S, linha.valores, portas, fios)
        )

        if (saidas.includes(null)) {
            setResultado(null)
            setMensagem(
                "Há uma porta ligada à saída com entrada sem fio."
            )
            return
        }

        const acertos = saidas.filter(
            (s, i) => s === tabela[i].esperado
        ).length

        const passou = acertos === tabela.length

        setResultado({ saidas, passou })

        setMensagem(
            passou
                ? numero === TOTAL_FASES
                    ? "Parabéns! Você concluiu todas as fases!"
                    : "Circuito correto! Fase concluída."
                : `${acertos} de ${tabela.length} linhas corretas. Tente novamente.`
        )

        if (passou) {
            onConcluir(numero)
        }
    }

    const portaFantasma =
        arraste?.modo === "nova" ? arraste : null

    const larguraSlot = LARGURA / fase.portas.length

    return (
        <>
            <div className="w-full overflow-x-auto rounded-t-lg bg-[#858585]">
                <div className="relative min-w-[640px]">
                    <svg
                        ref={svgRef}
                        viewBox={`0 0 ${LARGURA} ${ALTURA}`}
                        className="block w-full select-none"
                    >
                        <rect
                            x="0"
                            y="0"
                            width={LARGURA}
                            height={ALTURA_BARRA}
                            fill="#17264B"
                        />

                        {fase.portas.map((tipo, i) => (
                            <g
                                key={tipo}
                                data-arrastavel
                                onPointerDown={(e) => pegarNovaPorta(e, tipo)}
                                transform={`translate(${larguraSlot * i + (larguraSlot - PORTA_L) / 2}, 15)`}
                                className="cursor-grab"
                            >
                                <rect
                                    x="-8"
                                    y="-6"
                                    width="116"
                                    height="72"
                                    rx="8"
                                    fill="#29395D"
                                />
                                <SimboloPorta tipo={tipo} />
                            </g>
                        ))}

                        <rect
                            x="0"
                            y={ALTURA - 8}
                            width={LARGURA}
                            height="8"
                            fill="#555555"
                        />

                        {Object.entries(fios).map(([destino, origem]) => {
                            const d = caminhoFio(
                                posicaoOrigem(origem),
                                posicaoDestino(destino)
                            )

                            return (
                                <g
                                    key={destino}
                                    onClick={() => apagarFio(destino)}
                                    className="cursor-pointer"
                                >
                                    <title>Clique para apagar o fio</title>
                                    <path
                                        d={d}
                                        fill="none"
                                        stroke="transparent"
                                        strokeWidth="18"
                                    />
                                    <path
                                        d={d}
                                        fill="none"
                                        stroke="#FFFFFF"
                                        strokeWidth="4"
                                        strokeLinecap="round"
                                    />
                                </g>
                            )
                        })}

                        {entradas.map((entrada) => (
                            <g
                                key={entrada.nome}
                                data-arrastavel
                                onPointerDown={(e) => puxarFio(e, entrada.nome)}
                                className="cursor-crosshair"
                            >
                                <text
                                    x={entrada.x - 40}
                                    y={entrada.y + 9}
                                    fill="#FFFFFF"
                                    fontSize="28"
                                    fontWeight="bold"
                                >
                                    {entrada.nome}
                                </text>

                                <circle
                                    cx={entrada.x}
                                    cy={entrada.y}
                                    r="24"
                                    fill="transparent"
                                />

                                <Pino x={entrada.x} y={entrada.y} ativo />
                            </g>
                        ))}

                        {portas.map((porta) => (
                            <g key={porta.id}>
                                <g
                                    data-arrastavel
                                    onPointerDown={(e) => moverPorta(e, porta)}
                                    transform={`translate(${porta.x}, ${porta.y})`}
                                    className="cursor-move"
                                >
                                    <rect
                                        width={PORTA_L}
                                        height={PORTA_A}
                                        fill="transparent"
                                    />
                                    <SimboloPorta tipo={porta.tipo} />
                                </g>

                                {Array.from(
                                    { length: PORTAS[porta.tipo].entradas },
                                    (_, i) => {
                                        const pino = posicaoPinoEntrada(porta, i)

                                        return (
                                            <Pino
                                                key={i}
                                                x={pino.x}
                                                y={pino.y}
                                                ativo={Boolean(fios[`${porta.id}:${i}`])}
                                            />
                                        )
                                    }
                                )}

                                <g
                                    data-arrastavel
                                    onPointerDown={(e) => puxarFio(e, porta.id)}
                                    className="cursor-crosshair"
                                >
                                    <circle
                                        cx={porta.x + PORTA_L}
                                        cy={porta.y + 30}
                                        r="20"
                                        fill="transparent"
                                    />
                                    <Pino
                                        x={porta.x + PORTA_L}
                                        y={porta.y + 30}
                                        ativo
                                    />
                                </g>

                                <g
                                    onClick={() => apagarPorta(porta.id)}
                                    className="cursor-pointer"
                                >
                                    <title>Remover porta</title>
                                    <circle
                                        cx={porta.x + 88}
                                        cy={porta.y - 2}
                                        r="11"
                                        fill="#EF4444"
                                    />
                                    <text
                                        x={porta.x + 88}
                                        y={porta.y + 3}
                                        textAnchor="middle"
                                        fill="#FFFFFF"
                                        fontSize="15"
                                        fontWeight="bold"
                                    >
                                        ×
                                    </text>
                                </g>
                            </g>
                        ))}

                        <g>
                            <Pino
                                x={POSICAO_S.x}
                                y={POSICAO_S.y}
                                ativo={Boolean(fios.S)}
                            />
                            <text
                                x={POSICAO_S.x + 22}
                                y={POSICAO_S.y + 9}
                                fill="#FFFFFF"
                                fontSize="28"
                                fontWeight="bold"
                            >
                                S
                            </text>
                        </g>

                        {arraste?.modo === "fio" && (
                            <path
                                d={caminhoFio(
                                    posicaoOrigem(arraste.origem),
                                    arraste.ponto
                                )}
                                fill="none"
                                stroke="#FFFFFF"
                                strokeWidth="3"
                                strokeDasharray="9 8"
                                strokeLinecap="round"
                                pointerEvents="none"
                            />
                        )}

                        {portaFantasma && (
                            <g
                                transform={`translate(${portaFantasma.ponto.x - PORTA_L / 2}, ${portaFantasma.ponto.y - PORTA_A / 2})`}
                                opacity="0.7"
                                pointerEvents="none"
                            >
                                <SimboloPorta tipo={portaFantasma.tipo} />
                            </g>
                        )}
                    </svg>

                    <div className="absolute bottom-3 left-1/2 z-10 flex -translate-x-1/2 gap-2">
                        <button
                            onClick={limparCircuito}
                            className="rounded-full bg-[#29395D] px-5 py-1.5 text-xs font-semibold transition-colors hover:bg-[#17264B] sm:text-sm"
                        >
                            LIMPAR
                        </button>

                        <button
                            onClick={verificar}
                            className="rounded-full bg-[#4779E8] px-5 py-1.5 text-xs font-semibold transition-colors hover:bg-blue-600 sm:px-8 sm:text-sm"
                        >
                            VERIFICAR
                        </button>

                        {(resultado?.passou || concluida) && numero < TOTAL_FASES && (
                            <button
                                onClick={onProxima}
                                className="whitespace-nowrap rounded-full bg-green-600 px-5 py-1.5 text-xs font-semibold transition-colors hover:bg-green-700 sm:text-sm"
                            >
                                PRÓXIMA FASE
                            </button>
                        )}
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-4 rounded-b-lg bg-[#17264B] p-3 sm:grid-cols-[minmax(0,0.85fr)_minmax(0,1.35fr)] sm:p-4">
                <div className="flex flex-col gap-3">
                    {seletor}

                    <div>
                        <p className="mb-1 text-xs font-semibold sm:text-sm">
                            Tabela verdade
                        </p>

                        <table className="w-full text-center text-xs">
                            <thead className="bg-[#29395D]">
                                <tr>
                                    {fase.entradas.map((nome) => (
                                        <th key={nome} className="py-1">
                                            {nome}
                                        </th>
                                    ))}
                                    <th className="py-1">S</th>
                                    {resultado && <th className="py-1">Sua S</th>}
                                </tr>
                            </thead>

                            <tbody>
                                {tabela.map((linha, i) => (
                                    <tr
                                        key={i}
                                        className="border-b border-[#29395D]"
                                    >
                                        {fase.entradas.map((nome) => (
                                            <td key={nome} className="py-0.5">
                                                {linha.valores[nome]}
                                            </td>
                                        ))}
                                        <td className="py-0.5 font-bold">
                                            {linha.esperado}
                                        </td>
                                        {resultado && (
                                            <td
                                                className={`py-0.5 font-bold ${
                                                    resultado.saidas[i] === linha.esperado
                                                        ? "text-green-400"
                                                        : "text-red-400"
                                                }`}
                                            >
                                                {resultado.saidas[i]}{" "}
                                                {resultado.saidas[i] === linha.esperado
                                                    ? "✓"
                                                    : "✗"}
                                            </td>
                                        )}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                <div className="flex flex-col gap-3">
                    <p
                        aria-live="polite"
                        className={`min-h-[2.5rem] rounded bg-[#29395D] p-3 text-xs font-semibold sm:text-sm ${
                            resultado?.passou ? "text-green-400" : "text-white"
                        }`}
                    >
                        {mensagem || `Fase ${numero}: monte o circuito que gera a coluna S.`}
                    </p>

                    <div className="rounded bg-[#29395D] p-3 text-[11px] leading-relaxed sm:text-xs">
                        No MagneGates, você monta circuitos digitais com portas
                        lógicas. Cada sinal vale 0 (desligado) ou 1 (ligado), e a
                        saída S deve seguir a tabela verdade em todas as linhas.

                        <br />

                        Arraste uma porta da barra superior para o campo. Depois,
                        arraste a partir do ponto de uma entrada, ou da saída de
                        uma porta, até a entrada de outra porta ou até S.

                        <br />

                        Para apagar um fio, clique nele. Para remover uma porta,
                        clique no × vermelho. No celular, deslize o campo para o
                        lado para vê-lo por inteiro.

                        <br />

                        <strong>Dica:</strong> {fase.dica}
                    </div>
                </div>
            </div>

            <div className="mt-4">
                <button
                    onClick={() => setMostrarMapa((atual) => !atual)}
                    className="w-full rounded-lg bg-[#29395D] px-5 py-3 text-sm font-semibold transition-colors hover:bg-[#4779E8]"
                >
                    {mostrarMapa ? "OCULTAR MAPA" : "EXIBIR MAPA DE KARNAUGH"}
                </button>

                {mostrarMapa && (
                    <KarnaughMap
                        entradas={fase.entradas}
                        tabela={tabela}
                    />
                )}
            </div>
        </>
    )
}

function LogicGates() {
    const [logado, setLogado] = useState(usuarioEstaLogado)
    const [maiorConcluida, setMaiorConcluida] = useState(0)
    const [carregando, setCarregando] = useState(logado)
    const [mostrarAviso, setMostrarAviso] = useState(!logado)
    const [parametros, setParametros] = useSearchParams()

    useEffect(() => {
        function atualizarLogin() {
            const estadoAtual = usuarioEstaLogado()

            setLogado(estadoAtual)

            if (estadoAtual) {
                setCarregando(true)
                setMostrarAviso(false)
            } else {
                setCarregando(false)
                setMostrarAviso(true)
                setMaiorConcluida(0)
            }
        }

        window.addEventListener("auth-changed", atualizarLogin)

        return () => {
            window.removeEventListener("auth-changed", atualizarLogin)
        }
    }, [])

    const faseLiberada = Math.min(
        maiorConcluida + 1,
        TOTAL_FASES
    )

    const pedido = Number(parametros.get("level"))

    const faseValida =
        Number.isInteger(pedido) &&
        pedido >= 1 &&
        pedido <= faseLiberada

    const faseAtual = faseValida ? pedido : faseLiberada

    useEffect(() => {
        if (!logado) return

        let ativo = true

        setCarregando(true)

        carregarProgresso()
            .then((valor) => {
                if (ativo) {
                    setMaiorConcluida(valor)
                }
            })
            .catch((erro) => {
                console.error("Erro ao carregar progresso:", erro)
            })
            .finally(() => {
                if (ativo) setCarregando(false)
            })

        return () => {
            ativo = false
        }
    }, [logado])

    useEffect(() => {
        if (!carregando && !faseValida) {
            setParametros(
                { level: String(faseAtual) },
                { replace: true }
            )
        }
    }, [
        carregando,
        faseValida,
        faseAtual,
        setParametros
    ])

    useEffect(() => {
        if (logado || maiorConcluida === 0) return

        function avisarSaida(evento) {
            evento.preventDefault()
            evento.returnValue = ""
        }

        window.addEventListener("beforeunload", avisarSaida)

        return () => {
            window.removeEventListener("beforeunload", avisarSaida)
        }
    }, [logado, maiorConcluida])

    function concluirFase(numero) {
        if (numero <= maiorConcluida) return

        setMaiorConcluida(numero)

        if (logado) {
            salvarProgresso(numero).catch((erro) => {
                console.error("Erro ao salvar progresso:", erro)

                window.alert(
                    "Não foi possível salvar seu progresso. Consulte o console."
                )
            })
        }
    }

    function irParaFase(numero) {
        setParametros({ level: String(numero) })
    }

    const seletor = (
        <div>
            <p className="mb-1 text-xs font-semibold sm:text-sm">
                Fases
            </p>

            <div className="grid grid-cols-5 gap-1.5">
                {FASES.map((_, i) => {
                    const numero = i + 1
                    const bloqueada = numero > faseLiberada

                    const cor =
                        numero === faseAtual
                            ? "bg-[#4779E8]"
                            : numero <= maiorConcluida
                                ? "bg-green-600 hover:bg-green-700"
                                : "bg-[#29395D] hover:bg-[#4779E8]"

                    return (
                        <button
                            key={numero}
                            onClick={() => irParaFase(numero)}
                            disabled={bloqueada}
                            title={
                                bloqueada
                                    ? "Fase bloqueada"
                                    : `Fase ${numero}`
                            }
                            className={`rounded py-1.5 text-xs font-semibold transition-colors ${cor} disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-[#29395D]`}
                        >
                            {bloqueada ? "🔒" : numero}
                        </button>
                    )
                })}
            </div>
        </div>
    )

    return (
        <div className="flex min-h-screen w-full flex-col bg-[#0F1730] text-white">
            <Header />

            <main className="flex flex-1 items-center justify-center px-3 py-6 sm:px-6">
                <div className="w-full max-w-5xl">
                    {carregando ? (
                        <p className="text-center text-sm">
                            Carregando progresso...
                        </p>
                    ) : (
                        <Fase
                            key={faseAtual}
                            numero={faseAtual}
                            concluida={faseAtual <= maiorConcluida}
                            onConcluir={concluirFase}
                            onProxima={() =>
                                irParaFase(faseAtual + 1)
                            }
                            seletor={seletor}
                        />
                    )}

                    <Comments minigameId={3} />
                </div>
            </main>

            {mostrarAviso && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
                    <div
                        role="alertdialog"
                        aria-modal="true"
                        aria-label="Aviso de progresso"
                        className="w-full max-w-sm rounded-lg bg-[#17264B] p-5 text-center shadow-xl"
                    >
                        <p className="text-sm font-semibold sm:text-base">
                            Atenção, sem login seu progresso será perdido
                            ao sair da página
                        </p>

                        <button
                            autoFocus
                            onClick={() => setMostrarAviso(false)}
                            className="mt-4 rounded-full bg-[#4779E8] px-8 py-1.5 text-sm font-semibold transition-colors hover:bg-blue-600"
                        >
                            ENTENDI
                        </button>
                    </div>
                </div>
            )}
        </div>
    )
}

export default LogicGates
