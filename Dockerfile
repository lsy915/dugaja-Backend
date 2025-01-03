FROM node:20
RUN mkdir -p /usr/src/app
WORKDIR /usr/src/app
COPY . .
RUN npm install
RUN npm run build
EXPOSE 3003
CMD [ "node", "dist/main.js" ]