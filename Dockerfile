FROM node:20-alpine

WORKDIR /app

# Copy Node app dependencies
COPY package*.json ./
RUN npm install --production

# Copy app code
COPY . .

EXPOSE 3000

CMD ["npm", "start"]
