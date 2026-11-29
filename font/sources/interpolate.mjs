import opentype from 'opentype.js'

/**
 * Interpolation linéaire stricte entre deux masters compatibles en points (Light 300 & Bold 700).
 * Lève une erreur si la structure des commandes diffère sur un glyphe.
 */
export function interpolateGlyphs(masterA, masterB, t) {
    if (masterA.length !== masterB.length) {
        throw new Error(`Nombre de glyphes incompatible entre masters (${masterA.length} vs ${masterB.length})`)
    }

    const lerp = (a, b) => Math.round(a + (b - a) * t)

    return masterA.map((gA, idx) => {
        const gB = masterB[idx]
        if (gA.name !== gB.name || gA.unicode !== gB.unicode) {
            throw new Error(`Glyphe ${idx} incompatible : ${gA.name} vs ${gB.name}`)
        }
        const cmdsA = gA.path.commands
        const cmdsB = gB.path.commands
        if (cmdsA.length !== cmdsB.length) {
            throw new Error(`Nombre de commandes incompatible sur ${gA.name} (${cmdsA.length} vs ${cmdsB.length})`)
        }

        const path = new opentype.Path()
        for (let i = 0; i < cmdsA.length; i++) {
            const cA = cmdsA[i]
            const cB = cmdsB[i]
            if (cA.type !== cB.type) {
                throw new Error(`Type de commande incompatible sur ${gA.name}[${i}] (${cA.type} vs ${cB.type})`)
            }
            if (cA.type === 'M') {
                path.moveTo(lerp(cA.x, cB.x), lerp(cA.y, cB.y))
            } else if (cA.type === 'L') {
                path.lineTo(lerp(cA.x, cB.x), lerp(cA.y, cB.y))
            } else if (cA.type === 'C') {
                path.curveTo(
                    lerp(cA.x1, cB.x1),
                    lerp(cA.y1, cB.y1),
                    lerp(cA.x2, cB.x2),
                    lerp(cA.y2, cB.y2),
                    lerp(cA.x, cB.x),
                    lerp(cA.y, cB.y)
                )
            } else if (cA.type === 'Q') {
                path.quadraticCurveTo(lerp(cA.x1, cB.x1), lerp(cA.y1, cB.y1), lerp(cA.x, cB.x), lerp(cA.y, cB.y))
            } else if (cA.type === 'Z') {
                path.close()
            }
        }

        return new opentype.Glyph({
            name: gA.name,
            unicode: gA.unicode,
            advanceWidth: lerp(gA.advanceWidth, gB.advanceWidth),
            path,
        })
    })
}
