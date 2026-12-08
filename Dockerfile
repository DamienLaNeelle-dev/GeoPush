# Serveur de développement Expo (Metro) pour GeoPush
FROM node:24-bookworm-slim

WORKDIR /app

# Installe les dépendances d'abord pour profiter du cache Docker
COPY package.json package-lock.json ./
RUN npm ci

COPY . .

ENV EXPO_NO_TELEMETRY=1

# Port de Metro
EXPOSE 8081

CMD ["npx", "expo", "start", "--dev-client", "--port", "8081"]
