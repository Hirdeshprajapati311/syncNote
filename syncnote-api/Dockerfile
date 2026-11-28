
# ==========================================
# Base PHP image
# ==========================================
FROM php:8.5-fpm-bookworm AS php-base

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


# ==========================================
# Stage 1: Install Composer dependencies
# ==========================================
FROM php-base AS vendor

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

COPY . .

RUN composer install \
    --no-dev \
    --no-interaction \
    --prefer-dist \
    --optimize-autoloader


# ==========================================
# Stage 2: Build frontend assets
# ==========================================
FROM node:22-bookworm AS assets

WORKDIR /app

COPY package*.json ./

RUN npm ci

COPY . .

RUN npm run build


# ==========================================
# Stage 3: Production image
# ==========================================
FROM php-base AS production

# Install Nginx and Supervisor
RUN apt-get update && apt-get install -y \
    nginx \
    supervisor \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /var/www/html

# Copy Laravel application
COPY . .

# Copy Composer dependencies
COPY --from=vendor /var/www/html/vendor ./vendor

# Copy compiled frontend assets
COPY --from=assets /app/public/build ./public/build

# Create Laravel storage directories and set permissions
RUN mkdir -p \
    storage/framework/cache \
    storage/framework/sessions \
    storage/framework/views \
    storage/logs \
    bootstrap/cache \
    && chown -R www-data:www-data storage bootstrap/cache

# Configure Nginx
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf

# Configure Supervisor
COPY docker/supervisord.conf /etc/supervisor/conf.d/supervisord.conf

# Configure Laravel startup script
COPY docker/entrypoint.sh /usr/local/bin/entrypoint.sh

RUN chmod +x /usr/local/bin/entrypoint.sh

# Render web service port
EXPOSE 10000

# Start Laravel application
CMD ["/usr/local/bin/entrypoint.sh"]
