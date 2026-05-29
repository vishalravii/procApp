FROM node:22-alpine

RUN apk add --no-cache wget

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

ENV NODE_ENV=production
ENV DB_STORAGE=/data/database.sqlite
ENV DB_ALTER=false

EXPOSE 5000

CMD ["npm", "start"]
