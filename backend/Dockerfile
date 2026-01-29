FROM node:20-alpine
RUN apk add --no-cache python3 make g++
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN mkdir -p uploads/contracts uploads/photos uploads/documents uploads/temp backups
EXPOSE 3001
CMD ["node", "src/server.js"]
