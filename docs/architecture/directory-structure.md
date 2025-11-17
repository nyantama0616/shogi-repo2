# ディレクトリ構成

## 全体構成

```
web/
├── src/
│   ├── app/              # Next.js App Router（ルーティング）
│   ├── components/       # Reactコンポーネント（UI層）
│   ├── hooks/            # カスタムフック（UI状態管理）
│   ├── services/         # アプリケーションロジック層
│   ├── domain/           # ドメイン層（将棋専用ロジック）
│   ├── lib/              # 汎用ユーティリティ
│   └── types/            # 型定義
└── public/               # 静的ファイル
```

## レイヤー構成と依存関係

```
┌─────────────────────────────────────┐
│  UI層 (components)                  │
│  - 表示専用                          │
│  - ユーザー操作のハンドリング         │
└──────────────┬──────────────────────┘
               │ 使用
               ↓
┌─────────────────────────────────────┐
│  hooks層                            │
│  - UI状態管理                        │
│  - servicesの呼び出し                │
└──────────────┬──────────────────────┘
               │ 使用
               ↓
┌─────────────────────────────────────┐
│  services層                         │
│  - アプリケーションロジック           │
│  - domainの組み合わせ・調整          │
└──────────────┬──────────────────────┘
               │ 使用
               ↓
┌─────────────────────────────────────┐
│  domain層                           │
│  - 将棋ロジック                      │
│  - パーサー                          │
│  - 変化ツリー                        │
│  - ビジネスルール                    │
└─────────────────────────────────────┘
```

**依存の方向**: 上から下への一方向のみ（逆方向の依存は禁止）

## 各ディレクトリの詳細

### `/src/app` - Next.js App Router

**役割**: ルーティングとページの定義

```
app/
├── page.tsx              # トップページ
├── layout.tsx            # 共通レイアウト
├── kifu/
│   └── [id]/
│       └── page.tsx      # 棋譜詳細ページ
└── api/                  # API Routes（Phase 2以降）
    └── evaluate/
        └── route.ts
```

**ルール**:
- ページコンポーネントは薄く保つ
- 複雑なロジックは hooks や services に委譲
- Server Components と Client Components を適切に使い分け

### `/src/components` - UI層

**役割**: 表示とユーザー操作のハンドリング

```
components/
├── shogi/
│   ├── board.tsx              # 盤面
│   ├── piece.tsx              # 駒
│   ├── kifu-player.tsx        # 棋譜プレイヤー
│   └── player-controls.tsx    # 操作コントロール
├── ui/                        # 汎用UIコンポーネント
│   ├── button.tsx
│   └── modal.tsx
└── layout/
    ├── header.tsx
    └── sidebar.tsx
```

**ルール**:
- プレゼンテーショナルコンポーネントを優先
- ビジネスロジックは含まない
- hooks経由で状態を受け取る
- 再利用性を意識

### `/src/hooks` - UI状態管理層

**役割**: UI状態の管理とservicesの呼び出し

```
hooks/
├── use-kifu-player.ts    # 棋譜プレイヤーの状態管理
├── use-board.ts          # 盤面の状態管理
└── use-ai-question.ts    # AI質問機能の状態管理
```

**ルール**:
- UI状態（useState, useReducer）の管理
- servicesの呼び出しのみ（domainを直接呼ばない）
- Reactのライフサイクルに関する処理

### `/src/services` - アプリケーションロジック層

**役割**: ユースケースの実装、domainロジックの組み合わせ

```
services/
├── kifu-service.ts       # 棋譜関連のユースケース
├── ai-service.ts         # AI質問関連のユースケース
└── storage-service.ts    # データ永続化
```

**ルール**:
- domain層の機能を組み合わせてユースケースを実現
- 外部API呼び出し、データ永続化などの副作用を扱う
- UIに関する知識を持たない（Reactに依存しない）

### `/src/domain` - ドメイン層

**役割**: 将棋に関する純粋なビジネスロジック（React禁止）

```
domain/
├── shogi/                        # 将棋エンジン関連
│   ├── shogi-engine.ts           # 将棋エンジンのインターフェース
│   ├── shogi-js-engine.ts        # shogi.js のアダプター実装
│   ├── move.ts                   # USI move型の定義
│   ├── sfen.ts                   # SFENヘルパー関数
│   ├── board.ts                  # 盤面の基本操作
│   └── position.ts               # 座標・位置情報
├── kifu/                         # 棋譜パーサー・ツリー関連
│   ├── kifu-parser.ts            # 棋譜パーサーのインターフェース
│   ├── kifu-for-js-parser.ts     # kifu-for-js のアダプター実装
│   ├── kifu-tree.ts              # 変化ツリーの定義
│   ├── move-node.ts              # ツリーのノード（一手の情報）
│   └── tree-operations.ts        # ツリー操作（追加、削除、走査など）
└── analysis/                     # 評価値・解析関連
    ├── eval.ts                   # 評価値データの型定義
    ├── candidate-move.ts         # 候補手の型定義
    └── analyzer.ts               # 解析ロジック
```

**サブドメインの責務**:

- **`/shogi`**: 将棋の基本ルール、盤面操作、エンジン連携
- **`/kifu`**: 棋譜のパース、変化ツリーの管理
- **`/analysis`**: 局面評価、候補手の解析

**設計パターン**:

- **インターフェース（契約）**: `shogi-engine.ts`, `kifu-parser.ts`
  - 外部ライブラリに依存しない抽象定義

- **アダプター（実装）**: `shogi-js-engine.ts`, `kifu-for-js-parser.ts`
  - 外部ライブラリをラップして、アプリ独自の型に変換
  - ライブラリの切り替えが容易

**ルール**:
- 純粋関数を優先（副作用なし）
- React、Next.jsに依存しない
- 将棋のビジネスルールのみを扱う
- 外部ライブラリへの依存はアダプター層に隔離
- テストしやすい設計（モック化が容易）

### `/src/lib` - 汎用ユーティリティ

**役割**: 将棋に依存しない汎用的な機能

```
lib/
├── utils/
│   ├── date-formatter.ts         # 日付フォーマット
│   ├── string-utils.ts           # 文字列操作
│   └── array-utils.ts            # 配列操作
└── hooks/
    └── use-local-storage.ts      # LocalStorage用フック
```

**ルール**:
- ドメインに依存しない汎用機能
- 他のプロジェクトでも使えるレベルの抽象度

### `/src/types` - 型定義

**役割**: アプリ全体で使用する型定義

```
types/
├── shogi.ts                      # 将棋関連の型
├── api.ts                        # API関連の型
└── ui.ts                         # UI関連の型
```

**ルール**:
- アプリ独自の型定義（外部ライブラリの型に依存しない）
- 各層で共有される型

### `/public` - 静的ファイル

```
public/
├── images/
│   └── pieces/                   # 駒画像
│       ├── black-fu.svg
│       ├── white-fu.svg
│       └── ...
└── fonts/                        # カスタムフォント
```

## 依存関係のルール

### ✅ 許可される依存

```
components → hooks → services → domain
components → types
hooks → types
services → domain → types
lib → types
```

### ❌ 禁止される依存

```
domain → services (下の層が上の層に依存)
domain → React (ドメイン層はフレームワークに依存しない)
services → hooks (アプリケーション層がUI層に依存)
```

## ファイル命名規則

すべてのファイルは **kebab-case（ケバブケース）** で命名する。

- **コンポーネント**: `board.tsx`, `kifu-player.tsx`, `player-controls.tsx`
- **hooks**: `use-` prefix + kebab-case (`use-kifu-player.ts`, `use-board.ts`)
- **services**: kebab-case + `-service` suffix (`kifu-service.ts`, `ai-service.ts`)
- **domain**: kebab-case (`shogi-engine.ts`, `kifu-parser.ts`, `move-node.ts`)
- **types**: kebab-case (`shogi.ts`, `api.ts`)
- **utils**: kebab-case (`date-formatter.ts`, `string-utils.ts`)

## インポートパスのエイリアス

`tsconfig.json` で以下のパスエイリアスを設定:

- `@/*` → `./src/*`
- `@/components/*` → `./src/components/*`
- `@/hooks/*` → `./src/hooks/*`
- `@/services/*` → `./src/services/*`
- `@/domain/*` → `./src/domain/*`
- `@/lib/*` → `./src/lib/*`
- `@/types/*` → `./src/types/*`

## まとめ

この構成の**メリット**:
- ✅ 関心の分離が明確
- ✅ テストしやすい（各層を独立してテスト）
- ✅ 将棋ロジックがフレームワークから独立
- ✅ 依存関係が一方向で理解しやすい
- ✅ スケーラブル（機能追加が容易）

この構成は**クリーンアーキテクチャ**の原則に従っており、保守性と拡張性に優れています。
