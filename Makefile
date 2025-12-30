.PHONY: help install dev build test lint format clean

help:
	@echo "Available targets:"
	@echo "  make install  - Install dependencies"
	@echo "  make dev      - Start development server"
	@echo "  make build    - Build for production"
	@echo "  make test     - Run tests"
	@echo "  make lint     - Run code quality checks"
	@echo "  make format   - Format code"
	@echo "  make clean    - Remove generated files"

install:
	npm install

dev:
	npm run dev

build:
	npm run build

test:
	npm test

lint:
	npx eslint src pages --ext .ts,.tsx,.js,.jsx

format:
	npx prettier --write src pages

clean:
	rm -rf node_modules .next build dist coverage
