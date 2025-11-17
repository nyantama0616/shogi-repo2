import { Position, UsiMove } from '@/domain/shogi/types';
import { ShogiEngine } from '@/application/shogi/ports/shogi-engine';
import { ShogiJsEngine } from '@/infrastructure/shogi';

const INITIAL_SFEN = "lnsgkgsnl/1r5b1/ppppppppp/9/9/9/PPPPPPPPP/1B5R1/LNSGKGSNL b - 1";

interface IKifuPlayerService {
  load(moves: UsiMove[]): void;
  getCurrentPosition(): Position;
  getCurrentIndex(): number;
  getTotalMoves(): number;
  forward(): void;
  back(): void;
  jumpTo(index: number): void;
  getMoves(): UsiMove[];
}
export class KifuPlayerService implements IKifuPlayerService {
  private engine: ShogiEngine;
  private initialSfen: string;
  private moves: UsiMove[] = [];
  private currentIndex: number = 0;

  constructor(engine?: ShogiEngine) {
    this.engine = engine || new ShogiJsEngine();
    this.initialSfen = INITIAL_SFEN;
    this.engine.loadSfen(this.initialSfen);
  }

  load(moves: UsiMove[]): void {
    this.moves = moves;
    this.currentIndex = 0;
    // 初期局面にリセット
    const result = this.engine.loadSfen(this.initialSfen);
    if (!result.success) {
      throw new Error('Failed to load initial position');
    }
  }

  getCurrentPosition(): Position {
    return {
      sfen: this.engine.getSfen(),
      moveNumber: this.currentIndex
    };
  }

  getCurrentIndex(): number {
    return this.currentIndex;
  }

  getTotalMoves(): number {
    return this.moves.length;
  }

  forward(): void {
    const isFinalMove = this.currentIndex >= this.moves.length;
    if (isFinalMove) {
      return;
    }

    const move = this.moves[this.currentIndex];
    const result = this.engine.applyMove(move);

    if (!result.success) {
      throw new Error(`Failed to apply move: ${move}`);
    }

    this.currentIndex++;
  }

  back(): void {
    if (this.currentIndex <= 0) {
      return; // 初期局面
    }

    // 初期局面から currentIndex-1 まで再適用
    this.rebuildPosition(this.currentIndex - 1);
    this.currentIndex--;
  }

  jumpTo(index: number): void {
    if (index < 0 || index > this.moves.length) {
      throw new Error(`Invalid index: ${index}`);
    }

    if (index === this.currentIndex) {
      return; // 既に目的の手数
    }

    // 初期局面から index まで再適用
    this.rebuildPosition(index);
    this.currentIndex = index;
  }

  getMoves(): UsiMove[] {
    return [...this.moves];
  }

  private rebuildPosition(targetIndex: number): void {
    // 初期局面にリセット
    const loadResult = this.engine.loadSfen(this.initialSfen);
    if (!loadResult.success) {
      throw new Error('Failed to load initial position');
    }

    // targetIndexまで手を適用
    for (let i = 0; i < targetIndex; i++) {
      const applyResult = this.engine.applyMove(this.moves[i]);
      if (!applyResult.success) {
        throw new Error(`Failed to apply move at index ${i}: ${this.moves[i]}`);
      }
    }
  }
}
