import { ALTURA_REFERENCIA, ESCALA_PX_METRO, RAIO_POKEMON, LARGURA } from "./energyPhysics"

export const CARTAO = "rounded-lg border border-[#731717]/15 bg-white shadow-sm"

export const formatar = (valor, casas = 1) =>
    valor.toLocaleString("pt-BR", { minimumFractionDigits: casas, maximumFractionDigits: casas })

const EXPERIMENTOS = [
    {
        titulo: "1. O peso muda a corrida?",
        texto: "Na Rampa, solte o Pokémon com 1 kg e depois com 5 kg. Compare a velocidade na tabela.",
        opcoes: [
            { rotulo: "Preparar 1 kg", valores: { pista: "rampa", massa: 1, friccao: 0, gravidade: 9.8 } },
            { rotulo: "Preparar 5 kg", valores: { pista: "rampa", massa: 5, friccao: 0, gravidade: 9.8 } }
        ],
        explicacao: "A corrida é igual: a velocidade máxima é 10,4 m/s nos dois casos. Só as energias mudam, e com 5 kg elas são 5 vezes maiores. O peso aumenta a energia guardada, mas também aumenta a energia necessária para se mover, então um compensa o outro."
    },
    {
        titulo: "2. O que a resistência faz?",
        texto: "No Vale, solte o Pokémon sem resistência e depois com resistência. Veja até onde ele sobe do outro lado.",
        opcoes: [
            { rotulo: "Sem resistência", valores: { pista: "vale", massa: 1, friccao: 0, gravidade: 9.8 } },
            { rotulo: "Com resistência", valores: { pista: "vale", massa: 1, friccao: 0.05, gravidade: 9.8 } }
        ],
        explicacao: "Sem resistência, ele sobe de volta até a altura de onde saiu (cerca de 10,8 m) e fica balançando para sempre. Com resistência, cada subida é menor: 9,1 m, depois 7,7 m, e assim por diante. É que parte da energia vira calor a cada passagem. Use ⟳ para parar o balanço."
    },
    {
        titulo: "3. E em outro planeta?",
        texto: "Na Rampa, solte o Pokémon com a gravidade da Terra e depois com a de Marte.",
        opcoes: [
            { rotulo: "Preparar Terra", valores: { pista: "rampa", massa: 1, friccao: 0, gravidade: 9.8 } },
            { rotulo: "Preparar Marte", valores: { pista: "rampa", massa: 1, friccao: 0, gravidade: 3.7 } }
        ],
        explicacao: "Em Marte, a rampa tem a mesma altura, mas a gravidade puxa menos. Por isso o Pokémon fica mais lento (6,4 m/s contra 10,4 m/s) e demora mais para chegar ao fim (9,2 s contra 5,7 s). A altura também guarda menos energia."
    },
    {
        titulo: "4. O que acontece no topo do salto?",
        texto: "Na fase Salto, com os vetores ligados, solte o Pokémon e pause quando a seta azul sumir, no ponto mais alto do voo.",
        opcoes: [
            { rotulo: "Preparar o Salto", valores: { pista: "salto", massa: 1, friccao: 0, gravidade: 9.8, vetores: true } }
        ],
        explicacao: "No ponto mais alto, ele para de subir (a seta azul some), mas continua indo para o lado (a seta amarela fica). Por isso ele ainda tem energia de movimento lá em cima: nesse instante, mais ou menos 40% da energia está no movimento e 60% na altura."
    },
    {
        titulo: "5. Dá para subir mais alto do que começou?",
        texto: "Em Minha rampa, sem resistência, tente montar uma pista em que o Pokémon chegue mais alto do que a altura de onde saiu.",
        opcoes: [
            { rotulo: "Abrir Minha rampa", valores: { pista: "personalizada", massa: 1, friccao: 0, gravidade: 9.8 } }
        ],
        explicacao: "Não dá. O Pokémon nunca tem mais energia do que tinha ao ser solto, e subir custa energia. Então, no máximo, ele volta à altura de onde saiu. Com resistência, nem isso, porque parte da energia vira calor. Isso se chama conservação da energia."
    }
]

const CONCEITOS = [
    {
        titulo: "A energia não some",
        texto: "A energia só muda de lugar. A soma da energia da altura, da energia do movimento e do calor é sempre igual à energia do começo.",
        resumo: "Começo = Altura + Movimento + Calor"
    },
    {
        titulo: "Altura vira velocidade",
        texto: "Ao descer, o Pokémon perde altura e ganha velocidade. Ao subir, acontece o contrário. Sem resistência, ele volta à altura de onde saiu.",
        resumo: "Altura ⇄ Movimento"
    },
    {
        titulo: "Rolar também é girar",
        texto: "Como o Pokémon gira enquanto desce, parte da energia vai para o giro e sobra menos para andar. Por isso ele é um pouco mais lento do que se só escorregasse.",
        resumo: "Movimento = Andar + Girar"
    },
    {
        titulo: "Para onde vai o calor?",
        texto: "A resistência do chão, o pouso depois de um salto e as batidas transformam energia de movimento em calor. Esse calor não volta a virar movimento.",
        resumo: "Movimento → Calor"
    }
]

const LEGENDA = [
    { sigla: "Ep", cor: "#36CE77", texto: "guardada na altura" },
    { sigla: "Ec", cor: "#F2CE48", texto: "do movimento" },
    { sigla: "Et", cor: "#FF704A", texto: "virou calor" }
]

export function narrar({ status, quadro, friccao, personalizada, resultado }) {
    if (status === "pronta") {
        const base = "Arraste o Pokémon para escolher a altura de onde ele sai. Parado, ele só guarda energia na altura. Clique em ▶ para soltá-lo."

        return personalizada ? `Molde a pista arrastando os pontos brancos. ${base}` : base
    }

    if (status === "terminada" && resultado) {
        const calor = resultado.perda < 0.5
            ? "Pelo caminho, quase nenhuma energia virou calor."
            : `Pelo caminho, ${formatar(resultado.perda, 0)}% da energia do começo virou calor.`

        return resultado.motivo === "chao"
            ? `${calor} Ao chegar ao chão, o Pokémon para e a energia que ainda restava vira calor.`
            : `Parou na pista. Sem velocidade, a energia que sobrou está na altura e no calor. ${calor}`
    }

    const aviso = status === "pausada" ? "Pausado. " : ""
    const velocidade = Math.hypot(quadro.vx, quadro.vy) / ESCALA_PX_METRO
    const vertical = quadro.vy / ESCALA_PX_METRO
    const calor = friccao > 0 ? " Um pouco da energia vira calor." : ""
    const naBorda = quadro.x <= RAIO_POKEMON + 0.5 || quadro.x >= LARGURA - RAIO_POKEMON - 0.5

    if (!quadro.contato && naBorda && Math.abs(quadro.vx) / ESCALA_PX_METRO < 0.05) {
        return `${aviso}Bateu na borda do campo: perdeu a velocidade para o lado, e essa energia virou calor. Agora ele cai reto.`
    }

    if (!quadro.contato && velocidade > 1) {
        return `${aviso}No ar, só a gravidade age. A velocidade para o lado não muda, e a altura vai se trocando por velocidade.`
    }

    if (velocidade < 0.15) {
        return `${aviso}Quase parado: a energia está quase toda guardada na altura.`
    }

    if (Math.abs(vertical) < 0.3 && velocidade >= 1) {
        return friccao > 0
            ? `${aviso}Trecho plano: a altura não muda, mas a resistência vai transformando movimento em calor.`
            : `${aviso}Trecho plano: a altura não muda, então a energia de movimento fica igual.`
    }

    return vertical > 0
        ? `${aviso}Descendo: o Pokémon perde altura e ganha velocidade. A energia da altura vira energia de movimento.${calor}`
        : `${aviso}Subindo: o Pokémon perde velocidade e ganha altura. A energia de movimento vira energia da altura.${calor}`
}

export function Narracao({ texto }) {
    return (
        <p aria-live="polite" className="flex min-h-[3.25rem] items-center justify-center bg-[#262626] px-4 py-2 text-center text-xs font-semibold text-white sm:text-sm">
            {texto}
        </p>
    )
}

export function LegendaEnergias() {
    return (
        <div className="space-y-1 border-t border-gray-200 pt-2 text-[11px] leading-snug">
            {LEGENDA.map((item) => (
                <p key={item.sigla} className="flex items-center gap-1.5">
                    <span className="inline-block h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: item.cor }} />
                    <span>Energia <span className="font-bold">{item.texto}</span> ({item.sigla})</span>
                </p>
            ))}
        </div>
    )
}

export function FormulasAoVivo({ quadro, massa, gravidade, energias, energiaInicial }) {
    const altura = Math.max(0, (ALTURA_REFERENCIA - quadro.y) / ESCALA_PX_METRO)
    const velocidade = Math.hypot(quadro.vx, quadro.vy) / ESCALA_PX_METRO
    const raio = RAIO_POKEMON / ESCALA_PX_METRO
    const andando = 0.5 * massa * velocidade ** 2
    const girando = Math.max(0, energias.cinetica - andando)
    const total = energiaInicial ?? energias.potencial + energias.cinetica
    const solto = energiaInicial !== null

    const resumo = [
        { nome: "Guardada na altura", cor: "#36CE77", valor: energias.potencial },
        { nome: "No movimento", cor: "#F2CE48", valor: energias.cinetica, detalhe: `andando ${formatar(andando)} J + girando ${formatar(girando)} J` },
        { nome: "Virou calor", cor: "#FF704A", valor: energias.termica }
    ]

    const contas = [
        {
            formula: "Altura: Ep = m · g · h",
            conta: `${formatar(massa)} · ${formatar(gravidade)} · ${formatar(altura, 2)}`,
            valor: energias.potencial
        },
        {
            formula: "Andando: ½ · m · v²",
            conta: `½ · ${formatar(massa)} · ${formatar(velocidade, 2)}²`,
            valor: andando
        },
        {
            formula: "Girando: ⅕ · m · r² · ω²",
            conta: `⅕ · ${formatar(massa)} · ${formatar(raio, 2)}² · ${formatar(quadro.omega, 1)}²`,
            valor: girando
        },
        {
            formula: "Calor: Et = E₀ − Ep − Ec",
            conta: solto
                ? `${formatar(total)} − ${formatar(energias.potencial)} − ${formatar(energias.cinetica)}`
                : "O Pokémon ainda não foi solto",
            valor: energias.termica
        }
    ]

    return (
        <div className={`p-3 ${CARTAO}`}>
            <p className="text-center text-sm font-bold">Onde está a energia?</p>
            <p className="mt-1 text-center text-[11px] text-gray-600">Neste instante</p>

            <div className="mt-3 space-y-2">
                {resumo.map((item) => (
                    <div key={item.nome} className="rounded-md bg-[#FFE5E5] p-2">
                        <p className="flex items-center justify-between gap-2 text-xs font-semibold">
                            <span className="flex items-center gap-1.5">
                                <span className="inline-block h-2.5 w-2.5 rounded-full" style={{ backgroundColor: item.cor }} />
                                {item.nome}
                            </span>
                            <span className="text-sm font-bold tabular-nums">{formatar(item.valor)} J</span>
                        </p>
                        {item.detalhe && <p className="mt-0.5 text-[11px] text-gray-600 tabular-nums">{item.detalhe}</p>}
                    </div>
                ))}
            </div>

            <p className="mt-3 rounded-md bg-[#731717] px-2 py-1.5 text-center text-xs font-bold tabular-nums text-white">
                Total: {formatar(total)} J
            </p>
            <p className="mt-2 text-[11px] leading-relaxed text-gray-600">
                {solto
                    ? "O total não muda: a energia só passa de um tipo para outro."
                    : "Solte o Pokémon e veja a energia passar de um tipo para outro."}
            </p>

            <details className="mt-2 text-[11px]">
                <summary className="cursor-pointer font-semibold text-[#731717]">Ver as contas</summary>
                <div className="mt-2 space-y-2">
                    {contas.map((item) => (
                        <div key={item.formula} className="rounded-md border border-[#731717]/20 p-2">
                            <p className="font-bold text-[#731717]">{item.formula}</p>
                            <p className="mt-0.5 break-words tabular-nums">= {item.conta}</p>
                            <p className="font-bold tabular-nums">= {formatar(item.valor)} J</p>
                        </div>
                    ))}
                    <p className="leading-relaxed text-gray-600">
                        m: massa; g: gravidade; h: altura; v: velocidade; r: raio; ω: velocidade de giro. As contas usam valores arredondados.
                    </p>
                </div>
            </details>
        </div>
    )
}

export function Historico({ corridas, onLimpar }) {
    return (
        <div className={`p-4 ${CARTAO}`}>
            <div className="flex items-center justify-between gap-2">
                <p className="text-base font-bold">Suas últimas simulações</p>
                {corridas.length > 0 && (
                    <button
                        type="button"
                        onClick={onLimpar}
                        className="rounded-full border border-[#731717] px-4 py-1 text-xs font-semibold text-[#731717] hover:bg-[#FFE5E5]">
                        Limpar
                    </button>
                )}
            </div>

            {corridas.length === 0 ? (
                <p className="mt-2 text-sm text-gray-600">
                    Solte o Pokémon para começar. Depois, mude um controle por vez e compare os resultados aqui.
                </p>
            ) : (
                <>
                    <div className="mt-3 overflow-x-auto">
                        <table className="w-full min-w-[560px] text-center text-xs sm:text-sm">
                            <thead className="bg-[#731717] text-white">
                                <tr>
                                    {["Nº", "Fase", "Massa", "Resistência", "Gravidade", "Mais rápido", "Virou calor", "Final"].map((titulo) => (
                                        <th key={titulo} className="px-2 py-2">{titulo}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="tabular-nums">
                                {corridas.map((item) => (
                                    <tr key={item.numero} className="border-b border-[#FFE5E5]">
                                        <td className="px-2 py-1.5 font-bold">{item.numero}</td>
                                        <td>{item.fase}</td>
                                        <td>{formatar(item.massa)} kg</td>
                                        <td>{item.friccao === 0 ? "nenhuma" : formatar(item.friccao, 3)}</td>
                                        <td>{formatar(item.gravidade)} m/s²</td>
                                        <td>{formatar(item.velocidadeMaxima)} m/s</td>
                                        <td>{formatar(item.perda, 0)}%</td>
                                        <td>{item.motivo === "chao" ? "Chegou ao chão" : item.motivo === "parou" ? "Parou na pista" : "Interrompida"}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    <p className="mt-2 text-xs text-gray-600">
                        "Virou calor" é a parte da energia do começo que se perdeu enquanto o Pokémon estava na pista. Ao bater na borda do campo ou tocar o chão, ele para e a energia que restava vira calor.
                    </p>
                </>
            )}
        </div>
    )
}

export function Experimentos({ onPreparar }) {
    return (
        <div className={`p-4 ${CARTAO}`}>
            <p className="text-base font-bold">Experimente e descubra</p>
            <p className="mt-1 text-sm text-gray-600">
                Escolha um teste, tente adivinhar o que vai acontecer, solte o Pokémon e compare na tabela. Os botões ajustam a fase e os controles para você.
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
                                    onClick={() => onPreparar(opcao.valores)}
                                    className="rounded-full bg-[#731717] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#8F1D1D]">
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
            <p className="text-base font-bold">Entenda as energias</p>

            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
                {CONCEITOS.map((conceito) => (
                    <div key={conceito.titulo} className="flex flex-col rounded-lg bg-[#FFE5E5] p-3">
                        <p className="text-sm font-bold text-[#731717]">{conceito.titulo}</p>
                        <p className="mt-1 text-sm leading-relaxed">{conceito.texto}</p>
                        <p className="mt-auto pt-3">
                            <span className="block rounded-md bg-white p-2 text-center text-sm font-bold">{conceito.resumo}</span>
                        </p>
                    </div>
                ))}
            </div>

            <p className="mt-3 text-xs leading-relaxed text-gray-600">
                <span className="font-bold">Siglas do jogo:</span> Ep é a energia guardada na altura (potencial); Ec é a energia do movimento (cinética); Et é a energia que virou calor (térmica).
            </p>
        </div>
    )
}
