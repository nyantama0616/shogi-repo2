export type UsiMove = string;

export function isValidUsiMove(move: string): move is UsiMove {
  const dropPattern = /^[PLNSGBR]\*[1-9][a-i]$/;
  const movePattern = /^[1-9][a-i][1-9][a-i]\+?$/;
  return dropPattern.test(move) || movePattern.test(move);
}
