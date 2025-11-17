import { Shogi, Kind } from "shogi.js";
import { ShogiEngine } from "@/application/shogi/ports/shogi-engine";
import { UsiMove } from "@/domain/shogi/types";
import { Result, Ok, Err } from "@/types/result";

export class ShogiJsEngine implements ShogiEngine {
  private engine = new Shogi();

  loadSfen(sfen: string): Result<void> {
    try {
      this.engine.initializeFromSFENString(sfen);
      return Ok(undefined);
    } catch (e) {
      return Err(e instanceof Error ? e : new Error(String(e)));
    }
  }

  applyMove(move: UsiMove): Result<void> {
    try {
      const parsed = this.parseUsiMove(move);
      if (!parsed) {
        return Err(new Error(`Invalid USI move: ${move}`));
      }

      // 駒打ちの場合
      if (parsed.isDrop) {
        this.engine.drop(
          parsed.toFile,
          parsed.toRank,
          parsed.piece as Kind
        );
      } else {
        // 通常の移動
        this.engine.move(
          parsed.fromFile!,
          parsed.fromRank!,
          parsed.toFile,
          parsed.toRank,
          parsed.promote
        );
      }

      return Ok(undefined);
    } catch (e) {
      return Err(e instanceof Error ? e : new Error(String(e)));
    }
  }

  getSfen(): string {
    return this.engine.toSFENString();
  }

  private parseUsiMove(usi: string): {
    isDrop: boolean;
    piece?: Kind;
    fromFile?: number;
    fromRank?: number;
    toFile: number;
    toRank: number;
    promote: boolean;
  } | null {
    // 駒打ちパターン: "P*5e", "L*1a" など
    const dropMatch = usi.match(/^([PLNSGBR])\*([1-9])([a-i])$/);
    if (dropMatch) {
      return {
        isDrop: true,
        piece: this.usiPieceToKind(dropMatch[1]),
        toFile: parseInt(dropMatch[2]),
        toRank: this.usiRankToNumber(dropMatch[3]),
        promote: false
      };
    }

    // 通常の移動パターン: "7g7f", "2h2b+" など
    const moveMatch = usi.match(/^([1-9])([a-i])([1-9])([a-i])(\+)?$/);
    if (moveMatch) {
      return {
        isDrop: false,
        fromFile: parseInt(moveMatch[1]),
        fromRank: this.usiRankToNumber(moveMatch[2]),
        toFile: parseInt(moveMatch[3]),
        toRank: this.usiRankToNumber(moveMatch[4]),
        promote: moveMatch[5] === '+'
      };
    }

    return null;
  }

  private usiRankToNumber(rank: string): number {
    // a-i を 1-9 に変換
    const rankMap: { [key: string]: number } = {
      'a': 1, 'b': 2, 'c': 3, 'd': 4, 'e': 5,
      'f': 6, 'g': 7, 'h': 8, 'i': 9
    };
    return rankMap[rank];
  }

  private usiPieceToKind(piece: string): Kind {
    // USI形式の駒記号をshogi.jsのKind型に変換
    const pieceMap: { [key: string]: Kind } = {
      'P': 'FU',  // 歩
      'L': 'KY',  // 香
      'N': 'KE',  // 桂
      'S': 'GI',  // 銀
      'G': 'KI',  // 金
      'B': 'KA',  // 角
      'R': 'HI'   // 飛
    };
    return pieceMap[piece] as Kind;
  }
}
