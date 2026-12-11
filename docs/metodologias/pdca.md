# Melhoria contínua — aplicação do PDCA

**Estado:** proposta para revisão. **Elaboração:** ChatGPT, projeto BPI. **Licença:** CC BY 4.0 conforme LICENSING.md.

## Objetivo e entradas

Conduzir experimentos controlados de melhoria a partir de problemas observáveis, sem confundir execução de ações com eficácia. O procedimento abaixo é uma adaptação original do BPI, não uma norma nem certificação. Entradas: processo delimitado, responsável, linha de base, ficha de indicadores, riscos e autorização do piloto.

## Procedimento

| Etapa | Trabalho | Evidência de saída |
| --- | --- | --- |
| Plan | Delimitar problema, investigar causas como hipóteses, definir intervenção, população, métricas, critérios de parada, duração e responsáveis | Plano aprovado antes da coleta |
| Do | Executar piloto limitado, registrar desvios, preservar controles e possibilidade de reversão | Registro de execução e dados autorizados |
| Check | Comparar coortes equivalentes, verificar cobertura, qualidade, efeitos adversos e incerteza | Relatório com numeradores, denominadores e limitações |
| Act | Padronizar somente se critérios satisfeitos e autorização obtida; caso contrário ajustar, repetir ou reverter | Decisão motivada, responsável e data de acompanhamento |

Não atribuir causalidade apenas a comparação antes/depois. Alterações de composição, sazonalidade e mudanças simultâneas devem ser investigadas. Se houver risco crítico, interromper o piloto conforme regra prévia, independentemente de ganho de produtividade.

## Template de registro

| Campo | Preenchimento |
| --- | --- |
| Identificador, versão e responsável | |
| Problema, fronteira e população | |
| Linha de base, fontes e cobertura | |
| Hipótese causal e evidência disponível | |
| Intervenção e alternativas | |
| Riscos, autorização e reversão | |
| Janela, corte e critérios de elegibilidade | |
| Metas, contramedidas e regras de parada | |
| Resultado, desvios e incerteza | |
| Decisão, responsável e acompanhamento | |

## Caso ilustrativo — triagem de suporte

Dependência metodológica: [BPM F05, revisão 0038477](https://github.com/maxmarinhosantos/bpm-framework/blob/00384773a70bcde57698900d4348f2ea9534fe11/docs/metodologias/indicadores.md) (repositório privado; substituir por referência pública autorizada antes de publicação).

Hipótese: um roteiro de classificação reduz retrabalho e espera. Testar em escopo autorizado, sem remover controles existentes. Medir tempo desde recebimento até primeira classificação válida, meta mediana até 20 minutos frente à linha de base fictícia de 30. Reclassificação: critério de aceite de até 2% (não superar a linha de base fictícia), com mesma população de observação completa no numerador e denominador. O teto adicional de 5% mencionado em BPM F05 não é uma meta alternativa: qualquer resultado acima de 2% impede padronização; neste caso não se atribui ao teto de 5% uma regra de parada independente. Regras de interrupção por risco devem ser definidas e aprovadas antes do piloto. Cobertura de classificação não pode cair frente à linha de base comparável. Fixar prazos de observação, tamanho de amostra, cobertura mínima de dados e critérios de parada antes do piloto.

Cenários sintéticos de decisão (não são resultados observados):

- Mediana 18 minutos, reclassificação 3/100: não padronizar; investigar qualidade.
- Mediana 19 minutos, reclassificação 2/100: apenas candidato à padronização se cobertura, comparabilidade, suficiência amostral, riscos e demais critérios estiverem demonstrados e houver autorização.
- Dados incompletos ou prazo de observação insuficiente: decisão de eficácia pendente, sem tratar ausências como zero.

## Aceite e controles

- [ ] Plano e limites aprovados antes da execução.
- [ ] Evidências reproduzíveis, sem dados pessoais ou de clientes publicados.
- [ ] Critérios de tempo, qualidade e cobertura avaliados conjuntamente.
- [ ] Decisão registrada, com reversão ou acompanhamento definido.

## Referência

ASQ, Plan-Do-Check-Act (PDCA) Cycle, https://asq.org/quality-resources/pdca-cycle — referência bibliográfica a verificar online antes da publicação. Não reproduzimos texto da fonte. O caso é fictício; não há validação empírica.
