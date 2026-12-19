# 青嵐学院 経営シミュレーター

新設の中高一貫進学校を経営する、リアルタイム進行の Web シミュレーションゲーム（MVP）です。

## 技術スタック

- React 18 + Vite + TypeScript
- Tailwind CSS
- Recharts（推移グラフ）
- Lucide React（アイコン）
- 状態管理: React Hooks（`useReducer` + `useEffect`）

## 起動方法

```bash
npm install
npm run dev
```

ブラウザで表示された URL（既定では `http://localhost:5173`）を開きます。

## ビルド

```bash
npm run build
npm run preview
```

`npm run build` は型チェック（`tsc --noEmit`）の後に `dist/` へ本番ビルドを出力します。

## Vercel へのデプロイ

GitHub にリポジトリを push し、Vercel で Import します。Vite プロジェクトとして自動検出されます。連携後は `main` ブランチへの push をきっかけに、本番環境へ自動でデプロイされます。

- Framework Preset: `Vite`
- Build Command: `npm run build`
- Output Directory: `dist`
- Install Command: `npm install`

環境変数は不要です。

## 遊び方

- 時間は自動で進みます（1年 = 12か月、各月4週）。ヘッダーの「一時停止 / 1x / 2x / 4x」で速度を変えられます。
- 右の「経営メニュー」から、いつでも次の操作ができます。
  - **方針**: 自由・探究 ⇔ 管理・詰め込み、先取り学習の強度
  - **設備**: 校舎・図書室・自習室・ICT環境・グラウンド・冷暖房の強化
  - **教員**: 採用と質の強化
  - **広報**: 説明会・SNS広報・地域イベント
  - **目標**: マイルストーンの達成状況
- 全国模試は毎年7月と1月の第4週に実施されます。初回の模試までは偏差値は「―（観測不明）」です。
- 毎年4月に進級と入学が起こり、学年が順次埋まっていきます。
- 速報ティッカーの「お知らせ一覧」から、お知らせを別タブ（`/notices.html`）で開けます。別タブのお知らせは、ゲームの進行に合わせて自動で更新されます。

## ディレクトリ構成

```text
src/
  game/
    types.ts        状態・アクションの型定義（個別生徒リストの拡張ポイントを記載）
    constants.ts    初期値・費用・施設・広報などのバランス定数
    initialState.ts 初期状態の生成
    logic.ts        週次進行・財務・模試・入学・Reducer などのゲームロジック
    milestones.ts   マイルストーン定義
    format.ts       金額・数値の表示フォーマット
    people.ts       キャンパスに登場する生徒・先生とコメント
    noticeStorage.ts お知らせの LocalStorage 保存・読み込み
  hooks/
    useGame.ts      リアルタイム進行とアクション（LocalStorage セーブの拡張ポイントを記載）
  components/
    Header.tsx / Ticker.tsx / CampusView.tsx / SidePanel.tsx
    Dashboard.tsx / GradeCard.tsx / Charts.tsx
    facilityVisuals.tsx
    noticeTone.ts    お知らせ種別の表示設定
    panels/         方針・設備・教員・広報・目標の各パネル
  notices/
    NoticesPage.tsx お知らせ一覧の別タブページ
    main.tsx        お知らせページのエントリー
  App.tsx
  main.tsx
  index.css
notices.html        お知らせ一覧ページの HTML
```

## 将来の拡張ポイント

- **個別生徒リスト**: `src/game/types.ts` の `GradeState` に `students: Student[]` を追加し、平均値はそこから算出する形に置き換えます。集計は `getSchoolStats()` に集約しているため、UI への影響を抑えて拡張できます。
- **LocalStorage セーブ**: `src/hooks/useGame.ts` に保存・復元処理を追加します。`GameState` を丸ごと JSON 化して保存できます。
