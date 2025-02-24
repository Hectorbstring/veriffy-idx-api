FROM node:lts-alpine

RUN apk add --no-cache libssl3 openssl

WORKDIR /app

COPY package*.json ./

RUN npm install

COPY prisma ./prisma

COPY . .

RUN npm install -g prisma
RUN npx prisma generate

RUN npm run build

EXPOSE 3333

CMD [ "npm", "start" ]
