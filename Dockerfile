FROM node:lts-alpine

WORKDIR /usr/src/app

COPY package.json .
COPY package-lock.json .

RUN npm install

COPY . ./

EXPOSE 3333

RUN npm run build

CMD [ "node", "dist/src/index.js"]