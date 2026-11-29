import KarnaughMap from "./KarnaughMap"

const entradas = ["A", "B", "C", "D"]

const tabela = Array.from({ length: 16 }, (_, i) => {
    const valores = {
        A: (i >> 3) & 1,
        B: (i >> 2) & 1,
        C: (i >> 1) & 1,
        D: i & 1
    }

    const esperado =
        (valores.A & valores.B) |
        (valores.C & valores.D)

    return { valores, esperado }
})

export default function KarnaughTest() {
    return (
        <div className="min-h-screen bg-[#0F1730] p-6 text-white">
            <KarnaughMap
                entradas={entradas}
                tabela={tabela}
            />
        </div>
    )
}