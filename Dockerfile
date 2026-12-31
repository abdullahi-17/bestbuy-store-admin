FROM node:26-alpine AS builder

WORKDIR /app

COPY package*.json ./

RUN npm ci

COPY . .

RUN npm run build

FROM nginx:stable-alpine-slim AS runner

RUN apk upgrade --no-cache

COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 8081

ARG APP_VERSION=0.1.0

ENV APP_VERSION=$APP_VERSION

COPY nginx.conf /etc/nginx/conf.d/nginx.conf.template

RUN envsubst '${APP_VERSION}' < /etc/nginx/conf.d/nginx.conf.template > /etc/nginx/conf.d/default.conf

RUN sed -i 's|/var/run/nginx.pid|/tmp/nginx.pid|g; s|/run/nginx.pid|/tmp/nginx.pid|g' /etc/nginx/nginx.conf \
    && chown -R 10001:10001 /var/cache/nginx
USER 10001:10001

CMD ["nginx", "-g", "daemon off;"]
