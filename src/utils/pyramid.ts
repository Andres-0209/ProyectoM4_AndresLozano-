const MAX_PER_ROW = 4

// La cuadrícula tiene 8 columnas y cada tarjeta ocupa 2.
export function getPyramidColumn(index: number, total: number): number {
  let rowSize = 1
  let rowStart = 0
  while (index >= rowStart + rowSize) {
    rowStart += rowSize
    rowSize = Math.min(rowSize + 1, MAX_PER_ROW)
  }
  const cardsInRow = Math.min(rowSize, total - rowStart)
  return MAX_PER_ROW - cardsInRow + 1 + (index - rowStart) * 2
}
