# Streaks — Front-end

Interface web do **Streaks**, uma SPA (Single Page Application), sem frameworks.

## Tecnologias

- HTML5
- CSS3
- JavaScript

## Estrutura

```
streaks-frontend/
├── index.html
├── style.css
└── streaks_logic.js
```

## Pré-requisitos

A API do Streaks (back-end) precisa estar rodando em `http://localhost:5000` antes de abrir o front-end.

## Instalação e execução

```bash
git clone https://github.com/matheus-rmds/streaks-frontend
```

Abra o arquivo `index.html` diretamente no navegador (duplo clique) — não é necessário servidor local, build ou instalação de dependências.

## Funcionalidades

- Cadastro e login por email (sem senha)
- Criação, edição e exclusão de hábitos
- Marcação diária de conclusão, com cálculo de streak em tempo real
- Calendário mensal navegável por hábito, exibindo o histórico de dias concluídos
- Consumo de todas as rotas da API via `fetch`
