# Use Node.js LTS alpine image for a lightweight container
FROM node:lts-alpine


# Set the working directory inside the container
WORKDIR /app

# RUN sudo apt-get update && sudo apt-get install -y openssl libssl-dev
# Copy package.json and package-lock.json for dependency installation
COPY package.json package-lock.json ./

# Install production dependencies only
RUN npm install

# Copy Prisma schema file for the Prisma client
COPY prisma ./prisma

# Copy the rest of the application code into the container
COPY . .

# Build the app
RUN npm run build

# Run Prisma generate to initialize the Prisma client
RUN npx prisma generate

RUN ls -l
# # Expose the application's port
# EXPOSE 3333


# Command to run the application
CMD [ "node", "dist/server.cjs" ]
