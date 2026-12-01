export const CARTAO = "rounded-lg border border-[#731717]/15 bg-white shadow-sm"
export const CORES_RASTRO = ["#FB923C", "#C084FC", "#4ADE80"]

export const formatar = (valor, casas = 1) =>
    valor.toLocaleString("pt-BR", { minimumFractionDigits: casas, maximumFractionDigits: casas })

const EXPERIMENTOS = [
    {
        titulo: "1. Dois ângulos, mesmo alcance",
        texto: "Lance com 30° e depois com 60°. Compare o alcance, a altura máxima e o tempo no ar.",
        opcoes: [
            { rotulo: "Preparar 30°", valores: { angulo: 30, velocidade: 20, gravidade: 10 } },
            { rotulo: "Preparar 60°", valores: { angulo: 60, velocidade: 20, gravidade: 10 } }
        ],
        explicacao: "O alcance é o mesmo: 34,6 m. Com 60°, a bola sobe mais (15,0 m contra 5,0 m) e fica mais tempo no ar (3,5 s contra 2,0 s). Com 30°, ela anda para o lado mais depressa. Isso acontece com pares de ângulos que somam 90°."
    },
    {
        titulo: "2. Qual ângulo vai mais longe?",
        texto: "Mantenha a mesma velocidade e lance com 40°, 45° e 50°.",
        opcoes: [
            { rotulo: "Preparar 40°", valores: { angulo: 40, velocidade: 20, gravidade: 10 } },
            { rotulo: "Preparar 45°", valores: { angulo: 45, velocidade: 20, gravidade: 10 } },
            { rotulo: "Preparar 50°", valores: { angulo: 50, velocidade: 20, gravidade: 10 } }
        ],
        explicacao: "Com 45°, o alcance é de 40,0 m. Com 40° ou 50°, é de 39,4 m. O ângulo de 45° equilibra o tempo no ar e a velocidade para o lado. Isso vale sem resistência do ar e quando a bola termina na mesma altura de onde saiu."
    },
    {
        titulo: "3. E se a gravidade mudar?",
        texto: "Use o mesmo ângulo e a mesma velocidade. Lance com gravidade 10 e depois com 5.",
        opcoes: [
            { rotulo: "Preparar g = 10", valores: { angulo: 45, velocidade: 20, gravidade: 10 } },
            { rotulo: "Preparar g = 5", valores: { angulo: 45, velocidade: 20, gravidade: 5 } }
        ],
        explicacao: "Com metade da gravidade, o tempo no ar dobra (de 2,8 s para 5,7 s), a altura máxima dobra (de 10 m para 20 m) e o alcance também dobra (de 40 m para 80 m)."
    },
    {
        titulo: "4. O que acontece no topo?",
        texto: "Observe as setas em câmera lenta. Pause perto do ponto mais alto.",
        opcoes: [
            { rotulo: "Preparar em câmera lenta", valores: { angulo: 70, velocidade: 20, gravidade: 10 }, observar: true }
        ],
        explicacao: "A seta azul diminui até sumir no ponto mais alto e depois aparece apontando para baixo. A seta amarela não muda. No topo, a bola não está parada: ela continua indo para o lado."
    }
]

const CONCEITOS = [
    {
        titulo: "Dois movimentos ao mesmo tempo",
        texto: "No lançamento oblíquo, a bola vai para o lado enquanto sobe e desce. Para entender, estudamos cada parte separadamente.",
        formula: "lado + cima e baixo"
    },
    {
        titulo: "Para o lado: nada muda",
        texto: "Sem resistência do ar, nada acelera nem freia a bola na horizontal. Ela anda a mesma distância a cada segundo. É um movimento uniforme.",
        formula: "distância = vx · t"
    },
    {
        titulo: "Para cima e para baixo: a gravidade age",
        texto: "A cada segundo, a velocidade vertical diminui o valor de g. Quando chega a zero, a bola está no topo. Depois, passa a descer cada vez mais rápido. É um movimento uniformemente variado.",
        formula: "vy = v₀y − g · t"
    },
    {
        titulo: "O desenho do caminho",
        texto: "A altura depende do tempo e da gravidade. Juntando essa mudança com o avanço para o lado, o caminho forma uma curva chamada parábola.",
        formula: "h = v₀y · t − g · t² / 2"
    }
]

export function Formulas({ parametros, revelado }) {
    const radianos = (parametros.angulo * Math.PI) / 180
    const vx = parametros.velocidade * Math.cos(radianos)
    const vy = parametros.velocidade * Math.sin(radianos)
    const tempo = (2 * vy) / parametros.gravidade
    const altura = vy ** 2 / (2 * parametros.gravidade)
    const alcance = vx * tempo
    const v0 = formatar(parametros.velocidade, 0)
    const g = formatar(parametros.gravidade, 0)

    const passos = [
        {
            nome: "Velocidade para o lado",
            formula: "vx = v₀ · cos θ",
            conta: `${v0} · cos ${parametros.angulo}°`,
            valor: `${formatar(vx)} m/s`
        },
        {
            nome: "Velocidade para cima no início",
            formula: "v₀y = v₀ · sen θ",
            conta: `${v0} · sen ${parametros.angulo}°`,
            valor: `${formatar(vy)} m/s`
        },
        {
            nome: "Tempo no ar",
            formula: "T = 2 · v₀y / g",
            conta: `2 · ${formatar(vy)} / ${g}`,
            valor: `${formatar(tempo)} s`,
            escondido: true
        },
        {
            nome: "Altura máxima",
            formula: "H = v₀y² / (2 · g)",
            conta: `${formatar(vy)}² / (2 · ${g})`,
            valor: `${formatar(altura)} m`,
            escondido: true
        },
        {
            nome: "Alcance",
            formula: "A = vx · T",
            conta: `${formatar(vx)} · T`,
            contaRevelada: `${formatar(vx)} · ${formatar(tempo)}`,
            valor: `${formatar(alcance)} m`,
            escondido: true
        }
    ]

    return (
        <div className={`p-3 ${CARTAO}`}>
            <p className="text-center text-sm font-bold">Fórmulas</p>
            <p className="mt-1 text-center text-[11px] text-gray-600">Com os valores que você escolheu</p>

            <div className="mt-3 space-y-2">
                {passos.map((passo) => {
                    const oculto = passo.escondido && !revelado

                    return (
                        <div key={passo.nome} className="rounded-md bg-[#FFE5E5] p-2">
                            <p className="text-[11px] font-semibold">{passo.nome}</p>
                            <p className="text-xs font-bold text-[#731717]">{passo.formula}</p>
                            <p className="mt-1 text-[11px] tabular-nums">
                                = {revelado && passo.contaRevelada ? passo.contaRevelada : passo.conta}
                            </p>
                            <p className="text-sm font-bold tabular-nums">
                                = {oculto ? "?" : passo.valor}
                            </p>
                        </div>
                    )
                })}
            </div>

            <p className="mt-3 text-[11px] leading-relaxed text-gray-600">
                {revelado
                    ? "T, H e A são do lançamento completo, até a bola voltar à altura de onde saiu. As contas usam valores arredondados."
                    : "Desafio: tente calcular os valores com ? antes de lançar. Eles aparecem no fim do lançamento."}
            </p>
        </div>
    )
}

export function Historico({ lancamentos, onLimpar }) {
    return (
        <div className={`p-4 ${CARTAO}`}>
            <div className="flex items-center justify-between gap-2">
                <p className="text-base font-bold">Seus últimos lançamentos</p>
                {lancamentos.length > 0 && (
                    <button
                        type="button"
                        onClick={onLimpar}
                        className="rounded-full border border-[#731717] px-4 py-1 text-xs font-semibold text-[#731717] hover:bg-[#FFE5E5]">
                        Limpar
                    </button>
                )}
            </div>

            {lancamentos.length === 0 ? (
                <p className="mt-2 text-sm text-gray-600">
                    Faça um lançamento para começar. Depois, mude um controle por vez e compare os resultados aqui.
                </p>
            ) : (
                <>
                    <div className="mt-3 overflow-x-auto">
                        <table className="w-full min-w-[560px] text-center text-xs sm:text-sm">
                            <thead className="bg-[#731717] text-white">
                                <tr>
                                    {["Nº", "Ângulo", "Velocidade", "Gravidade", "Tempo no ar", "Altura máx.", "Alcance", "Resultado"].map((titulo) => (
                                        <th key={titulo} className="px-2 py-2">{titulo}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="tabular-nums">
                                {lancamentos.map((item) => (
                                    <tr key={item.numero} className="border-b border-[#FFE5E5]">
                                        <td className="px-2 py-1.5 font-bold">
                                            <span
                                                className="mr-1 inline-block h-2.5 w-2.5 rounded-full"
                                                style={{ backgroundColor: CORES_RASTRO[item.numero % CORES_RASTRO.length] }}
                                            />
                                            {item.numero}
                                        </td>
                                        <td>{item.angulo}°</td>
                                        <td>{item.velocidade} m/s</td>
                                        <td>{item.gravidade} m/s²</td>
                                        <td>{formatar(item.tempo)} s</td>
                                        <td>{formatar(item.altura)} m</td>
                                        <td className="font-bold">{formatar(item.alcance)} m</td>
                                        <td>{item.capturou ? "Capturou" : "Errou"}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    <p className="mt-2 text-xs text-gray-600">
                        Tempo, altura e alcance mostram o lançamento completo, mesmo quando um Pokémon é capturado no caminho. As cores dos três mais recentes combinam com os rastros do jogo.
                    </p>
                </>
            )}
        </div>
    )
}

export function Experimentos({ bloqueado, onPreparar }) {
    return (
        <div className={`p-4 ${CARTAO}`}>
            <p className="text-base font-bold">Experimente e descubra</p>
            <p className="mt-1 text-sm text-gray-600">
                Escolha um teste, tente adivinhar o resultado, lance a Pokébola e compare na tabela. Os botões ajustam os controles para você.
            </p>

            <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
                {EXPERIMENTOS.map((experimento) => (
                    <div key={experimento.titulo} className="rounded-lg border border-[#731717]/30 p-3">
                        <p className="text-sm font-bold text-[#731717]">{experimento.titulo}</p>
                        <p className="mt-1 text-sm leading-relaxed">{experimento.texto}</p>

                        <div className="mt-2 flex flex-wrap gap-2">
                            {experimento.opcoes.map((opcao) => (
                                <button
                                    key={opcao.rotulo}
                                    type="button"
                                    disabled={bloqueado}
                                    onClick={() => onPreparar(opcao)}
                                    className="rounded-full bg-[#731717] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#8F1D1D] disabled:opacity-40">
                                    {opcao.rotulo}
                                </button>
                            ))}
                        </div>

                        <details className="mt-2 text-sm">
                            <summary className="cursor-pointer font-semibold">Já testei, ver explicação</summary>
                            <p className="mt-1 rounded-md bg-[#FFE5E5] p-2 leading-relaxed">{experimento.explicacao}</p>
                        </details>
                    </div>
                ))}
            </div>
        </div>
    )
}

export function Conceitos() {
    return (
        <div className={`p-4 ${CARTAO}`}>
            <p className="text-base font-bold">Entenda o lançamento oblíquo</p>

            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
                {CONCEITOS.map((conceito) => (
                    <div key={conceito.titulo} className="flex flex-col rounded-lg bg-[#FFE5E5] p-3">
                        <p className="text-sm font-bold text-[#731717]">{conceito.titulo}</p>
                        <p className="mt-1 text-sm leading-relaxed">{conceito.texto}</p>
                        <p className="mt-auto pt-3">
                            <span className="block rounded-md bg-white p-2 text-center text-sm font-bold">{conceito.formula}</span>
                        </p>
                    </div>
                ))}
            </div>

            <p className="mt-3 text-xs leading-relaxed text-gray-600">
                <span className="font-bold">Símbolos:</span> v₀ é a velocidade inicial; θ é o ângulo; g é a gravidade; t é o tempo; vx é a velocidade para o lado; vy é a velocidade para cima ou para baixo; v₀y é o valor de vy no início; h é a altura em relação ao ponto de lançamento.
            </p>
        </div>
    )
}
