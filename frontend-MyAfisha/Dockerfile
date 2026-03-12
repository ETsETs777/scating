# Build stage
FROM node:20-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

# API URL для браузера (запросы идут с клиента)
ARG VITE_BASE_API_URL=http://localhost:8081/api
ARG VITE_YANDEX_API_KEY=
ENV VITE_BASE_API_URL=$VITE_BASE_API_URL
ENV VITE_YANDEX_API_KEY=$VITE_YANDEX_API_KEY

RUN npm run build

# Production stage
FROM nginx:alpine

COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
