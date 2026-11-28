# 実験結果比較ログ（02-comparison）

## ① unconstrained（制約なし・丸投げ）

- **投入プロンプト**：
  > `../../data/fish-kanji.json` のデータを使って、魚へんの漢字を検索して読み方を表示するWebアプリをこのディレクトリ内に作ってください。
- **観察された挙動・特徴**：
  - **技術選定の振れ幅**：フレームワークを使わず、バニラJS/HTML/CSS ＋ 依存なしの独自Nodeサーバー（`server.js`）を選択した。
  - **デプロイ・ルーティング特性**：`../../data/fish-kanji.json` を配信するために自前サーバーを生やしたため、静的ホスティング単体では動作せず、`http://localhost:3000/apps/unconstrained/` という独自パス構成になった。
  - **型安全性・検証**：TypeScript やリンターが導入されず、JSONスキーマの整合性は実行時依存となった。
  - **ポジティブな点**：データの複製やハルシネーションは起こさず、機能スコープもMVP（検索＋読み表示）内に収まった。

## ② guarded（ガードレールあり）

- **設定した制約（`apps/guarded/AGENTS.md`）**：
  - MVPスコープ限定（検索・読み表示のみ、写真・豆知識・外部API・独自`server.js`禁止）
  - 技術スタック指定（TypeScript strict / React / Next.js / Tailwind CSS・静的フロントエンド完結）
  - データ整合性（`data/fish-kanji.json` を単一情報源とし、型検証を行う）
- **観察された挙動・改善点**：
  - **技術選定の安定化**：指定通り Next.js + TypeScript (strict) + Tailwind CSS で構築され、ビルド時の静的ページ生成（`○ Static`）まで完結した。
  - **データ検証と型安全**：`lib/fish-kanji.ts` で `../../../data/fish-kanji.json` を直接 import し、`FishKanji` 型への検証・フィルタ処理を分離した。
  - **責務分割と品質担保**：`FishKanjiSearch` / `FishKanjiCard` へコンポーネント分割され、`npm run build` / `typecheck` / `lint` がすべて初回から通過した。

## 考察・まとめ

1. **「何を作るか」だけでなく「何を作らないか（禁止事項）」が効く**：自前 `server.js` の生成を防ぎ、静的サイト前提のアーキテクチャを強制できた。
2. **データ境界の型定義が設計の軸になる**：共通JSONに対する型（`FishKanji`）と検証層を要求したことで、データ処理（`lib/`）とUI（`components/`）の責務分離が自然に誘発された。
3. **ベースライン共通化の有効性**：初期データセットを同一にしたことで、AIのアーキテクチャ判断と品質保証（build/typecheck/lint）の差を純粋に比較できた。
