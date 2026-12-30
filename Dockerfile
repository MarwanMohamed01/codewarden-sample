FROM node:latest
WORKDIR /app
ENV AWS_ACCESS_KEY_ID=AKIALFKQLMOP5LO4XCSG
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --ignore-scripts
COPY src ./src
EXPOSE 3000
HEALTHCHECK NONE
CMD ["node", "src/server.ts"]
