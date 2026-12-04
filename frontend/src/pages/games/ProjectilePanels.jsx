
export const CARTAO = "rounded-lg border border-[#731717]/15 bg-white shadow-sm"
export const CORES_RASTRO = ["#FB923C", "#C084FC", "#4ADE80"]

export const formatar = (valor, casas = 1) =>
    valor.toLocaleString("pt-BR", {
        minimumFractionDigits: casas,
        maximumFractionDigits: casas
    })

const EXPERIMENTOS = [
    {
        titulo: "1. Dois ângulos, mesmo alcance",
        texto: "Compare lançamentos com velocidades e gravidades iguais, mas ângulos diferentes.",
        opcoes: [
            { rotulo: "Preparar 30°", valores: { angulo: 30, velocidade: 20, gravidade: 10 } },
            { rotulo: "Preparar 60°", valores: { angulo: 60, velocidade: 20, gravidade: 10 } }
        ],
        explicacao: "Nos dois lançamentos, a velocidade inicial é 20 m/s e a gravidade é 10 m/s². O alcance horizontal é aproximadamente 34,6 m em ambos. Com 60°, a altura máxima é 15 m e o tempo teórico de voo é 3,5 s. Com 30°, a altura máxima é 5 m e o tempo é 2 s. Isso acontece porque os ângulos são complementares."
    },
    {
        titulo: "2. Qual ângulo vai mais longe?",
        texto: "Compare três ângulos mantendo a velocidade inicial e a gravidade constantes.",
        opcoes: [
            { rotulo: "Preparar 40°", valores: { angulo: 40, velocidade: 20, gravidade: 10 } },
            { rotulo: "Preparar 45°", valores: { angulo: 45, velocidade: 20, gravidade: 10 } },
            { rotulo: "Preparar 50°", valores: { angulo: 50, velocidade: 20, gravidade: 10 } }
        ],
        explicacao: "Os três lançamentos utilizam velocidade inicial de 20 m/s e gravidade de 10 m/s². Com 40° ou 50°, o alcance é aproximadamente 39,4 m. Com 45°, chega a 40 m. Nesse modelo ideal, sem resistência do ar e com retorno à altura inicial, 45° proporciona o maior alcance."
    },
    {
        titulo: "3. E se a gravidade mudar?",
        texto: "Observe o efeito de reduzir a gravidade pela metade, mantendo o ângulo e a velocidade inicial.",
        opcoes: [
            { rotulo: "Preparar g = 10", valores: { angulo: 45, velocidade: 20, gravidade: 10 } },
            { rotulo: "Preparar g = 5", valores: { angulo: 45, velocidade: 20, gravidade: 5 } }
        ],
        explicacao: "Nos dois lançamentos, a velocidade inicial é 20 m/s e o ângulo é 45°. Quando a gravidade passa de 10 para 5 m/s², o tempo teórico de voo dobra, de 2,8 s para 5,7 s. A altura máxima passa de 10 m para 20 m e o alcance horizontal passa de 40 m para 80 m."
    },
    {
        titulo: "4. O que acontece no topo?",
        texto: "Observe as componentes da velocidade durante a subida e a descida. Tente pausar perto do ponto mais alto.",
        opcoes: [
            {
                rotulo: "Preparar em câmera lenta",
                valores: { angulo: 70, velocidade: 20, gravidade: 10 },
                observar: true
            }
        ],
        explicacao: "A componente vertical da velocidade diminui até chegar a zero no ponto mais alto. Depois, passa a apontar para baixo. A componente horizontal permanece constante, pois não consideramos resistência do ar. Portanto, a Pokébola continua se deslocando horizontalmente mesmo no topo."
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
        texto: "Sem resistência do ar, nada acelera nem freia a bola na horizontal. Ela percorre distâncias iguais em intervalos de tempo iguais. É um movimento uniforme.",
        formula: "distância = vx · t"
    },
    {
        titulo: "Para cima e para baixo: a gravidade age",
        texto: "A gravidade produz uma aceleração vertical constante para baixo. Durante a subida, a velocidade vertical diminui até chegar a zero no ponto mais alto. Depois, torna-se negativa e aumenta em módulo durante a descida.",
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
            nome: "Tempo teórico de voo",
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
            nome: "Alcance horizontal",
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
            <p className="mt-1 text-center text-[11px] text-gray-600">
                Com os valores que você escolheu
            </p>

            <div className="mt-3 rounded-md border border-[#731717]/15 bg-[#FFE5E5] p-2">
                <p className="text-center text-[11px] font-bold text-[#731717]">
                    Condições do lançamento
                </p>

                <div className="mt-2 grid grid-cols-3 gap-1 text-center">
                    <div>
                        <p className="text-[10px] text-gray-600">Ângulo</p>
                        <p className="text-xs font-bold">{parametros.angulo}°</p>
                    </div>

                    <div>
                        <p className="text-[10px] text-gray-600">Velocidade inicial</p>
                        <p className="text-xs font-bold">{v0} m/s</p>
                    </div>

                    <div>
                        <p className="text-[10px] text-gray-600">Gravidade</p>
                        <p className="text-xs font-bold">{g} m/s²</p>
                    </div>
                </div>
            </div>

            <div className="mt-3 space-y-2">
                {passos.map((passo) => {
                    const oculto = passo.escondido && !revelado

                    return (
                        <div key={passo.nome} className="rounded-md bg-[#FFE5E5] p-2">
                            <p className="text-[11px] font-semibold">{passo.nome}</p>
                            <p className="text-xs font-bold text-[#731717]">
                                {passo.formula}
                            </p>
                            <p className="mt-1 text-[11px] tabular-nums">
                                = {revelado && passo.contaRevelada
                                    ? passo.contaRevelada
                                    : passo.conta}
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
                    ? "T, H e A representam o lançamento teórico completo, até a bola retornar à altura inicial. As contas intermediárias utilizam valores arredondados."
                    : "Desafio: tente calcular os valores com ? antes de lançar. Eles aparecem ao final do lançamento."}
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
                        className="rounded-full border border-[#731717] px-4 py-1 text-xs font-semibold text-[#731717] hover:bg-[#FFE5E5]"
                    >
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
                        <table className="w-full min-w-[760px] text-center text-xs sm:text-sm">
                            <thead className="bg-[#731717] text-white">
                                <tr>
                                    {[
                                        "Nº",
                                        "Ângulo",
                                        "Velocidade inicial",
                                        "Gravidade",
                                        "Tempo teórico",
                                        "Altura máx.",
                                        "Alcance horizontal",
                                        "Resultado"
                                    ].map((titulo) => (
                                        <th key={titulo} className="px-2 py-2">
                                            {titulo}
                                        </th>
                                    ))}
                                </tr>
                            </thead>

                            <tbody className="tabular-nums">
                                {lancamentos.map((item) => (
                                    <tr
                                        key={item.numero}
                                        className="border-b border-[#FFE5E5]"
                                    >
                                        <td className="px-2 py-1.5 font-bold">
                                            <span
                                                className="mr-1 inline-block h-2.5 w-2.5 rounded-full"
                                                style={{
                                                    backgroundColor: CORES_RASTRO[
                                                        item.numero % CORES_RASTRO.length
                                                    ]
                                                }}
                                            />
                                            {item.numero}
                                        </td>

                                        <td className="px-2 py-1.5">{item.angulo}°</td>
                                        <td className="px-2 py-1.5">
                                            {item.velocidade} m/s
                                        </td>
                                        <td className="px-2 py-1.5">
                                            {item.gravidade} m/s²
                                        </td>
                                        <td className="px-2 py-1.5">
                                            {formatar(item.tempo)} s
                                        </td>
                                        <td className="px-2 py-1.5">
                                            {formatar(item.altura)} m
                                        </td>
                                        <td className="px-2 py-1.5 font-bold">
                                            {formatar(item.alcance)} m
                                        </td>
                                        <td className="px-2 py-1.5">
                                            {item.capturou ? "Capturou" : "Errou"}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <p className="mt-2 text-xs leading-relaxed text-gray-600">
                        A velocidade inicial representa a rapidez da Pokébola no instante em que deixa o lançador. O tempo, a altura máxima e o alcance são resultados teóricos, calculados considerando a trajetória completa até a altura inicial. Se um Pokémon for capturado antes, a animação será interrompida, mas os valores teóricos permanecerão na tabela.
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
                Escolha um teste, tente prever o resultado, lance a Pokébola e compare os valores. Os botões ajustam os controles para você.
            </p>

            <div className="mt-3 rounded-lg border border-[#731717]/20 bg-[#FFE5E5] p-3 text-sm leading-relaxed">
                <p className="font-bold text-[#731717]">
                    Sobre a força de lançamento
                </p>

                <p className="mt-1 text-[#18244B]/80">
                    A força resultante aplicada durante o lançamento produz a
                    aceleração da Pokébola e contribui para sua velocidade inicial.
                    Neste jogo, começamos a análise quando ela já saiu do lançador.
                    Por isso, utilizamos a velocidade inicial como condição de
                    entrada, e não calculamos a força aplicada.
                </p>

                <p className="mt-2 text-[#18244B]/80">
                    Para determinar a força média resultante, precisaríamos conhecer
                    a massa da Pokébola e o intervalo de tempo em que sua velocidade
                    foi alterada. Também seria necessário considerar as demais forças
                    atuantes. Sem essas informações, não existe um valor único de
                    força que possamos apresentar.
                </p>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-gray-500">
                As comparações consideram o modelo ideal de lançamento oblíquo,
                sem resistência do ar e com retorno à altura inicial.
            </p>

            <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
                {EXPERIMENTOS.map((experimento) => (
                    <div
                        key={experimento.titulo}
                        className="rounded-lg border border-[#731717]/30 p-3"
                    >
                        <p className="text-sm font-bold text-[#731717]">
                            {experimento.titulo}
                        </p>

                        <p className="mt-1 text-sm leading-relaxed">
                            {experimento.texto}
                        </p>

                        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                            {experimento.opcoes.map((opcao) => (
                                <button
                                    key={opcao.rotulo}
                                    type="button"
                                    disabled={bloqueado}
                                    onClick={() => onPreparar(opcao)}
                                    className="rounded-lg bg-[#731717] px-3 py-2 text-left text-white transition-colors hover:bg-[#8F1D1D] disabled:opacity-40"
                                >
                                    <span className="block text-xs font-bold">
                                        {opcao.rotulo}
                                    </span>

                                    <span className="mt-1 block text-[10px] text-white/85">
                                        θ = {opcao.valores.angulo}°
                                    </span>

                                    <span className="block text-[10px] text-white/85">
                                        v₀ = {opcao.valores.velocidade} m/s
                                    </span>

                                    <span className="block text-[10px] text-white/85">
                                        g = {opcao.valores.gravidade} m/s²
                                    </span>
                                </button>
                            ))}
                        </div>

                        <details className="mt-3 text-sm">
                            <summary className="cursor-pointer font-semibold text-[#731717]">
                                Ver explicação
                            </summary>

                            <p className="mt-2 rounded-md bg-[#FFE5E5] p-3 leading-relaxed">
                                {experimento.explicacao}
                            </p>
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
            <p className="text-base font-bold">
                Entenda o lançamento oblíquo
            </p>

            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
                {CONCEITOS.map((conceito) => (
                    <div
                        key={conceito.titulo}
                        className="flex flex-col rounded-lg bg-[#FFE5E5] p-3"
                    >
                        <p className="text-sm font-bold text-[#731717]">
                            {conceito.titulo}
                        </p>

                        <p className="mt-1 text-sm leading-relaxed">
                            {conceito.texto}
                        </p>

                        <p className="mt-auto pt-3">
                            <span className="block rounded-md bg-white p-2 text-center text-sm font-bold">
                                {conceito.formula}
                            </span>
                        </p>
                    </div>
                ))}
            </div>

            <p className="mt-3 text-xs leading-relaxed text-gray-600">
                <span className="font-bold">Símbolos:</span> v₀ é a velocidade
                inicial; θ é o ângulo; g é a aceleração da gravidade; t é o tempo;
                vx é a velocidade horizontal; vy é a velocidade vertical; v₀y é
                a componente vertical da velocidade inicial; h é a altura em
                relação ao ponto de lançamento.
            </p>
        </div>
    )
}
