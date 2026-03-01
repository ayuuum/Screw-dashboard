# スクリュウ予算管理（株式会社スクリュウ向け）

Next.js 15（App Router）と Supabase で案件単位の予算・実績管理と進捗可視化を行う Web アプリです。

## 技術スタック

- **フロント**: Next.js 15 (App Router), Tailwind CSS, shadcn/ui, Recharts
- **BFF/API**: Server Actions, Route Handlers
- **DB・認証・リアルタイム**: Supabase (PostgreSQL, Auth, Realtime)

## セットアップ

### 1. 依存関係のインストール

```bash
npm install
```

### 2. Supabase プロジェクトの作成

1. [Supabase](https://supabase.com) でプロジェクトを作成
2. ダッシュボードの **SQL Editor** で以下を順に実行:
   - `supabase/migrations/20250301000001_create_tables.sql`
   - `supabase/migrations/20250301000002_rls.sql`
3. **Authentication** → **Providers** で「Email」を有効化（メール+パスワード）

### 3. 環境変数

`.env.local.example` をコピーして `.env.local` を作成し、Supabase の URL と anon key を設定してください。

```bash
cp .env.local.example .env.local
```

`.env.local` に以下を設定:

- `NEXT_PUBLIC_SUPABASE_URL`: Supabase プロジェクトの URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Supabase の anon (public) key

（Supabase ダッシュボードの **Settings** → **API** で確認できます。）

### 4. 開発サーバーの起動

```bash
npm run dev
```

[http://localhost:3000](http://localhost:3000) を開き、`/signup` でアカウント作成後、ログインして利用できます。

## 主な機能

- **ダッシュボード** (`/`): 全案件の消化率サマリー、予算超過・超過間近アラート
- **案件一覧** (`/projects`): 案件リスト、予算進捗サマリー、アーカイブフィルタ、新規作成
- **案件詳細** (`/projects/[id]`): 基本情報編集、予算設定（制作費・媒体費・外注費・その他）、実績一覧・追加・編集・削除、カテゴリ別予算 vs 実績の棒グラフ、80% / 100% アラート
- **認証**: `/login`, `/signup`（Supabase Auth メール+パスワード）

## ビルド

```bash
npm run build
npm start
```

## Vercel へのデプロイ

Supabase を設定しない場合は **デモモード**（ログイン不要・サンプルデータ表示）で動作します。

### 手順

1. **GitHub に push**  
   このリポジトリを GitHub に push する。

2. **Vercel でプロジェクトをインポート**  
   - [vercel.com](https://vercel.com) にログイン（GitHub 連携推奨）
   - **Add New** → **Project** でリポジトリを選択
   - フレームワークは **Next.js** としてそのまま **Deploy**

3. **（任意）Supabase を使う場合**  
   Vercel の **Settings** → **Environment Variables** に以下を追加し、再デプロイする。
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
