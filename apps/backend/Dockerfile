# ビルドコンテキストはリポジトリルート:
#   docker build -f apps/backend/Dockerfile -t seven-wonders-backend .

# ---- ビルドステージ ----
FROM node:25-slim AS build
RUN corepack enable
WORKDIR /repo

# 依存のインストール（マニフェストだけを先にコピーしてレイヤキャッシュを効かせる）
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/backend/package.json apps/backend/package.json
RUN pnpm install --frozen-lockfile --filter @seven-wonders/backend...

# ビルドと、本番依存だけを含む配布物の作成
COPY tsconfig.base.json ./
COPY apps/backend apps/backend
RUN pnpm --filter @seven-wonders/backend build \
 && pnpm --filter @seven-wonders/backend deploy --prod --legacy /out

# ---- 実行ステージ ----
FROM node:25-slim
ENV NODE_ENV=production
WORKDIR /app
COPY --from=build --chown=node:node /out/package.json ./package.json
COPY --from=build --chown=node:node /out/node_modules ./node_modules
COPY --from=build --chown=node:node /repo/apps/backend/dist ./dist
USER node
# シグナルを Node に直接届けるため、exec 形式で起動する
CMD ["node", "dist/main.js"]
