import { Position, UsiMove } from '@/domain/shogi/types';

interface KifuPlayerService {
  load(moves: UsiMove[]): void;
  getCurrentPosition(): Position;
  getCurrentIndex(): number;
  getTotalMoves(): number;
  forward(): void;
  back(): void;
  jumpTo(index: number): void;
  getMoves(): UsiMove[];
}
