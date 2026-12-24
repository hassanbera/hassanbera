<picture>
  <source media="(prefers-reduced-motion: reduce) and (max-width: 600px)" srcset="assets/hero-mobile-static.svg">
  <source media="(prefers-reduced-motion: reduce)" srcset="assets/hero-static.svg">
  <source media="(max-width: 600px)" srcset="assets/hero-mobile.svg">
  <img src="assets/hero.svg" alt="Hasan Bera Kabadayı, full-stack developer. Languages: TypeScript, PHP, Java, C#, Go. Frontend: React, Next.js, Angular. Backend: Node.js, Laravel, Spring Boot, .NET. Data: PostgreSQL, Redis, Prisma." width="100%">
</picture>

I build the same product on more than one stack. The screens end up looking alike; the differences that matter show up when two requests arrive at once, so that is where most of the tests are.

## Projects

<table>
<tr>
<td width="50%" valign="top">
<a href="https://github.com/hassanbera/hookwatch"><img src="https://raw.githubusercontent.com/hassanbera/hookwatch/main/docs/desktop.png" alt="HookWatch delivery dashboard" width="100%" /></a>
<h3>HookWatch</h3>
<p>Webhook delivery with a queue that lives in PostgreSQL. Workers claim jobs with <code>SKIP LOCKED</code>, sign each request with HMAC-SHA256 and retry with backoff. Every attempt is kept.</p>
<p><a href="https://github.com/hassanbera/hookwatch">React + Express</a> · <a href="https://github.com/hassanbera/hookwatch-spring">Angular + Spring Boot</a> · <a href="https://github.com/hassanbera/hookwatch-dotnet">Angular + .NET</a></p>
</td>
<td width="50%" valign="top">
<a href="https://github.com/hassanbera/paytrack"><img src="https://raw.githubusercontent.com/hassanbera/paytrack/main/docs/desktop.png" alt="PayTrack payment plans" width="100%" /></a>
<h3>PayTrack</h3>
<p>Installment plans, partial payments and payment history. Money is integer kuruş, payments are idempotent, and ten parallel payments never collect more than the installment.</p>
<p><a href="https://github.com/hassanbera/paytrack">React + Express</a> · <a href="https://github.com/hassanbera/paytrack-spring">Angular + Spring Boot</a> · <a href="https://github.com/hassanbera/paytrack-dotnet">Angular + .NET</a></p>
</td>
</tr>
<tr>
<td width="50%" valign="top">
<a href="https://github.com/hassanbera/slotbook-spring"><img src="https://raw.githubusercontent.com/hassanbera/slotbook-spring/main/docs/desktop.png" alt="SlotBook weekly calendar" width="100%" /></a>
<h3>SlotBook</h3>
<p>Weekly appointment calendar. Double booking is ruled out by a GiST exclusion constraint rather than application code, and opposite reassignments end in a conflict, not a deadlock.</p>
<p><a href="https://github.com/hassanbera/slotbook-spring">Angular + Spring Boot</a> · <a href="https://github.com/hassanbera/slotbook-dotnet">Angular + .NET</a></p>
</td>
<td width="50%" valign="top">
<a href="https://github.com/hassanbera/taskboard"><img src="https://raw.githubusercontent.com/hassanbera/taskboard/main/docs/desktop.png" alt="TaskBoard Kanban board" width="100%" /></a>
<h3>TaskBoard</h3>
<p>Kanban boards with custom columns, filters and drag-and-drop cards.</p>
<p><a href="https://github.com/hassanbera/taskboard">React + Express</a> · <a href="https://github.com/hassanbera/taskboard-spring">Angular + Spring Boot</a> · <a href="https://github.com/hassanbera/taskboard-dotnet">Angular + .NET</a></p>
</td>
</tr>
</table>

| Frontend | Backend | Data |
| --- | --- | --- |
| React + TypeScript | Express + TypeScript | Prisma + PostgreSQL |
| Angular + TypeScript | Java + Spring Boot | JPA + Flyway + PostgreSQL |
| Angular + TypeScript | C# + ASP.NET Core | EF Core + PostgreSQL |

## Also

- [ironfront](https://github.com/hassanbera/ironfront): four-player 3D RTS prototype with a Three.js client and an authoritative Go WebSocket server.
- [relaydesk](https://github.com/hassanbera/relaydesk): IT service management with Next.js, NestJS, TypeORM and PostgreSQL.
- [kanban-lab](https://github.com/hassanbera/kanban-lab): three Kanban applications in one workspace: vanilla, Next.js and React + Vite.

## Tools

<p>
<img src="assets/icons/typescript.svg" alt="TypeScript" title="TypeScript" width="34" height="34" /> &nbsp; <img src="assets/icons/javascript.svg" alt="JavaScript" title="JavaScript" width="34" height="34" /> &nbsp; <img src="assets/icons/java.svg" alt="Java" title="Java" width="34" height="34" /> &nbsp; <img src="assets/icons/csharp.svg" alt="C#" title="C#" width="34" height="34" /> &nbsp; <img src="assets/icons/python.svg" alt="Python" title="Python" width="34" height="34" /> &nbsp; <img src="assets/icons/cplusplus.svg" alt="C++" title="C++" width="34" height="34" /> &nbsp; <img src="assets/icons/react.svg" alt="React" title="React" width="34" height="34" /> &nbsp; <img src="assets/icons/angular.svg" alt="Angular" title="Angular" width="34" height="34" /> &nbsp; <img src="assets/icons/nextjs.svg" alt="Next.js" title="Next.js" width="34" height="34" /> &nbsp; <img src="assets/icons/nodejs.svg" alt="Node.js" title="Node.js" width="34" height="34" /> &nbsp; <img src="assets/icons/express.svg" alt="Express" title="Express" width="34" height="34" /> &nbsp; <img src="assets/icons/nestjs.svg" alt="NestJS" title="NestJS" width="34" height="34" /> &nbsp; <img src="assets/icons/spring.svg" alt="Spring Boot" title="Spring Boot" width="34" height="34" /> &nbsp; <img src="assets/icons/dotnetcore.svg" alt="ASP.NET Core" title="ASP.NET Core" width="34" height="34" /> &nbsp; <img src="assets/icons/postgresql.svg" alt="PostgreSQL" title="PostgreSQL" width="34" height="34" /> &nbsp; <img src="assets/icons/prisma.svg" alt="Prisma" title="Prisma" width="34" height="34" /> &nbsp; <img src="assets/icons/docker.svg" alt="Docker" title="Docker" width="34" height="34" /> &nbsp; <img src="assets/icons/git.svg" alt="Git" title="Git" width="34" height="34" />
</p>

## Activity

<picture>
  <source media="(max-width: 600px)" srcset="assets/activity-mobile.svg">
  <img src="assets/activity.svg" alt="Contributions in the last year drawn as a city, one building per active day" width="100%">
</picture>
