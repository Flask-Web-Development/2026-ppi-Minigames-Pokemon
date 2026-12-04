import { useState, useEffect, useRef } from "react"
import { Link, useSearchParams } from "react-router-dom"
import Header from "../../components/header"
import Comments from "../../components/Comments"
import Footer from "../../components/Footer"
import KarnaughMap from "./KarnaughMap"
import { GuiaPortas, GuiaSimplificacao } from "./LogicGuides"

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
        dica: "Observe as linhas em que a saída vale 1. Basta uma das entradas estar ligada?"
    },
    {
        entradas: ["A", "B"],
        portas: ["AND"],
        saida: ({ A, B }) => A & B,
        dica: "Agora a saída liga em apenas uma situação. Como estão as entradas nesse caso?"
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
        dica: "A saída mostra o contrário do resultado de uma porta que você já conhece."
    },
    {
        entradas: ["A", "B"],
        portas: BASICAS,
        saida: ({ A, B }) => A & (1 - B),
        dica: "A saída liga em apenas uma linha. Será que uma das entradas precisa ser invertida?"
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
        dica: "A saída liga quando as entradas são diferentes. De um mesmo ponto, você pode puxar fios para várias portas."
    },
    {
        entradas: ["A", "B", "C"],
        portas: BASICAS,
        saida: ({ A, B, C }) => (A & B) | (A & C) | (B & C),
        dica: "Pense em uma votação: a saída segue o valor que aparece na maioria das entradas."
    },
    {
        entradas: ["A", "B", "C"],
        portas: ["AND", "OR", "NOT", "NAND", "NOR"],
        saida: ({ A, B, C }) => (A & (1 - C)) | (B & C),
        dica: "C funciona como uma chave de escolha. Compare a saída quando C = 0 e quando C = 1."
    },
    {
        entradas: ["A", "B", "C", "D"],
        portas: Object.keys(PORTAS),
        saida: ({ A, B, C, D }) => (A ^ B) & (1 - (C & D)),
        dica: "Resolva por partes: observe primeiro a dupla A e B e depois a dupla C e D."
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
const PORTA_L = 100
const PORTA_A = 60
const POSICAO_S = { x: 930, y: 260 }
const RAIO_ENCAIXE = 28

function limitar(valor, minimo, maximo) {
    return Math.min(Math.max(valor, minimo), maximo)
}

function posicaoEntrada(indice, total) {
    return {
        x: 70,
        y: ((indice + 1) * ALTURA) / (total + 1)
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

function SimboloPorta({ tipo, traco = "#FFFFFF", preenchimento = "#3A3A3A", comNome = true }) {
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
                    stroke={traco}
                    strokeWidth="3"
                />
            ))}

            <line
                x1={ponta}
                y1="30"
                x2="100"
                y2="30"
                stroke={traco}
                strokeWidth="3"
            />

            <path
                d={corpo}
                fill={preenchimento}
                stroke={traco}
                strokeWidth="3"
                strokeLinejoin="round"
            />

            {(tipo === "XOR" || tipo === "XNOR") && (
                <path
                    d="M 10 6 Q 26 30 10 54"
                    fill="none"
                    stroke={traco}
                    strokeWidth="3"
                />
            )}

            {negada && (
                <circle
                    cx={ponta + 6}
                    cy="30"
                    r="6"
                    fill={preenchimento}
                    stroke={traco}
                    strokeWidth="3"
                />
            )}

            {comNome && <text
                x={tipo === "NOT" ? 40 : 48}
                y="35"
                textAnchor="middle"
                fill={traco}
                fontSize={tipo.length > 3 ? 12 : 14}
                fontWeight="bold"
            >
                {tipo}
            </text>}
        </g>
    )
}

function Pino({ x, y, ativo }) {
    return (
        <circle
            cx={x}
            cy={y}
            r="9"
            fill={ativo ? "#7B9CF0" : "#262626"}
            stroke="#FFFFFF"
            strokeWidth="2.5"
        />
    )
}

function BotaoBarra({ rotulo, children, ...props }) {
    return (
        <button
            type="button"
            aria-label={rotulo}
            title={rotulo}
            className="flex h-9 w-9 items-center justify-center rounded-full text-lg transition-colors hover:bg-white/15"
            {...props}>
            {children}
        </button>
    )
}

function Icone({ d }) {
    return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d={d} />
        </svg>
    )
}

function Fase({ numero, concluida, maiorConcluida, faseLiberada, onConcluir, onIrPara }) {
    const fase = FASES[numero - 1]
    const tabela = gerarTabela(fase)

    const [portas, setPortas] = useState([])
    const [fios, setFios] = useState({})
    const [arraste, setArraste] = useState(null)
    const [resultado, setResultado] = useState(null)
    const [mensagem, setMensagem] = useState("")
    const [mostrarMapa, setMostrarMapa] = useState(false)
    const [mostrarFases, setMostrarFases] = useState(false)

    const svgRef = useRef(null)
    const areaRef = useRef(null)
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
            ponto,
            inicio: { x: evento.clientX, y: evento.clientY },
            cliente: { x: evento.clientX, y: evento.clientY }
        })
    }

    function criarPorta(tipo, posicao) {
        const nova = {
            id: `g${proximoId.current++}`,
            tipo,
            ...posicao
        }

        setPortas((atuais) => [...atuais, nova])
        circuitoMudou()
    }

    function adicionarPorta(tipo) {
        const ordem = portas.length

        criarPorta(tipo, {
            x: 300 + (Math.floor(ordem / 5) % 3) * 160,
            y: 40 + (ordem % 5) * 90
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
                y: limitar(ponto.y - arraste.dy, 20, ALTURA - PORTA_A - 15)
            }
        }

        function mover(evento) {
            if (evento.pointerId !== arraste.pointerId) return

            const ponto = converterPonto(evento)

            const cliente = { x: evento.clientX, y: evento.clientY }

            setArraste((atual) => atual && { ...atual, ponto, cliente })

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

                const area = areaRef.current.getBoundingClientRect()

                const dentroDoCampo =
                    evento.clientX >= area.left &&
                    evento.clientX <= area.right &&
                    evento.clientY >= area.top &&
                    evento.clientY <= area.bottom

                const foiToque = Math.hypot(
                    evento.clientX - arraste.inicio.x,
                    evento.clientY - arraste.inicio.y
                ) < 6

                if (foiToque) {
                    adicionarPorta(arraste.tipo)
                } else if (dentroDoCampo) {
                    criarPorta(arraste.tipo, posicaoDaPorta(ponto))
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
                            "Essa ligação não é permitida, pois o sinal ficaria voltando para a mesma porta."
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
            setMensagem("Falta ligar um fio até a saída S.")
            return
        }

        const saidas = tabela.map((linha) =>
            calcularSinal(fios.S, linha.valores, portas, fios)
        )

        if (saidas.includes(null)) {
            setResultado(null)
            setMensagem(
                "Ainda falta um fio. Confira as entradas das portas que estão ligadas até S."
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
                    : "Muito bem! Seu circuito está correto."
                : `Seu circuito acertou ${acertos} de ${tabela.length} linhas. Veja na tabela onde o resultado ficou diferente e tente de novo.`
        )

        if (passou) {
            onConcluir(numero)
        }
    }

    const portaFantasma =
        arraste?.modo === "nova" ? arraste : null

    const podeAvancar =
        (resultado?.passou || concluida) && numero < TOTAL_FASES

    const classeCartao = "overflow-hidden rounded-lg border border-[#731717]/15 bg-white shadow-sm"

    return (
        <>
            <div className="grid grid-cols-1 items-start gap-3 lg:grid-cols-[minmax(0,1fr)_320px]">

                <section className="min-w-0 overflow-hidden rounded-lg bg-[#262626] shadow-md">
                    <div className="relative flex flex-wrap items-center gap-x-3 gap-y-2 bg-[#731717] px-3 py-2 text-white">
                        <Link
                            to="/"
                            aria-label="Voltar ao início"
                            title="Voltar ao início"
                            className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-white/15">
                            <Icone d="M19 12H5M11 6l-6 6 6 6" />
                        </Link>

                        <p className="text-sm font-bold sm:text-base">MagneGates</p>

                        <div className="flex items-center rounded-full bg-black/25">
                            <button
                                type="button"
                                aria-label="Fase anterior"
                                onClick={() => onIrPara(numero - 1)}
                                disabled={numero <= 1}
                                className="h-8 w-8 rounded-full text-lg hover:bg-white/15 disabled:opacity-30">
                                ‹
                            </button>

                            <select
                                aria-label="Escolher fase"
                                value={numero}
                                onChange={(e) => onIrPara(Number(e.target.value))}
                                className="cursor-pointer bg-transparent px-1 text-sm font-semibold">
                                {FASES.map((_, i) => (
                                    <option key={i} value={i + 1} disabled={i + 1 > faseLiberada} className="text-black">
                                        Fase {i + 1}
                                    </option>
                                ))}
                            </select>

                            <button
                                type="button"
                                aria-label="Próxima fase"
                                onClick={() => onIrPara(numero + 1)}
                                disabled={numero >= faseLiberada}
                                className="h-8 w-8 rounded-full text-lg hover:bg-white/15 disabled:opacity-30">
                                ›
                            </button>
                        </div>

                        <div className="ml-auto flex items-center gap-1">
                            <BotaoBarra
                                rotulo="Ver todas as fases"
                                aria-expanded={mostrarFases}
                                onClick={() => setMostrarFases((atual) => !atual)}>
                                <Icone d="M5 7h14M5 12h14M5 17h14" />
                            </BotaoBarra>
                            <BotaoBarra rotulo="Recomeçar circuito" onClick={limparCircuito}>
                                <Icone d="M20 12a8 8 0 1 1-2.4-5.7M20 4v5h-5" />
                            </BotaoBarra>
                            <BotaoBarra rotulo="Testar circuito" onClick={verificar}>
                                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true">
                                    <path d="M7 4l13 8-13 8z" />
                                </svg>
                            </BotaoBarra>
                        </div>
                    </div>

                    {mostrarFases && (
                        <div className="grid grid-cols-5 gap-2 bg-[#5C1212] p-3 sm:grid-cols-10">
                            {FASES.map((_, i) => {
                                const fasePosicao = i + 1
                                const bloqueada = fasePosicao > faseLiberada

                                const cor =
                                    fasePosicao === numero
                                        ? "bg-white text-[#731717]"
                                        : fasePosicao <= maiorConcluida
                                            ? "bg-green-600 text-white"
                                            : "bg-white/15 text-white"

                                return (
                                    <button
                                        key={fasePosicao}
                                        type="button"
                                        disabled={bloqueada}
                                        onClick={() => {
                                            setMostrarFases(false)
                                            onIrPara(fasePosicao)
                                        }}
                                        title={bloqueada ? "Fase bloqueada" : `Fase ${fasePosicao}`}
                                        className={`rounded-md py-1.5 text-xs font-bold disabled:cursor-not-allowed disabled:opacity-40 ${cor}`}>
                                        {bloqueada ? "🔒" : fasePosicao}
                                    </button>
                                )
                            })}
                        </div>
                    )}

                    <div ref={areaRef} className="w-full overflow-x-auto">
                        <svg
                            ref={svgRef}
                            viewBox={`0 0 ${LARGURA} ${ALTURA}`}
                            className="block w-full min-w-[640px] select-none">
                            {portas.length === 0 && (
                                <text x={LARGURA / 2} y={ALTURA / 2 + 5} textAnchor="middle" fill="#FFFFFF" opacity="0.8" fontSize="16" pointerEvents="none">
                                    Arraste as portas até aqui
                                </text>
                            )}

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

                        </svg>
                    </div>

                    <p
                        aria-live="polite"
                        className={`min-h-[2.75rem] border-t border-white/10 px-4 py-3 text-center text-sm font-semibold ${
                            resultado?.passou
                                ? "text-green-400"
                                : mensagem
                                    ? "text-yellow-300"
                                    : "text-white/60"
                        }`}>
                        {mensagem || "Monte o circuito e clique em ▶ para testar."}
                    </p>

                    {podeAvancar && (
                        <div className="flex justify-center pb-3">
                            <button
                                type="button"
                                onClick={() => onIrPara(numero + 1)}
                                className="rounded-full bg-green-600 px-6 py-2 text-sm font-semibold text-white hover:bg-green-700">
                                Próxima fase
                            </button>
                        </div>
                    )}
                </section>

                <aside className="flex flex-col gap-3">
                    <div className={`order-2 lg:order-1 ${classeCartao}`}>
                        <div className="bg-[#731717] px-3 py-3 text-white">
                            <p className="text-sm font-bold text-[#EEFF07]">Fase {numero}</p>
                            <p className="mt-1 text-sm font-bold">Monte um circuito que produza os resultados da coluna S</p>
                            <p className="mt-1 text-xs text-white/85">{fase.dica}</p>
                        </div>

                        <div className="p-3">
                            <p className="mb-2 text-center text-xs font-bold">Tabela-verdade</p>
                            <table className="w-full overflow-hidden rounded-md text-center text-xs">
                                <thead className="bg-[#731717] text-white">
                                    <tr>
                                        {fase.entradas.map((nome) => (
                                            <th key={nome} className="py-1.5">{nome}</th>
                                        ))}
                                        <th className="py-1.5">S</th>
                                        {resultado && <th className="py-1.5">Sua saída</th>}
                                    </tr>
                                </thead>

                                <tbody className="bg-[#FFE5E5]">
                                    {tabela.map((linha, i) => (
                                        <tr key={i} className="border-b border-white">
                                            {fase.entradas.map((nome) => (
                                                <td key={nome} className="py-1">{linha.valores[nome]}</td>
                                            ))}
                                            <td className="py-1 font-bold">{linha.esperado}</td>
                                            {resultado && (
                                                <td
                                                    className={`py-1 font-bold ${
                                                        resultado.saidas[i] === linha.esperado
                                                            ? "text-green-700"
                                                            : "text-red-600"
                                                    }`}>
                                                    {resultado.saidas[i]}{" "}
                                                    {resultado.saidas[i] === linha.esperado ? "✓" : "✗"}
                                                </td>
                                            )}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <div className={`order-1 p-3 lg:order-2 ${classeCartao}`}>
                        <p className="mb-3 text-center text-xs font-bold">Portas lógicas</p>

                        <div className="grid grid-cols-3 gap-2">
                            {fase.portas.map((tipo) => (
                                <button
                                    key={tipo}
                                    type="button"
                                    aria-label={`Adicionar porta ${tipo}`}
                                    onPointerDown={(e) => pegarNovaPorta(e, tipo)}
                                    onClick={(e) => {
                                        if (e.detail === 0) adicionarPorta(tipo)
                                    }}
                                    className="flex cursor-grab touch-none select-none flex-col items-center rounded-lg border border-[#731717]/30 bg-white px-1 py-2 hover:bg-[#FFE5E5]">
                                    <span className="text-[11px] font-bold">{tipo}</span>
                                    <svg viewBox="0 0 100 60" className="mt-1 h-8 w-full" aria-hidden="true">
                                        <SimboloPorta tipo={tipo} traco="#731717" preenchimento="#FFFFFF" comNome={false} />
                                    </svg>
                                </button>
                            ))}
                        </div>

                        <button
                            type="button"
                            onClick={limparCircuito}
                            className="mt-3 rounded-full bg-[#731717] px-5 py-1.5 text-xs font-semibold text-white hover:bg-[#8F1D1D]">
                            Limpar
                        </button>
                    </div>

                    <details className={`group order-3 ${classeCartao}`}>
                        <summary className="flex cursor-pointer list-none items-center justify-between px-3 py-3 text-sm font-bold">
                            Como jogar
                            <span className="transition-transform group-open:rotate-180">▾</span>
                        </summary>

                        <div className="space-y-2 px-3 pb-3 text-xs leading-relaxed">
                            <p><span className="font-bold">Objetivo:</span> montar um circuito em que a saída S mostre os mesmos resultados da tabela-verdade, em todas as linhas. Nos sinais, 0 significa desligado e 1 significa ligado.</p>
                            <ol className="list-decimal space-y-1 pl-4">
                                <li>Arraste uma porta até o campo, ou toque nela para adicioná-la.</li>
                                <li>Para criar um fio, arraste a partir do ponto de uma entrada (como A) ou da saída de uma porta. Solte na entrada de outra porta ou em S.</li>
                                <li>Quando terminar, clique em ▶, no topo do jogo, para testar o circuito.</li>
                            </ol>
                            <p><span className="font-bold">Para corrigir:</span> clique em um fio para apagá-lo ou no × vermelho para remover uma porta. Para recomeçar, use o botão ⟳ ou o botão Limpar.</p>
                            <p>No celular, deslize o campo para o lado para vê-lo por inteiro.</p>
                            <p><span className="font-bold">Precisa de ajuda?</span> Consulte as ferramentas abaixo do jogo: o mapa de Karnaugh, o guia das portas lógicas e o guia de simplificação de expressões.</p>
                        </div>
                    </details>
                </aside>
            </div>

            {portaFantasma && (
                <svg
                    viewBox="0 0 100 60"
                    className="pointer-events-none fixed z-40 h-12 w-20 -translate-x-1/2 -translate-y-1/2 opacity-80 drop-shadow-lg"
                    style={{ left: portaFantasma.cliente.x, top: portaFantasma.cliente.y }}>
                    <SimboloPorta tipo={portaFantasma.tipo} />
                </svg>
            )}

            <div className="mt-4">
                <button
                    type="button"
                    onClick={() => setMostrarMapa((atual) => !atual)}
                    aria-expanded={mostrarMapa}
                    className="w-full rounded-lg bg-[#731717] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#8F1D1D]">
                    {mostrarMapa ? "OCULTAR MAPA DE KARNAUGH" : "EXIBIR MAPA DE KARNAUGH"}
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
                    "Não conseguimos salvar seu progresso. Quando você voltar, esta fase poderá aparecer como não concluída."
                )
            })
        }
    }

    function irParaFase(numero) {
        setParametros({ level: String(numero) })
    }

    return (
        <div
            className="flex min-h-screen w-full flex-col bg-[#FFE5E5] text-[#18244B]"
            style={{ fontFamily: "'Inter', sans-serif" }}>
            <Header />

            <main className="mx-auto w-full max-w-[1440px] flex-1 px-3 py-6 sm:px-6 lg:px-8 lg:py-10">
                {carregando ? (
                    <p className="text-center text-sm">
                        Carregando seu progresso...
                    </p>
                ) : (
                    <>
                        <Fase
                            key={faseAtual}
                            numero={faseAtual}
                            concluida={faseAtual <= maiorConcluida}
                            maiorConcluida={maiorConcluida}
                            faseLiberada={faseLiberada}
                            onConcluir={concluirFase}
                            onIrPara={irParaFase}
                        />

                        <div className="mt-3 space-y-3">
                            <GuiaPortas portas={PORTAS} Simbolo={SimboloPorta} />
                            <GuiaSimplificacao />
                        </div>
                    </>
                )}

                <div className="mt-8">
                    <Comments minigameId={ID_MINIGAME} />
                </div>
            </main>

            <Footer />

            {mostrarAviso && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
                    <div
                        role="alertdialog"
                        aria-modal="true"
                        aria-label="Aviso de progresso"
                        className="w-full max-w-sm rounded-lg bg-white p-5 text-center text-[#18244B] shadow-xl"
                    >
                        <p className="text-sm font-semibold sm:text-base">
                            Atenção: sem fazer login, você perderá seu
                            progresso ao sair da página.
                        </p>

                        <button
                            autoFocus
                            onClick={() => setMostrarAviso(false)}
                            className="mt-4 rounded-full bg-[#731717] px-8 py-1.5 text-sm font-semibold text-white transition-colors hover:bg-[#8F1D1D]"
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
