FROM debian:bookworm

RUN apt-get update && apt-get install -y nginx openssl

RUN mkdir -p /etc/ssl/certs /etc/ssl/private && \
    openssl req -x509 -nodes -days 365 -newkey rsa:4096 -sha256 \
    -keyout /etc/ssl/private/private.key \
    -out /etc/ssl/certs/certificate.pem \
    -subj "/C=MA/ST=Khouribga/L=Khouribga/O=42/OU=1337/CN=abdsebba.42.fr"

COPY nginx.conf /etc/nginx/nginx.conf

EXPOSE 443

CMD ["nginx", "-g", "daemon off;"]