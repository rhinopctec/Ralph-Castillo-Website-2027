FROM php:8.4-apache
RUN a2enmod rewrite headers expires deflate \
 && mv "$PHP_INI_DIR/php.ini-production" "$PHP_INI_DIR/php.ini" \
 && printf 'ServerTokens Prod\nServerSignature Off\nServerName localhost\n' > /etc/apache2/conf-enabled/zz-site.conf
COPY site/ /var/www/html/
RUN chown -R www-data:www-data /var/www/html/app/data
COPY docker/make-config.php /opt/make-config.php
