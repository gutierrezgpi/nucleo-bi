# Núcleo BI

**Inteligência operacional, fiscal e preditiva sobre os dados que a empresa já tem.**

🔗 **Página:** [gutierrezgpi.github.io/nucleo-bi](https://gutierrezgpi.github.io/nucleo-bi)

Este repositório guarda a **landing page** do Núcleo BI: a apresentação da proposta e uma pesquisa de mercado curta para priorizar os primeiros módulos. O produto em si está em desenvolvimento e não faz parte deste repositório.

## A proposta

Muitas empresas já têm ERP e arquivos fiscais em dia, mas a informação fica espalhada e o histórico se perde para manter o sistema rápido. O Núcleo BI propõe uma camada analítica por cima do que já existe:

- **Integração somente leitura** com o banco do ERP e com pastas de XML (NF-e, NFC-e, CF-e) e SPED, sem trocar de sistema.
- **Histórico preservado** numa base analítica local, sem pesar no banco da operação.
- **CMV real, margem e curva ABC** por produto, categoria ou cliente, com alerta de variação de custo por fornecedor.
- **Simulação de IBS e CBS** em cima do histórico de notas, para a transição da reforma tributária.
- **Dados na máquina do cliente**: o processamento sob demanda calcula e descarta, sem guardar os dados fora.

## Pesquisa de mercado

A página tem um questionário de cerca de 2 minutos para gestores, contadores e profissionais de sistemas. As respostas vão para um Google Forms configurado em `scripts.js` (`SURVEY_CONFIG`). Também há um campo `apiEndpoint` para enviar a uma API própria no futuro.

## Tecnologia

- HTML, CSS e JavaScript puros, sem framework nem etapa de build.
- Tema claro e escuro.
- Publicação automática no GitHub Pages a cada push na `main` (`.github/workflows/static.yml`).

## Rodar localmente

```bash
python -m http.server 8000
```

Depois abra `http://localhost:8000`.

## Status

Validação de mercado. Se você trabalha com varejo, distribuição, contabilidade ou suporte de ERP e quer conversar sobre o problema, [responda a pesquisa](https://gutierrezgpi.github.io/nucleo-bi) ou escreva para [gutierrez.asd@hotmail.com](mailto:gutierrez.asd@hotmail.com).
