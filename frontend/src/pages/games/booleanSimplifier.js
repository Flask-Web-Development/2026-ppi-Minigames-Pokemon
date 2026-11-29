
function diferencaUnica(a, b) {
    let diferencas = 0
    let resultado = ""

    for (let i = 0; i < a.length; i++) {
        if (a[i] === b[i]) {
            resultado += a[i]
        } else if (a[i] !== "-" && b[i] !== "-") {
            diferencas++
            resultado += "-"
        } else {
            return null
        }
    }

    return diferencas === 1 ? resultado : null
}

function gerarImplicantes(quantidade, mintermos) {
    let grupos = mintermos.map((valor) => ({
        padrao: valor.toString(2).padStart(quantidade, "0"),
        cobertos: [valor]
    }))

    const primos = new Map()

    while (grupos.length > 0) {
        const usados = new Set()
        const novos = new Map()

        for (let i = 0; i < grupos.length; i++) {
            for (let j = i + 1; j < grupos.length; j++) {
                const combinado = diferencaUnica(
                    grupos[i].padrao,
                    grupos[j].padrao
                )

                if (combinado === null) continue

                usados.add(i)
                usados.add(j)

                if (!novos.has(combinado)) {
                    novos.set(combinado, {
                        padrao: combinado,
                        cobertos: []
                    })
                }

                const novo = novos.get(combinado)

                novo.cobertos = [
                    ...new Set([
                        ...novo.cobertos,
                        ...grupos[i].cobertos,
                        ...grupos[j].cobertos
                    ])
                ]
            }
        }

        grupos.forEach((grupo, i) => {
            if (!usados.has(i)) {
                primos.set(grupo.padrao, grupo)
            }
        })

        grupos = [...novos.values()]
    }

    return [...primos.values()]
}

function contarLiterais(padrao) {
    return [...padrao].filter((bit) => bit !== "-").length
}

function selecionarCoberturaMinima(primos, mintermos) {
    const candidatos = new Map()

    mintermos.forEach((mintermo) => {
        candidatos.set(
            mintermo,
            primos.filter((implicante) =>
                implicante.cobertos.includes(mintermo)
            )
        )
    })

    let melhor = null
    let melhorCusto = Infinity
    let melhorQuantidade = Infinity

    function buscar(cobertos, selecionados, custo) {
        if (custo > melhorCusto) return

        if (mintermos.every((m) => cobertos.has(m))) {
            if (
                custo < melhorCusto ||
                (custo === melhorCusto &&
                    selecionados.length < melhorQuantidade)
            ) {
                melhor = [...selecionados]
                melhorCusto = custo
                melhorQuantidade = selecionados.length
            }

            return
        }

        let alvo = null
        let opcoes = null

        for (const mintermo of mintermos) {
            if (cobertos.has(mintermo)) continue

            const disponiveis = candidatos
                .get(mintermo)
                .filter((p) => !selecionados.includes(p))

            if (opcoes === null || disponiveis.length < opcoes.length) {
                alvo = mintermo
                opcoes = disponiveis
            }
        }

        if (!opcoes || opcoes.length === 0) return

        for (const implicante of opcoes) {
            const novosCobertos = new Set(cobertos)

            implicante.cobertos.forEach((m) => novosCobertos.add(m))

            buscar(
                novosCobertos,
                [...selecionados, implicante],
                custo + contarLiterais(implicante.padrao)
            )
        }
    }

    buscar(new Set(), [], 0)

    return melhor || []
}

function gerarExpressaoSimplificada(implicantes, entradas) {
    if (implicantes.length === 0) return "0"

    return implicantes.map(({ padrao }) => {
        const literais = []

        padrao.split("").forEach((bit, i) => {
            if (bit === "-") return

            literais.push(
                bit === "1"
                    ? entradas[i]
                    : `¬${entradas[i]}`
            )
        })

        return literais.length > 0
            ? literais.join(" · ")
            : "1"
    }).join(" + ")
}

export function simplificarFuncao(entradas, tabela) {
    const quantidade = entradas.length

    const mintermos = tabela
        .filter((linha) => linha.esperado === 1)
        .map((linha) =>
            entradas.reduce(
                (numero, nome) =>
                    (numero << 1) | linha.valores[nome],
                0
            )
        )

    if (mintermos.length === 0) {
        return {
            expressao: "0",
            implicantes: []
        }
    }

    if (mintermos.length === 2 ** quantidade) {
        return {
            expressao: "1",
            implicantes: [{
                padrao: "-".repeat(quantidade),
                cobertos: mintermos
            }]
        }
    }

    const primos = gerarImplicantes(quantidade, mintermos)

    const selecionados = selecionarCoberturaMinima(
        primos,
        mintermos
    )

    return {
        expressao: gerarExpressaoSimplificada(
            selecionados,
            entradas
        ),
        implicantes: selecionados
    }
}
