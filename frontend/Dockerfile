# Use the official Node.js 21.7.3 image as a base image
FROM node:21.7.3-alpine as build

# Set the working directory in the image
WORKDIR /usr/src/app

# Copy package.json and package-lock.json to the image
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy the entire project directory into the image
COPY . .

# Build the project
RUN npm run build

# Expose port 3000 to the outside world
EXPOSE 3000

# Run the React application
CMD ["npm", "start"]
