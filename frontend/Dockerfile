# syntax=docker/dockerfile:1.7
FROM nginx:1.31.2-alpine

# Dedicated config file (no in-place echo hacks in the Dockerfile).
RUN rm /etc/nginx/conf.d/default.conf
COPY nginx.conf /etc/nginx/conf.d/linkedin-ai.conf

COPY index.html app.js /usr/share/nginx/html/

EXPOSE 80