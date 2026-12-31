.PHONY: check run
check:
	node --test test/reports.mjs
	npm run lint -- --no-fix
	npm run build

run:
	npm run serve

.PHONY: compose-check
compose-check:
	docker compose config --quiet
