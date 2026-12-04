
import {
    ALTURA_REFERENCIA,
    ESCALA_PX_METRO,
    RAIO_POKEMON,
    LARGURA
} from "./energyPhysics"

export const CARTAO = "rounded-lg border border-[#731717]/15 bg-white shadow-sm"

export const formatar = (valor, casas = 1) =>
    valor.toLocaleString("pt-BR", {
        minimumFractionDigits: casas,
        maximumFractionDigits: casas
    })

const EXPERIMENTOS = [
    {
        titulo: "1. A massa muda a velocidade?",
        texto: "Na Rampa, solte o Pokémon com 1 kg e depois com 5 kg. Compare as velocidades e as energias.",
        opcoes: [
            {
                rotulo: "Preparar 1 kg",
                valores: { pista: "rampa", massa: 1, friccao: 0, gravidade: 9.8 }
            },
            {
                rotulo: "Preparar 5 kg",
                valores: { pista: "rampa", massa: 5, friccao: 0, gravidade: 9.8 }
            }
        ],
        explicacao: "Na mesma rampa e sem resistência, a velocidade máxima é aproximadamente 10,4 m/s nos dois casos. Entretanto, as energias potencial e cinética são cinco vezes maiores com 5 kg. Isso acontece porque a massa aparece nos dois lados da conservação de energia e se cancela ao determinar a velocidade. Portanto, nesse modelo, a massa altera a quantidade de energia, mas não a velocidade máxima."
    },
    {
        titulo: "2. O que a resistência faz?",
        texto: "No Vale, solte o Pokémon sem resistência e depois com resistência. Observe até onde ele sobe do outro lado.",
        opcoes: [
            {
                rotulo: "Sem resistência",
                valores: { pista: "vale", massa: 1, friccao: 0, gravidade: 9.8 }
            },
            {
                rotulo: "Com resistência",
                valores: { pista: "vale", massa: 1, friccao: 0.05, gravidade: 9.8 }
            }
        ],
        explicacao: "Sem resistência, o Pokémon retorna à altura de onde saiu e continua oscilando indefinidamente no modelo ideal. Com resistência, cada subida alcança uma altura menor, até que ele pare. Isso acontece porque parte da energia mecânica é transformada em energia térmica ao longo do percurso."
    },
    {
        titulo: "3. E em outro planeta?",
        texto: "Na Rampa, solte o Pokémon com a gravidade da Terra e depois com a de Marte.",
        opcoes: [
            {
                rotulo: "Preparar Terra",
                valores: { pista: "rampa", massa: 1, friccao: 0, gravidade: 9.8 }
            },
            {
                rotulo: "Preparar Marte",
                valores: { pista: "rampa", massa: 1, friccao: 0, gravidade: 3.7 }
            }
        ],
        explicacao: "Na mesma rampa, a gravidade de Marte é menor que a da Terra. Por isso, o Pokémon desenvolve uma velocidade menor e demora mais para percorrer o trajeto. Na configuração atual da rampa, a velocidade máxima passa de aproximadamente 10,4 m/s na Terra para 6,4 m/s em Marte. O tempo de percurso aumenta de aproximadamente 5,7 s para 9,2 s. A energia potencial inicial também é menor em Marte, pois depende da gravidade."
    },
    {
        titulo: "4. O que acontece no topo do salto?",
        texto: "Na fase Salto, com os vetores ligados, solte o Pokémon e pause quando a seta azul desaparecer, no ponto mais alto.",
        opcoes: [
            {
                rotulo: "Preparar o Salto",
                valores: {
                    pista: "salto",
                    massa: 1,
                    friccao: 0,
                    gravidade: 9.8,
                    vetores: true
                }
            }
        ],
        explicacao: "No ponto mais alto, a componente vertical da velocidade chega a zero. Entretanto, a componente horizontal continua existindo, representada pela seta amarela. Portanto, o Pokémon ainda possui energia cinética mesmo quando para de subir. A proporção entre energia potencial e cinética depende das condições do salto, não existindo um percentual fixo para todos os casos."
    },
    {
        titulo: "5. Dá para subir mais alto do que começou?",
        texto: "Em Minha rampa, sem resistência, tente montar uma pista em que o Pokémon alcance uma altura maior do que aquela de onde foi solto.",
        opcoes: [
            {
                rotulo: "Abrir Minha rampa",
                valores: {
                    pista: "personalizada",
                    massa: 1,
                    friccao: 0,
                    gravidade: 9.8
                }
            }
        ],
        explicacao: "Partindo do repouso e sem receber energia externa, o Pokémon não consegue ultrapassar a altura inicial. Sem resistência, ele pode retornar à mesma altura, mas não superá-la. Com resistência, alcança uma altura menor, pois parte da energia mecânica é transformada em energia térmica. Esse comportamento é explicado pela conservação da energia."
    }
]

const CONCEITOS = [
    {
        titulo: "A energia não desaparece",
        texto: "A energia pode ser transferida e transformada. A energia potencial, a energia cinética e a energia térmica representam diferentes formas de contabilizar a energia no sistema. No modelo, a soma permanece constante após a soltura.",
        resumo: "E₀ = Ep + Ec + Et"
    },
    {
        titulo: "Altura vira velocidade",
        texto: "Ao descer, o Pokémon perde altura e ganha velocidade. Parte da energia potencial gravitacional transforma-se em energia cinética, que inclui translação e rotação. Ao subir, acontece o contrário.",
        resumo: "Ep ⇄ Ec"
    },
    {
        titulo: "Rolar também é girar",
        texto: "Quando o Pokémon rola, parte da energia cinética está associada à rotação, além do deslocamento. Por isso, para a mesma altura, sua velocidade de translação é menor do que seria se apenas deslizasse, considerando o mesmo modelo sem perdas.",
        resumo: "Ec = Ec(translação) + Ec(rotação)"
    },
    {
        titulo: "Para onde vai a energia dissipada?",
        texto: "A resistência do chão e os impactos transformam parte da energia mecânica em energia térmica. No modelo do jogo, essa parcela não retorna ao movimento do Pokémon.",
        resumo: "Energia mecânica → Et"
    }
]

const LEGENDA = [
    {
        sigla: "Ep",
        cor: "#36CE77",
        texto: "potencial (associada à altura)"
    },
    {
        sigla: "Ec",
        cor: "#F2CE48",
        texto: "cinética (associada ao movimento)"
    },
    {
        sigla: "Et",
        cor: "#FF704A",
        texto: "térmica (energia dissipada)"
    }
]

const NOMES_PISTA = {
    rampa: "Rampa",
    vale: "Vale",
    salto: "Salto",
    personalizada: "Minha rampa"
}

export function narrar({ status, quadro, friccao, personalizada, resultado }) {
    if (status === "pronta") {
        const base = "Arraste o Pokémon para escolher a altura de onde ele sai. Parado, ele possui energia potencial gravitacional. Clique em ▶ para soltá-lo."

        return personalizada
            ? `Molde a pista arrastando os pontos brancos. ${base}`
            : base
    }

    if (status === "terminada" && resultado) {
        const calor = resultado.perda < 0.5
            ? "Pelo caminho, quase nenhuma energia foi dissipada em energia térmica."
            : `Durante o percurso, ${formatar(resultado.perda, 0)}% da energia inicial foi dissipada em energia térmica.`

        return resultado.motivo === "chao"
            ? `${calor} Ao tocar o chão, a energia mecânica restante é dissipada no impacto.`
            : `O Pokémon parou na pista. Sem velocidade, a energia mecânica restante está associada à altura. ${calor}`
    }

    const aviso = status === "pausada" ? "Pausado. " : ""
    const velocidade = Math.hypot(quadro.vx, quadro.vy) / ESCALA_PX_METRO
    const vertical = quadro.vy / ESCALA_PX_METRO

    const calor = friccao > 0
        ? " Parte da energia mecânica é transformada em energia térmica."
        : ""

    const naBorda =
        quadro.x <= RAIO_POKEMON + 0.5 ||
        quadro.x >= LARGURA - RAIO_POKEMON - 0.5

    if (!quadro.contato && naBorda && Math.abs(quadro.vx) / ESCALA_PX_METRO < 0.05) {
        return `${aviso}O Pokémon atingiu a borda do campo e perdeu sua velocidade horizontal. No modelo, a energia associada a esse movimento foi dissipada. Agora ele cai sem deslocamento horizontal.`
    }

    if (
        !quadro.contato &&
        Math.abs(vertical) < 0.3 &&
        velocidade >= 1
    ) {
        return `${aviso}No ponto mais alto, a velocidade vertical está quase zerada, mas a horizontal continua existindo. O Pokémon ainda possui energia cinética e continua se deslocando para o lado.`
    }

    if (!quadro.contato && velocidade > 1) {
        return `${aviso}No ar, a gravidade altera a velocidade vertical. A velocidade horizontal permanece constante, enquanto a altura vai se transformando em energia de movimento e vice-versa.`
    }

    if (velocidade < 0.15) {
        return `${aviso}Quase parado: a energia cinética está muito pequena. Observe no painel como a energia restante se divide entre altura e energia térmica.`
    }

    if (Math.abs(vertical) < 0.3 && velocidade >= 1) {
        return friccao > 0
            ? `${aviso}Trecho plano: a altura não muda, mas a resistência transforma parte da energia de movimento em energia térmica.`
            : `${aviso}Trecho plano: a altura e a energia potencial não mudam. Sem resistência, a energia cinética permanece constante.`
    }

    return vertical > 0
        ? `${aviso}Descendo: o Pokémon perde altura e ganha velocidade. A energia potencial gravitacional se transforma em energia cinética.${calor}`
        : `${aviso}Subindo: o Pokémon perde velocidade e ganha altura. A energia cinética se transforma em energia potencial gravitacional.${calor}`
}

export function Narracao({ texto }) {
    return (
        <p
            aria-live="polite"
            className="flex min-h-[3.25rem] items-center justify-center bg-[#262626] px-4 py-2 text-center text-xs font-semibold text-white sm:text-sm"
        >
            {texto}
        </p>
    )
}

export function LegendaEnergias() {
    return (
        <div className="space-y-1 border-t border-gray-200 pt-2 text-[11px] leading-snug">
            {LEGENDA.map((item) => (
                <p key={item.sigla} className="flex items-center gap-1.5">
                    <span
                        className="inline-block h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: item.cor }}
                    />
                    <span>
                        Energia <span className="font-bold">{item.sigla}</span>: {item.texto}
                    </span>
                </p>
            ))}
        </div>
    )
}

export function FormulasAoVivo({
    quadro,
    massa,
    gravidade,
    energias,
    energiaInicial
}) {
    const altura = Math.max(
        0,
        (ALTURA_REFERENCIA - quadro.y) / ESCALA_PX_METRO
    )

    const velocidade = Math.hypot(quadro.vx, quadro.vy) / ESCALA_PX_METRO
    const raio = RAIO_POKEMON / ESCALA_PX_METRO

    const energiaTranslacao = 0.5 * massa * velocidade ** 2

    const energiaRotacao = Math.max(
        0,
        energias.cinetica - energiaTranslacao
    )

    const solto = energiaInicial !== null && energiaInicial !== undefined

    const total = energiaInicial ?? (
        energias.potencial + energias.cinetica + energias.termica
    )

    const resumo = [
        {
            nome: "Energia potencial (altura)",
            cor: "#36CE77",
            valor: energias.potencial
        },
        {
            nome: "Energia cinética (movimento)",
            cor: "#F2CE48",
            valor: energias.cinetica,
            detalhe: `translação: ${formatar(energiaTranslacao)} J + rotação: ${formatar(energiaRotacao)} J`
        },
        {
            nome: "Energia térmica (dissipada)",
            cor: "#FF704A",
            valor: energias.termica
        }
    ]

    const contas = [
        {
            formula: "Energia potencial: Ep = m · g · h",
            conta: `${formatar(massa)} · ${formatar(gravidade)} · ${formatar(altura, 2)}`,
            valor: energias.potencial
        },
        {
            formula: "Translação: Ect = ½ · m · v²",
            conta: `½ · ${formatar(massa)} · ${formatar(velocidade, 2)}²`,
            valor: energiaTranslacao
        },
        {
            formula: "Rotação: Ecr = ⅕ · m · r² · ω²",
            conta: `⅕ · ${formatar(massa)} · ${formatar(raio, 2)}² · ${formatar(quadro.omega, 1)}²`,
            valor: energiaRotacao
        },
        {
            formula: "Energia térmica: Et = E₀ − Ep − Ec",
            conta: solto
                ? `${formatar(total)} − ${formatar(energias.potencial)} − ${formatar(energias.cinetica)}`
                : "O Pokémon ainda não foi solto",
            valor: energias.termica
        }
    ]

    return (
        <div className={`p-3 ${CARTAO}`}>
            <p className="text-center text-sm font-bold">
                Onde está a energia?
            </p>

            <p className="mt-1 text-center text-[11px] text-gray-600">
                Neste instante
            </p>

            <div className="mt-3 space-y-2">
                {resumo.map((item) => (
                    <div key={item.nome} className="rounded-md bg-[#FFE5E5] p-2">
                        <p className="flex items-center justify-between gap-2 text-xs font-semibold">
                            <span className="flex items-center gap-1.5">
                                <span
                                    className="inline-block h-2.5 w-2.5 shrink-0 rounded-full"
                                    style={{ backgroundColor: item.cor }}
                                />
                                {item.nome}
                            </span>

                            <span className="shrink-0 text-sm font-bold tabular-nums">
                                {formatar(item.valor)} J
                            </span>
                        </p>

                        {item.detalhe && (
                            <p className="mt-1 text-[11px] leading-relaxed text-gray-600 tabular-nums">
                                {item.detalhe}
                            </p>
                        )}
                    </div>
                ))}
            </div>

            <p className="mt-3 rounded-md bg-[#731717] px-2 py-1.5 text-center text-xs font-bold tabular-nums text-white">
                Energia total: {formatar(total)} J
            </p>

            <p className="mt-2 text-[11px] leading-relaxed text-gray-600">
                {solto
                    ? "A energia total permanece constante: ela apenas se transforma entre potencial, cinética e térmica."
                    : "Solte o Pokémon e acompanhe a transformação da energia durante o movimento."}
            </p>

            <details className="mt-2 text-[11px]">
                <summary className="cursor-pointer font-semibold text-[#731717]">
                    Ver as contas
                </summary>

                <div className="mt-2 space-y-2">
                    {contas.map((item) => (
                        <div
                            key={item.formula}
                            className="rounded-md border border-[#731717]/20 p-2"
                        >
                            <p className="font-bold text-[#731717]">
                                {item.formula}
                            </p>

                            <p className="mt-1 break-words tabular-nums">
                                = {item.conta}
                            </p>

                            <p className="font-bold tabular-nums">
                                = {formatar(item.valor)} J
                            </p>
                        </div>
                    ))}

                    <p className="leading-relaxed text-gray-600">
                        m: massa; g: gravidade; h: altura; v: velocidade
                        de translação; r: raio; ω: velocidade angular em rad/s.
                        A fórmula de rotação considera uma aproximação de
                        esfera maciça (I = ⅖ · m · r²). As contas utilizam
                        valores arredondados.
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
                <p className="text-base font-bold">
                    Suas últimas simulações
                </p>

                {corridas.length > 0 && (
                    <button
                        type="button"
                        onClick={onLimpar}
                        className="rounded-full border border-[#731717] px-4 py-1 text-xs font-semibold text-[#731717] hover:bg-[#FFE5E5]"
                    >
                        Limpar
                    </button>
                )}
            </div>

            {corridas.length === 0 ? (
                <p className="mt-2 text-sm text-gray-600">
                    Solte o Pokémon para começar. Depois, mude um controle
                    por vez e compare os resultados aqui.
                </p>
            ) : (
                <>
                    <div className="mt-3 overflow-x-auto">
                        <table className="w-full min-w-[760px] text-center text-xs sm:text-sm">
                            <thead className="bg-[#731717] text-white">
                                <tr>
                                    {[
                                        "Nº",
                                        "Pista",
                                        "Massa",
                                        "Resistência",
                                        "Gravidade",
                                        "Velocidade máx.",
                                        "Energia dissipada",
                                        "Término"
                                    ].map((titulo) => (
                                        <th key={titulo} className="px-2 py-2">
                                            {titulo}
                                        </th>
                                    ))}
                                </tr>
                            </thead>

                            <tbody className="tabular-nums">
                                {corridas.map((item) => (
                                    <tr
                                        key={item.numero}
                                        className="border-b border-[#FFE5E5]"
                                    >
                                        <td className="px-2 py-1.5 font-bold">
                                            {item.numero}
                                        </td>

                                        <td className="px-2 py-1.5">
                                            {item.fase}
                                        </td>

                                        <td className="px-2 py-1.5">
                                            {formatar(item.massa)} kg
                                        </td>

                                        <td className="px-2 py-1.5">
                                            {item.friccao === 0
                                                ? "Nenhuma"
                                                : formatar(item.friccao, 3)}
                                        </td>

                                        <td className="px-2 py-1.5">
                                            {formatar(item.gravidade)} m/s²
                                        </td>

                                        <td className="px-2 py-1.5 font-bold">
                                            {formatar(item.velocidadeMaxima)} m/s
                                        </td>

                                        <td className="px-2 py-1.5">
                                            {formatar(item.perda, 0)}%
                                        </td>

                                        <td className="px-2 py-1.5">
                                            {item.motivo === "chao"
                                                ? "Chegou ao chão"
                                                : item.motivo === "parou"
                                                    ? "Parou na pista"
                                                    : "Interrompida"}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <p className="mt-2 text-xs leading-relaxed text-gray-600">
                        A velocidade máxima é o maior valor registrado durante
                        a simulação. A energia dissipada representa a parcela
                        da energia inicial transformada em energia térmica,
                        apresentada em porcentagem. Os resultados dependem
                        da pista, da massa, da resistência e da gravidade
                        utilizadas.
                    </p>
                </>
            )}
        </div>
    )
}

export function Experimentos({ onPreparar }) {
    return (
        <div className={`p-4 ${CARTAO}`}>
            <p className="text-base font-bold">
                Experimente e descubra
            </p>

            <p className="mt-1 text-sm text-gray-600">
                Escolha um teste, tente prever o que vai acontecer,
                solte o Pokémon e compare os resultados. Os botões
                preparam a pista e os controles para você.
            </p>

            <div className="mt-3 rounded-lg border border-[#731717]/20 bg-[#FFE5E5] p-3 text-sm leading-relaxed">
                <p className="font-bold text-[#731717]">
                    Como funciona a simulação?
                </p>

                <p className="mt-1 text-[#18244B]/80">
                    O Pokémon começa em repouso, na altura escolhida.
                    Ao ser solto, a energia potencial gravitacional pode
                    transformar-se em energia cinética, que inclui o
                    movimento de translação e de rotação.
                </p>

                <p className="mt-2 text-[#18244B]/80">
                    A resistência e os impactos podem dissipar parte da
                    energia mecânica, transformando-a em energia térmica.
                    Os resultados são calculados de acordo com o modelo
                    físico utilizado pelo jogo.
                </p>
            </div>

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

                        <div className="mt-3 flex flex-wrap gap-2">
                            {experimento.opcoes.map((opcao) => (
                                <button
                                    key={opcao.rotulo}
                                    type="button"
                                    onClick={() => onPreparar(opcao.valores)}
                                    className="flex min-w-[145px] flex-1 flex-col items-start rounded-lg bg-[#731717] px-3 py-2 text-left text-white transition-colors hover:bg-[#8F1D1D]"
                                >
                                    <span className="text-xs font-bold">
                                        {opcao.rotulo}
                                    </span>

                                    <span className="mt-1 text-[10px] text-white/85">
                                        Pista: {NOMES_PISTA[opcao.valores.pista] ?? opcao.valores.pista}
                                    </span>

                                    <span className="text-[10px] text-white/85">
                                        Massa: {formatar(opcao.valores.massa)} kg
                                    </span>

                                    <span className="text-[10px] text-white/85">
                                        Resistência: {formatar(opcao.valores.friccao, 3)}
                                    </span>

                                    <span className="text-[10px] text-white/85">
                                        Gravidade: {formatar(opcao.valores.gravidade)} m/s²
                                    </span>

                                    {opcao.valores.vetores && (
                                        <span className="mt-1 text-[10px] font-bold text-[#FFE5E5]">
                                            Vetores ativados
                                        </span>
                                    )}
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
                Entenda as energias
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
                                {conceito.resumo}
                            </span>
                        </p>
                    </div>
                ))}
            </div>

            <p className="mt-3 text-xs leading-relaxed text-gray-600">
                <span className="font-bold">Símbolos:</span>{" "}
                E₀ é a energia mecânica inicial; Ep é a energia potencial
                gravitacional; Ec é a energia cinética (translação e rotação);
                Et é a energia térmica; m é a massa; g é a gravidade;
                h é a altura; v é a velocidade; r é o raio e ω é a
                velocidade angular.
            </p>
        </div>
    )
}
