# How I work with AI agents

## English

I use AI agents as part of my daily engineering work, and I keep a human in charge of decisions, review and anything that touches production.

### Tools
- **Claude Code** is my main environment, mostly with Claude Sonnet and Opus.- **Multi-session orchestration.** I run several sessions in parallel and delegate to subagents, instead of one long conversation doing everything.
- **Model per task, for cost.** I choose the model for the job: a stronger model where reasoning matters, a faster and cheaper one for implementation.

### Giving agents context
- **Spec and steering files** (Kiro steering, `CLAUDE.md`) tell the agent about the architecture and conventions before it writes code.
- **MCP.** I use the **Linear** MCP to let an agent work from real tickets, and I have worked with ticket workflows in **Jira**.
- **Enterprise governance.** I also tried to connect an Outlook / Microsoft 365 MCP; my corporate tenant's policies blocked it. I treat that as the system working as designed: enterprise AI needs consent and security controls, and I plan around them.

### In Salesforce work
- Investigating production-deploy failures.
- Verifying error cases in UAT.
- Analysing MuleSoft endpoints.
- Developing Lightning Web Components.

A person reviews everything. Some work, such as the Enhanced Conversations storage, involves no AI agents at all.

### In NeboPay (personal project)
The agent picks a Linear ticket through the Linear MCP, implements it with Claude, pushes to GitHub and closes the ticket with a closing comment. The architecture and the decisions come from the team; the agent works inside them.

### Next
A local-first batch agent pipeline: a job offer goes in, a tailored CV comes out. It runs on a subscription I already pay for, with $0 infrastructure.

## Español

Uso agentes de IA como parte de mi trabajo diario de ingeniería, y mantengo a una persona al mando de las decisiones, la revisión y todo lo que toca producción.

### Herramientas
- **Claude Code** es mi entorno principal, sobre todo con Claude Sonnet y Opus.- **Orquestación multi-sesión.** Corro varias sesiones en paralelo y delego en subagentes, en vez de una sola conversación larga que hace todo.
- **Modelo según la tarea, por costo.** Elijo el modelo para cada trabajo: uno más potente donde importa el razonamiento, uno más rápido y barato para implementar.

### Darle contexto a los agentes
- **Archivos de especificación y steering** (Kiro steering, `CLAUDE.md`) le cuentan al agente la arquitectura y las convenciones antes de que escriba código.
- **MCP.** Uso el MCP de **Linear** para que un agente trabaje a partir de tickets reales, y trabajé con flujos de tickets en **Jira**.
- **Gobernanza enterprise.** También intenté conectar un MCP de Outlook / Microsoft 365; las políticas del tenant corporativo lo bloquearon. Lo tomo como el sistema funcionando como corresponde: la IA en la empresa necesita consentimiento y controles de seguridad, y planifico en función de eso.

### En el trabajo con Salesforce
- Investigación de fallas de deploy a Producción.
- Verificación de casos de error en UAT.
- Análisis de endpoints de MuleSoft.
- Desarrollo de Lightning Web Components.

Una persona revisa todo. Algunos trabajos, como el almacenamiento de Enhanced Conversations, no involucran agentes de IA en absoluto.

### En NeboPay (proyecto personal)
El agente toma un ticket de Linear mediante el MCP de Linear, lo implementa con Claude, sube a GitHub y cierra el ticket con un comentario de cierre. La arquitectura y las decisiones vienen del equipo; el agente trabaja dentro de ellas.

### Próximo paso
Un pipeline de agentes por lotes y local-first: entra una oferta laboral y sale un CV a medida. Corre sobre una suscripción que ya pago, con infraestructura a $0.
