# Case studies

Each case study is written in English first, followed by Spanish.

---

# 1. Document-provider migration: Docuprint → Somial (Argentina)

## English

**Context.** Salesforce developer at Capgemini on the ENEL Group account (energy). This migration was for Argentina.

**Problem.** The Docuprint contract was expiring, so the client had to move to a new document provider, Somial. Docuprint was embedded in a Visualforce page; Somial needed a new integration and a new way to appear inside Salesforce.

**Constraints.**
- A hard deadline, set by the expiry of the Docuprint contract.
- The vendor owned document handling and the replication of existing behaviour, so the work depended on coordinating with them.
- Existing documents had to move across without disrupting users.
- Secrets must not live in code.

**My approach.** I replaced the Visualforce page with a Lightning Web Component and built the new connection to Somial. I identified the behaviour gaps between the old setup and the new provider, and worked with the vendor so they replicated what was missing. The vendor migrated document deltas through scheduled, controlled backups aligned with the deadline, and we agreed the cutover plan together.

**Technical decisions.**
- **LWC embedding Somial's iframe** in place of the Visualforce page. Users stay in Salesforce while the provider renders its own UI.
- **Authentication with External Credentials + Named Credentials + a Named Principal**, using the provider's consumer key and secret. The secrets stay in Salesforce's credential framework, never in Apex or LWC code.
- **Gap list as the contract with the vendor:** every behaviour I found missing became an explicit item for them to replicate.

**Result.** Delivered on time. The go-live was smooth, with no major issues.

## Español

**Contexto.** Desarrollador Salesforce en Capgemini en la cuenta de ENEL Group (energía). Esta migración fue para Argentina.

**Problema.** El contrato con Docuprint estaba por vencer, así que el cliente tenía que pasar a un nuevo proveedor de documentos, Somial. Docuprint estaba embebido en una página Visualforce; Somial necesitaba una nueva integración y una nueva forma de mostrarse dentro de Salesforce.

**Restricciones.**
- Una fecha límite fija, marcada por el vencimiento del contrato de Docuprint.
- El proveedor era responsable del manejo de documentos y de replicar el comportamiento existente, así que el trabajo dependía de coordinar con él.
- Los documentos existentes tenían que migrarse sin interrumpir a los usuarios.
- Los secretos no pueden estar en el código.

**Mi enfoque.** Reemplacé la página Visualforce por un Lightning Web Component y construí la nueva conexión con Somial. Identifiqué las brechas de comportamiento entre la configuración anterior y el nuevo proveedor, y trabajé con el proveedor para que replicara lo que faltaba. El proveedor migró los deltas de documentos mediante backups programados y controlados, alineados con la fecha límite, y acordamos juntos el plan de corte.

**Decisiones técnicas.**
- **LWC que embebe el iframe de Somial** en lugar de la página Visualforce. Los usuarios se quedan en Salesforce y el proveedor muestra su propia interfaz.
- **Autenticación con External Credentials + Named Credentials + Named Principal**, usando el consumer key y secret del proveedor. Los secretos quedan en el framework de credenciales de Salesforce, nunca en código Apex o LWC.
- **La lista de brechas como contrato con el proveedor:** cada comportamiento que encontré faltante pasó a ser un ítem explícito para que lo replicaran.

**Resultado.** Entregado en fecha. La salida a producción fue fluida, sin problemas mayores.

---

# 2. Enhanced Conversations: conversation data in reports without an extra licence

## English

**Context.** Salesforce developer at Capgemini on the ENEL Group account. Customers talk to WhatsApp and Facebook bots built on enhanced messaging.

**Problem.** Conversation data for enhanced-messaging channels now lives outside the core org (Data Cloud), in the store the Connect API reads from. Before, end users needed an additional licence to view those conversations.

**Constraints.**
- Users needed to see conversations without buying that additional licence.
- Large volume, with spikes during power outages in Chile, when customers open many emergency cases through the bots.
- Connect API retrieval and filtering have limits and quirks, so a plain one-shot copy does not work.

**My approach.** I built a Batch Apex job that reads conversation entries through the Connect API and saves one record per message (entry) in a new custom object. Because the data is then ordinary Salesforce records, users see conversations in custom reports with no extra licence.

**Technical decisions.**
- **One record per message in a custom object**, as the system of record for reporting.
- **Batch Apex** to process the high volume within platform limits.
- **Query-based duplicate detection and cleanup**, to deal with duplicates and retrieval/filter issues.
- **Error logging**, so failures are visible and can be reviewed.
- **Humans review everything.** There are no AI agents in this lifecycle.

**Result.** Users view conversations in custom reports without the additional licence, and the process keeps working through outage-driven spikes.

## Español

**Contexto.** Desarrollador Salesforce en Capgemini en la cuenta de ENEL Group. Los clientes hablan con bots de WhatsApp y Facebook construidos sobre mensajería mejorada.

**Problema.** Los datos de conversaciones de los canales de mensajería mejorada ahora viven fuera de la org principal (Data Cloud), en el almacén desde el que lee la Connect API. Antes, los usuarios finales necesitaban una licencia adicional para ver esas conversaciones.

**Restricciones.**
- Los usuarios necesitaban ver las conversaciones sin comprar esa licencia adicional.
- Volumen grande, con picos durante cortes de energía en Chile, cuando los clientes abren muchos casos de emergencia a través de los bots.
- La recuperación y el filtrado con la Connect API tienen límites y particularidades, así que no sirve una simple copia de una sola vez.

**Mi enfoque.** Construí un job de Batch Apex que lee las entradas de conversación mediante la Connect API y guarda un registro por mensaje (entrada) en un nuevo objeto personalizado. Como los datos pasan a ser registros normales de Salesforce, los usuarios ven las conversaciones en reportes personalizados sin licencia extra.

**Decisiones técnicas.**
- **Un registro por mensaje en un objeto personalizado**, como sistema de registro para reportes.
- **Batch Apex** para procesar el alto volumen dentro de los límites de la plataforma.
- **Detección de duplicados y limpieza basadas en consultas**, para resolver duplicados y problemas de recuperación/filtrado.
- **Registro de errores**, para que las fallas sean visibles y se puedan revisar.
- **Una persona revisa todo.** No hay agentes de IA en este ciclo.

**Resultado.** Los usuarios ven las conversaciones en reportes personalizados sin la licencia adicional, y el proceso sigue funcionando durante los picos por cortes de energía.

---

# 3. NeboPay: payments platform (personal project)

> **Independent project built with friends outside working hours; not affiliated with any employer or client. Pre-launch.**

## English

**Context.** I am a co-founder of NeboPay, a payments product built by a small team and currently pre-launch. I was involved from day 0. No providers or partners are named here.

**Problem.** Turn an idea for a payments product into something a bank or payment provider can work with, and into a demo MVP solid enough to raise investment.

**Constraints.**
- A small team working outside working hours, so scope has to stay tight and decisions have to be written down.
- Regulated domain: partner choices and licensing shape the architecture, so engineering and product decisions cannot be separated.
- No confidential partner details are published.

**My approach.** Before writing product code I worked on the foundations with the team: scope definition, meetings with banking and payment providers, research of provider APIs, written analysis documents on providers, infrastructure and product scope, a WooCommerce plugin approach, and research on PSP licensing. We debated options internally until we reached decisions, and wrote them down. Now the team is building a demo MVP.

**Technical decisions.**
- **Backend in Go with Clean Architecture**, so provider integrations stay behind interfaces and can be swapped.
- **PostgreSQL and Docker** for storage and reproducible environments.
- **Next.js 15 / React 19 frontends:** checkout, merchant dashboard, back-office.
- **Google OAuth** for sign-in.
- **Webhook-based payment reconciliation**, so payment state follows the provider's events.
- **GitHub CI** on every push.
- **Agent-driven delivery:** the agent picks Linear tickets through the Linear MCP, implements with Claude, pushes to GitHub and closes the tickets with closing comments (see [How I work with AI agents](ai-engineering.md)).

**Result.** Pre-launch. The team has a defined scope, written provider analyses, a chosen architecture and a working delivery pipeline, and is building a demo MVP to raise investment. No business metrics are published.

## Español

> **Proyecto independiente hecho con amigos fuera del horario laboral; sin relación con ningún empleador ni cliente. Pre-lanzamiento.**

**Contexto.** Soy cofundador de NeboPay, un producto de pagos construido por un equipo chico y hoy pre-lanzamiento. Participé desde el día 0. Acá no se nombra a ningún proveedor ni partner.

**Problema.** Convertir la idea de un producto de pagos en algo con lo que un banco o proveedor de pagos pueda trabajar, y en un MVP de demostración lo bastante sólido como para conseguir inversión.

**Restricciones.**
- Un equipo chico que trabaja fuera del horario laboral: el alcance tiene que ser acotado y las decisiones, quedar escritas.
- Dominio regulado: la elección de partners y las licencias condicionan la arquitectura, así que las decisiones de ingeniería y de producto no se pueden separar.
- No se publican detalles confidenciales de partners.

**Mi enfoque.** Antes de escribir código de producto trabajé las bases con el equipo: definición de alcance, reuniones con proveedores bancarios y de pagos, investigación de APIs de proveedores, documentos de análisis escritos sobre proveedores, infraestructura y alcance del producto, un enfoque de plugin para WooCommerce e investigación de licencias de PSP. Debatimos las opciones internamente hasta llegar a decisiones, y las dejamos por escrito. Ahora el equipo construye un MVP de demostración.

**Decisiones técnicas.**
- **Backend en Go con Clean Architecture**, para que las integraciones con proveedores queden detrás de interfaces y se puedan cambiar.
- **PostgreSQL y Docker** para almacenamiento y entornos reproducibles.
- **Frontends en Next.js 15 / React 19:** checkout, dashboard de comercios, back-office.
- **Google OAuth** para el inicio de sesión.
- **Conciliación de pagos basada en webhooks**, para que el estado del pago siga los eventos del proveedor.
- **CI en GitHub** en cada push.
- **Entrega guiada por agentes:** el agente toma tickets de Linear mediante el MCP de Linear, implementa con Claude, sube a GitHub y cierra los tickets con comentarios de cierre (ver [Cómo trabajo con agentes de IA](ai-engineering.md)).

**Resultado.** Pre-lanzamiento. El equipo tiene un alcance definido, análisis escritos de proveedores, una arquitectura elegida y un pipeline de entrega funcionando, y está construyendo un MVP de demostración para conseguir inversión. No se publican métricas de negocio.
