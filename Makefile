COMPOSE = docker compose -f docker/docker-compose.yml --env-file .env

all: up

up:
	$(COMPOSE) up -d --build --renew-anon-volumes

down:
	$(COMPOSE) down

logs:
	$(COMPOSE) logs -f

clean:
	$(COMPOSE) down -v

fclean: clean
	docker system prune -af

re: fclean all

.PHONY: all up down logs clean fclean re
