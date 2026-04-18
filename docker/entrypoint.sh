#!/bin/bash
set -e

cd /var/www/html

# Determine the role of this container
ROLE=${CONTAINER_ROLE:-app}

if [ "$ROLE" = "app" ]; then
    # Only the main app container installs composer dependencies
    if [ ! -f "vendor/autoload.php" ]; then
        echo "Installing Composer dependencies..."
        rm -rf vendor
        composer install --no-interaction --prefer-dist --optimize-autoloader --no-scripts --no-cache
        composer dump-autoload
    fi
else
    # Queue/Scheduler: wait for main app to finish installing
    echo "Waiting for vendor/autoload.php (installed by app container)..."
    while [ ! -f "vendor/autoload.php" ]; do
        sleep 2
    done
    echo "Dependencies ready."
fi

# Create .env if it doesn't exist
if [ ! -f ".env" ]; then
    echo "Creating .env file..."
    cp .env.example .env
fi

# Generate app key if not set
if grep -q "^APP_KEY=$" .env 2>/dev/null; then
    echo "Generating application key..."
    php artisan key:generate --force
fi

# Set correct permissions
chown -R www-data:www-data storage bootstrap/cache 2>/dev/null || true
chmod -R 775 storage bootstrap/cache 2>/dev/null || true

# Wait for database to be ready
echo "Waiting for database..."
max_retries=30
counter=0
until php -r "try { new PDO('pgsql:host=' . getenv('DB_HOST') . ';port=' . (getenv('DB_PORT') ?: '5432') . ';dbname=' . getenv('DB_DATABASE'), getenv('DB_USERNAME'), getenv('DB_PASSWORD')); echo 'ok'; } catch(Exception \$e) { exit(1); }" 2>/dev/null || [ $counter -ge $max_retries ]; do
    counter=$((counter + 1))
    echo "Waiting for database... attempt $counter/$max_retries"
    sleep 2
done

if [ $counter -lt $max_retries ]; then
    # Run migrations
    echo "Running migrations..."
    php artisan migrate --force 2>/dev/null || echo "Migration failed or already up to date"
fi

# Clear and cache config
php artisan config:clear 2>/dev/null || true
php artisan route:clear 2>/dev/null || true
php artisan view:clear 2>/dev/null || true

echo "Application ready!"

# Execute the main command
exec "$@"
