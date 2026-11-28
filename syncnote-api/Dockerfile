
#Base PHP image
FROM php:8.3-fpm-bookworm AS php-base

# Install system dependencies and PHP extensions
RUN apt-get update && apt-get install -y \
    libpq-dev \
    libzip-dev \
    unzip \
    && docker-php-ext-install \
    pdo_pgsql \
    bcmath \
    zip \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /var/www/html

# Stage 1: Install Composer dependencies
FROM php-base AS vendor

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

COPY . .

RUN composer install \
    --no-dev \
    --no-interaction \
    --prefer-dist \
    --optimize-autoloader


# Stage 2: Build frontend assets
FROM node:22-bookworm AS assets

WORKDIR /app

COPY package*.json ./

RUN npm ci

COPY . .

RUN npm run build

# Stage 3: Production image
FROM php-base AS production

RUN apt-get update && apt-get install -y \
    nginx \
    supervisor \ 
    && rm -rf /var/lib/apt/lists/*

WORKDIR /var/www/html

COPY . .

COPY --from=vendor /var/www/html/vendor ./vendor

COPY --from=assets /app/public/build ./public/build

# Create Laravel storage directories and set permissions
RUN mkdir -p storage/framework/cache \
    storage/framework/sessions \
    storage/framework/views \
    storage/logs \
    bootstrap/cache \
    && chown -R www-data:www-data storage bootstrap/cache

EXPOSE 10000

CMD ["/usr/bin/supervisord","-c","etc/supervisor/conf.d/supervisord.conf"]