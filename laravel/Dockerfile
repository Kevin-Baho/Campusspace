# syntax=docker/dockerfile:1
# FrankenPHP + Laravel + Vite + PostgreSQL (Neon DB) untuk Vercel Container Runtime.
FROM dunglas/frankenphp:1-php8.4-bookworm AS base
RUN cp "$PHP_INI_DIR/php.ini-production" "$PHP_INI_DIR/php.ini" \
    && install-php-extensions intl zip pdo_mysql pdo_pgsql pgsql gd opcache
WORKDIR /app

FROM base AS dependencies
COPY --from=composer:2 /usr/bin/composer /usr/bin/composer
COPY composer.json composer.lock ./
RUN composer install --no-dev --no-interaction --no-progress --no-scripts --optimize-autoloader --prefer-dist
COPY . .
RUN mkdir -p storage/framework/cache storage/framework/sessions storage/framework/views storage/logs bootstrap/cache public/uploads/avatars \
    && composer dump-autoload --no-dev --classmap-authoritative

FROM node:22-bookworm-slim AS assets
WORKDIR /app
COPY --from=dependencies /app /app
RUN npm ci && npm run build

FROM base AS runtime
COPY --from=dependencies --chown=www-data:www-data /app /app
COPY --from=assets --chown=www-data:www-data /app/public/build /app/public/build
COPY --chown=www-data:www-data Caddyfile /etc/frankenphp/Caddyfile
RUN setcap CAP_NET_BIND_SERVICE=+eip /usr/local/bin/frankenphp \
    && chown -R www-data:www-data /config/caddy /data/caddy /app/storage /app/bootstrap/cache /app/public/uploads
# Jangan jalankan `php artisan config:cache` saat build: env dibaca saat runtime.
RUN php artisan event:cache && php artisan view:cache
ENV PORT=80 APP_ENV=production APP_DEBUG=false APP_TIMEZONE=Asia/Jakarta LOG_CHANNEL=stderr \
    CACHE_STORE=database SESSION_DRIVER=database QUEUE_CONNECTION=sync
USER www-data
CMD ["sh", "-c", "php artisan migrate --force && php -r \"require 'vendor/autoload.php'; \\$app = require 'bootstrap/app.php'; \\$app->make(Illuminate\\Contracts\\Console\\Kernel::class)->bootstrap(); if (\\App\\Models\\User::count() === 0) { \\Illuminate\\Support\\Facades\\Artisan::call('db:seed', ['--class' => 'CampusSpaceSeeder', '--force' => true]); }\" && exec frankenphp run --config /etc/frankenphp/Caddyfile"]
