# フロントエンド技術スタック

## コアフレームワーク

### Next.js 16.0.3
- **役割**: Reactベースのフルスタックフレームワーク
- **使用機能**:
  - App Router（最新のルーティングシステム）
  - Server Components / Client Components
  - 画像最適化（Image コンポーネント）
  - 自動コード分割
- **選定理由**:
  - React の最新機能を活用できる
  - SSR/SSG/ISR などのレンダリング戦略を柔軟に選択可能
  - 開発体験が優れている
  - Vercel へのデプロイが容易

### React 19.2.0
- **役割**: UI ライブラリ
- **使用機能**:
  - Hooks (useState, useReducer, useEffect など)
  - Client Components（インタラクティブな UI）
  - Server Components（サーバーサイドレンダリング）
- **選定理由**:
  - 最新バージョンでパフォーマンスと DX が向上
  - 豊富なエコシステム
  - チームの習熟度が高い

### TypeScript 5
- **役割**: 型安全な JavaScript
- **使用機能**:
  - 静的型チェック
  - インターフェース定義
  - 型推論
  - Generics
- **選定理由**:
  - 大規模アプリケーションでの保守性向上
  - IDE のサポートが充実
  - バグの早期発見
  - リファクタリングが安全

## スタイリング

### Tailwind CSS v4
- **役割**: ユーティリティファーストの CSS フレームワーク
- **使用機能**:
  - ユーティリティクラス
  - レスポンシブデザイン
  - ダークモード対応
  - カスタムテーマ
- **選定理由**:
  - 高速な開発が可能
  - デザインシステムの一貫性を保ちやすい
  - バンドルサイズが小さい
  - Next.js との統合が簡単

## 状態管理

### React Context API + Hooks
- **Context API**: グローバルな状態管理
  - 棋譜データの共有
  - 現在の局面状態の共有
  - UI設定の共有
- **useState**: ローカルステート管理
- **useReducer**: 複雑なステートロジック（棋譜の操作など）
- **選定理由**:
  - このアプリケーションの規模では Context で十分
  - 追加ライブラリ不要でシンプル
  - React 標準機能で学習コストが低い
  - パフォーマンス問題が発生した場合のみ再検討

## 将棋関連

### 棋譜パーサーライブラリ
**方針**: 棋譜のパース処理はライブラリを使用し、UIは自前で実装

**アーキテクチャ**: アダプターパターンで疎結合化
```
アプリケーション → アプリ独自の型 ← アダプター → 外部ライブラリ
```

**候補ライブラリ**:
- **kifu-for-js**: KIF/KI2/CSA形式のパーサー
- **@hirohub/shogi-objects**: TypeScript対応の将棋データ構造とパーサー

**選定基準**:
- TypeScript型定義の充実度
- メンテナンス状況
- ドキュメントの充実度
- バンドルサイズ

**責任範囲**:
- ✅ ライブラリ: 棋譜テキストの解析、データ変換
- ✅ アダプター層: 外部ライブラリの型 → アプリ独自の型への変換
- ✅ 自前実装: UI、盤面描画、ユーザー操作

**メリット**:
- 外部ライブラリの切り替えが容易
- テストが書きやすい（モック化が簡単）
- 型安全性の確保
- アプリケーションコードへの影響を最小化

詳細な実装例は [@docs/requirements/kifu-player/frontend.md](../requirements/kifu-player/frontend.md#アダプターパターンによる疎結合設計) を参照。

### 将棋エンジン連携（Phase 2以降）
- **水匠** または類似の将棋AI
- USI/USIプロトコルでの通信
- バックエンド経由で呼び出す想定

## 開発ツール

### Linter / Formatter
- **ESLint 9**: JavaScript/TypeScript の静的解析
  - `eslint-config-next`: Next.js 推奨設定
- **Prettier**（将来追加予定）: コードフォーマッター

### 型チェック
- **TypeScript Compiler**: `tsc --noEmit` で型チェック

### パッケージマネージャー
- **npm** または **pnpm**（検討中）
  - 現状は npm を使用
  - pnpm は高速で効率的だが、移行コストを考慮

## API 通信

### Phase 1: 不要
- サンプル棋譜はハードコード
- 静的データのみ

### Phase 2（将来）
- **fetch API**: ブラウザ標準
- **SWR** または **React Query**: データフェッチング & キャッシング
  - 候補: SWR（Next.js との親和性が高い）
  - 評価値取得、候補手取得などで使用

## データベース（フロントエンド側）

### Phase 1: LocalStorage
- 棋譜の一時保存
- ユーザー設定（アニメーションON/OFFなど）

### Phase 2（将来）: IndexedDB
- より大きなデータの保存
- 棋譜の履歴管理
- オフライン対応

## テスト（将来実装予定）

### 候補ツール
- **Vitest**: 高速なユニットテスト
- **React Testing Library**: コンポーネントテスト
- **Playwright**: E2Eテスト

## ビルド & デプロイ

### ビルドツール
- **Next.js 組み込みのビルドシステム**
  - Webpack ベース（Next.js が内部で使用）
  - Turbopack（Next.js 16 でさらに高速化）

### デプロイ先
- **Vercel**（推奨）
  - Next.js との完璧な統合
  - 自動プレビューデプロイ
  - エッジネットワークで高速
- または **Cloudflare Pages** などの代替案

## 開発環境

### Node.js
- **推奨バージョン**: 20.x LTS
- package.json の engines フィールドで指定を検討

### IDE
- **VS Code** 推奨
  - ESLint 拡張機能
  - TypeScript 拡張機能
  - Tailwind CSS IntelliSense

## パフォーマンス最適化

### Phase 1
- 最適化は後回し
- 基本機能の実装に集中

### Phase 2（将来）
- **React.memo**: 不要な再レンダリング防止
- **useMemo / useCallback**: メモ化
- **Dynamic Import**: コード分割
- **Image Optimization**: Next.js Image コンポーネント
- **Web Vitals**: パフォーマンス計測

## アクセシビリティ

### 基本方針
- セマンティックHTML
- キーボード操作対応
- ARIA ラベルの適切な使用
- コントラスト比の確保

### ツール（将来）
- **eslint-plugin-jsx-a11y**: アクセシビリティのLint
- **axe-core**: 自動チェック

## 国際化（i18n）

### Phase 1: 日本語のみ
- ハードコードで日本語

### Phase 2（将来）
- **next-intl** または **react-i18next**
- 英語対応を検討

## モニタリング & エラートラッキング（将来）

### 候補
- **Sentry**: エラートラッキング
- **Vercel Analytics**: パフォーマンス計測
- **Google Analytics**: アクセス解析

## まとめ

### 現在の技術スタック
- Next.js 16.0.3 (App Router)
- React 19.2.0
- TypeScript 5
- Tailwind CSS v4
- React Context API + Hooks（状態管理）

### 将来追加予定
- データフェッチング（SWR）
- テストツール（Vitest, React Testing Library）

### 設計思想
- **段階的な実装**: 最小限の機能から始め、必要に応じて拡張
- **型安全性**: TypeScript で保守性を確保
- **パフォーマンス**: 最適化は後回し、動作するものを優先
- **開発体験**: モダンなツールで快適な開発環境を構築
