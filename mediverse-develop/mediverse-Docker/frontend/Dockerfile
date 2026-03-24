# Dockerfile for React Frontend
FROM node:20-slim

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy source code
COPY . .

# Expose port (Vite default or as defined in compose)
EXPOSE 5173

# Run development server
CMD ["npm", "run", "dev", "--", "--host"]
