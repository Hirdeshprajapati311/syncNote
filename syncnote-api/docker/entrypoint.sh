
#!/bin/sh

set -e

echo "Clearing old Laravel configuration..."
php artisan config:clear

echo "Caching Laravel configuration..."
php artisan config:cache

echo "Running database migrations..."
php artisan migrate --force

echo "Starting application processes..."
exec /usr/bin/supervisord -c /etc/supervisor/conf.d/supervisord.conf
