# FROM node:lts-alpine

# RUN apk add --no-cache openssl

# WORKDIR /app

# COPY package*.json ./

# RUN npm install

# COPY prisma ./prisma

# COPY . .

# RUN npx prisma generate

# RUN npm run build

# EXPOSE 3333

# CMD ["node", "dist/server.cjs"]


### --- Builder Stage --- ###
FROM node:22-alpine AS builder
# Install necessary packages

RUN apk add --no-cache openssl

WORKDIR /app

COPY package*.json ./
RUN npm install
# Dockerfile




# Certifique-se de que pino-pretty está listado como dependência/dev





COPY . .
RUN npm run prisma:generate
RUN npm run build
RUN npm install pino-pretty --save-dev

### --- Final Runtime Image --- ###
FROM node:22-alpine

RUN apk add --no-cache openssl

WORKDIR /app

# Copy only package.json and install prod-only deps
COPY package*.json ./
RUN npm install --omit=dev

# Copy app artifacts from builder
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/verify-idx-openapi.json ./verify-idx-openapi.json
COPY --from=builder /app/websockets-api.yaml ./websockets-api.yaml

# Copy generated Prisma Client only
COPY --from=builder /app/node_modules/@prisma ./node_modules/@prisma
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma

EXPOSE 3333

CMD ["node", "dist/server.cjs"]