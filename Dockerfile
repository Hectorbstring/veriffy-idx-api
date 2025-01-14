FROM node:lts-alpine

WORKDIR /app

COPY package.json package-lock.json ./

RUN npm install

COPY prisma ./prisma

COPY . .

RUN npm run build

RUN npx prisma generate

CMD [ "node", "dist/server.cjs" ]
