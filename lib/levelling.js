// Sistema simple de niveles/experiencia
export function xpRange(level = 0, multiplier = 1) {
  const min = Math.floor(level * 100 * multiplier)
  const max = Math.floor((level + 1) * 100 * multiplier)
  const xp = min
  return { min, xp, max }
}

export function xp2level(xp = 0, multiplier = 1) {
  let level = 0
  while (xp >= Math.floor((level + 1) * 100 * multiplier)) {
    level++
  }
  return level
}
