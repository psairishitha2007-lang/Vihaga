FROM node:22-alpine AS dependencies
WORKDIR /workspace
COPY package.json package-lock.json ./
COPY frontend/package.json frontend/package.json
COPY backend/package.json backend/package.json
COPY mobile/package.json mobile/package.json
RUN npm ci

FROM node:22-alpine AS build
WORKDIR /workspace
COPY --from=dependencies /workspace/node_modules ./node_modules
COPY --from=dependencies /workspace/frontend/node_modules ./frontend/node_modules
COPY package.json package-lock.json ./
COPY frontend ./frontend
RUN npm run build --workspace frontend

FROM node:22-alpine AS runtime
ENV NODE_ENV=production
WORKDIR /workspace
COPY --from=dependencies /workspace/node_modules ./node_modules
COPY --from=dependencies /workspace/frontend/node_modules ./frontend/node_modules
COPY --from=build /workspace/frontend/.next ./frontend/.next
COPY --from=build /workspace/frontend/public ./frontend/public
COPY --from=build /workspace/frontend/package.json ./frontend/package.json
COPY --from=build /workspace/package.json ./package.json
COPY package.json ./
EXPOSE 3000
CMD ["npm", "run", "start", "--workspace", "frontend"]
