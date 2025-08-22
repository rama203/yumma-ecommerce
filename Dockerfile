# Utilise une image officielle de Node.js
FROM node:18

# Définir le répertoire de travail à /app
WORKDIR /app

# Copier les fichiers package.json et package-lock.json
COPY package*.json ./

# Installer les dépendances
RUN npm install

# Copier le reste des fichiers
COPY . .

#definir la variable d'environnement port (cloud run l'utilise)
ENV PORT=3000

# Exposer le port utilisé par l'application
EXPOSE 3000

# Démarrer le serveur
CMD ["node", "server.js"]