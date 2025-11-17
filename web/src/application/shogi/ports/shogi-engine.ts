import { UsiMove } from '@/domain/shogi/types';
import { Result } from '@/types/result';

export interface ShogiEngine {
  loadSfen(sfen: string): Result<void>;
  applyMove(move: UsiMove): Result<void>;
  getSfen(): string;
}
