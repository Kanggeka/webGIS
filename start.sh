#!/bin/sh
sed -i "s/80/${PORT:-80}/g" /etc/apache2/ports.conf /etc/apache2/sites-available/000-default.conf

php artisan storage:link || true
php artisan config:cache
php artisan route:cache
php artisan view:cache

apache2-foreground
