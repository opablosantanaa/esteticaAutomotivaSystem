# Sistema de gestão para estéticas automotivas e lava-jatos

Um sistema feito para ser usado no celular, de pé, no pátio. Ele registra cada carro que chega, acompanha o prazo de entrega, registra o pagamento e mostra quanto cada loja faturou, gastou e lucrou. Funciona para uma loja ou para várias no mesmo sistema.

**Em uso real:** o sistema já roda no dia a dia de uma estética automotiva com duas lojas, onde a equipe registra os atendimentos e o dono acompanha os números pelo celular.

A página de divulgação do sistema está no ar em **[esteticaautomotivasystem.pages.dev](https://esteticaautomotivasystem.pages.dev/)** (o código dela fica em [`site_web/`](site_web/)). O código do sistema fica em outro repositório.

## O que o sistema faz

- **Novo atendimento em menos de 30 segundos:** modelo, placa (opcional), porte e serviços. O preço sai calculado pela tabela.
- **Pátio ao vivo:** todos os carros em andamento, ordenados pela previsão de entrega. Os atrasados ficam em vermelho.
- **Conclusão e pagamento:** dinheiro, PIX, débito, crédito ou vários juntos, com desconto calculado na hora.
- **Tabela de preços única** para todas as lojas, com preço fixo ou por porte do veículo.
- **Avisos ao dono:** "produto acabou" e "máquina com problema" chegam ao administrador pelo app.
- **Despesas:** produtos, manutenção e contas fixas, com cópia das fixas do mês anterior.
- **Painéis:** financeiro (faturamento, ticket médio, descontos, resultado) e de eficiência (entregas no prazo, atraso médio, serviços que mais atrasam), com exportação para planilha.
- **Três níveis de acesso:** Funcionário, Sócio e Administrador.
- **Histórico de alterações:** registra quem mudou o quê e quando. Atendimentos nunca são apagados, só cancelados com motivo.
- **Tema "Sol"** para ler a tela sob sol forte, e instalação no celular como app.

## Como funciona por dentro

### Ciclo de um atendimento

Cada atendimento passa por três estados: **em andamento**, **concluído** ou **cancelado**. A chegada é a hora do servidor no momento do registro. A previsão de entrega é sugerida pela soma das durações dos serviços escolhidos, e quem registra pode aceitar ou trocar o horário.

Na conclusão, o sistema compara a hora de entrega com a previsão vigente naquele momento. Se passou, o atendimento conta como atrasado, com os minutos de atraso. Não há tolerância: um minuto depois da previsão já é atraso.

Um atendimento nunca é apagado no uso normal. Cancelar exige um motivo, e o registro continua no histórico. Para corrigir um atendimento já concluído, o administrador o reabre, edita e conclui de novo. Nesse caso, o valor sai dos painéis e volta a contar pela nova data de conclusão.

### Preço e desconto

Cada serviço tem preço **fixo** ou **por porte** (pequeno, médio, grande, utilitário). O porte é opcional no registro: se o serviço for por porte e ninguém escolher o porte, vale o menor valor, exibido como "a partir de".

No registro, o sistema copia o nome e o preço de cada serviço para dentro do atendimento. Assim, mudar a tabela depois não altera o valor de vendas antigas.

O desconto é informado pelo valor cobrado, não pela porcentagem. O sistema calcula `desconto % = (1 − cobrado ÷ original) × 100` e mostra o resultado em reais e em porcentagem. O valor cobrado precisa ficar entre zero e o valor original, e essa regra é validada na tela e na API.

Desconto e atraso não são gravados em colunas próprias. Os dois saem de contas sobre os dados que já existem (`original − cobrado` e `conclusão − previsão`), o que evita números duplicados e divergentes.

### Pagamento e faturamento

Na conclusão, o pagamento pode ser dividido entre várias formas, e a soma delas precisa ser igual ao valor cobrado. O faturamento conta pela **data de conclusão**, não pela data de chegada.

Valores em dinheiro usam `numeric(10,2)` no banco e `BigDecimal` no Java, nunca ponto flutuante. Datas são gravadas com fuso e exibidas no horário de Recife.

### Avisos, produtos e máquinas

Avisar que um produto acabou cria um aviso para o administrador. Quando alguém lança a compra desse produto, a compra vira uma despesa e o aviso se fecha sozinho.

Uma máquina avaliada como "com problema" ou "parada" também gera um aviso. Cada máquina guarda o histórico das avaliações, e o status atual é o da última.

### Painéis

O painel financeiro soma os valores cobrados dos atendimentos concluídos no período, desconta as despesas e mostra o resultado. Cada número é comparado com o período anterior de mesma duração.

O painel de eficiência mede a porcentagem de entregas no prazo e o atraso médio entre os atrasados. Também compara o tempo real com o estimado de cada serviço, usando só atendimentos com um serviço, para a comparação ser justa. Essa comparação ajuda a ajustar as durações da tabela.

### Sincronização entre celulares

A API e o banco central são a única fonte de dados: todo celular lê e grava no mesmo lugar. O pátio, os avisos e os painéis se atualizam a cada 30 segundos enquanto estão abertos. Para o volume de duas lojas, essa atualização periódica resolve o problema com bem menos código do que uma conexão em tempo real.

### Permissões e segurança

Toda permissão é verificada no servidor. Esconder um botão na tela é só conveniência. Funcionário e Sócio só acessam dados das lojas a que estão vinculados, mesmo chamando a API diretamente.

As senhas são guardadas com BCrypt. A sessão fica num cookie `HttpOnly` e é guardada no banco, então reiniciar o servidor não desconecta ninguém. Depois de cinco senhas erradas, a conta trava por 15 minutos. Usuários novos recebem uma senha provisória e precisam trocá-la no primeiro acesso.

Toda criação, edição ou cancelamento grava na auditoria quem fez, quando e a linha inteira antes e depois da mudança, em JSON.

O sistema guarda só o modelo e a placa do carro. Não há dados pessoais de clientes.

## Tecnologias (visão geral)

| Parte | Tecnologia |
|---|---|
| Telas (front-end) | React + TypeScript, com Vite e Tailwind CSS. Instalável no celular (PWA) |
| Servidor (back-end) | Java com Spring Boot (Spring Security, Spring Session JDBC, `JdbcClient` com SQL explícito e migrações com Flyway) |
| Banco de dados | PostgreSQL (Neon) |
| Hospedagem | Cloudflare Pages (telas) e Render (servidor), com backup diário automático pelo GitHub Actions |

A interface e o front-end do sistema foram montados com uso supervisionado de IA: as telas foram geradas com apoio de IA e revisadas, ajustadas e testadas pelo desenvolvedor antes de entrar em uso.

---

Desenvolvido por [@opablosantanaa](https://www.opablosantanaa.com.br/).
