# Addendum de preparación del PC y mapa P0 — corte 27-12-2026

**Proyecto:** Bakery Dulce Linaje M&R  
**Rama documental:** `docs/catalogo-recetas-ficticias-v0-1`  
**Estado:** actualización documental; no implementación.

## 1. Documentos nuevos verificados

1. `PLAN_EJECUCION_TECNICA_P0_BETA_MAX10_V0_1.md` — orden de fases y límites.
2. `MAPA_ARCHIVOS_Y_DEPENDENCIAS_IMPLEMENTACION_P0_BETA_MAX10_V0_1.md` — mapa de cliente, Edge Functions, migraciones y pruebas.
3. `LISTA_VERIFICACION_PRIMER_DIA_PC_LABORATORIO_BETA_MAX10_V0_1.md` — inspección inicial del equipo sin instalaciones ni ejecución.

Los tres documentos se volvieron a leer mediante GitHub después de crearlos. Los archivos existen en la rama documental.

## 2. Base de código fijada para el mapa

- Rama: `fix/telegram-resource-feedback-visual-v2`.
- SHA: `42a03ef8e2af8bf67fdafe22ec04995008ff2abc`.
- Árbol Git recursivo: 164 archivos, `truncated=false`.
- Se identificaron rutas de cliente, ocho Edge Functions, módulos compartidos, migraciones SQL y pruebas de base de datos relevantes.

Este SHA es la base de auditoría documentada; mañana debe verificarse que el computador y el repositorio local correspondan exactamente a esa versión antes de aplicar cualquier instrucción.

## 3. Hallazgos de preparación confirmados

- `player-session` hace upsert de jugador y luego llama inicializadores y creación de sesión mediante varias operaciones separadas.
- `resolvePlayerSession` comprueba hash/estado/expiración de sesión y estado del jugador, pero no allowlist.
- `get-bakery-state` llama refresh de producción y pedidos, por lo que un GET produce efectos laterales.
- `update-player-profile` usa UPDATE REST directo en lugar de RPC transaccional.
- Logout revoca el token presentado, no todas las sesiones de un jugador.
- Los inicializadores de wallet e inventario necesitan quedar subordinados al bootstrap atómico.
- La suite existente cubre parte de economía, producción, pedidos y sesiones; no cubre las brechas de cupo global 10, invitaciones, bootstrap allowlist, revocación total y concurrencia P0.
- `package.json` declara scripts `dev`, `build` y `preview`; no declara script `test`. Las pruebas unitarias usan `node:test`; las SQL usan pgTAP. La ausencia de script no significa que no existan pruebas.

## 4. Estado del laboratorio y permisos

- Equipo: pendiente de inspección.
- PostgreSQL desechable: no creado.
- Aislamiento de red: no demostrado.
- Instalaciones/configuración: no realizadas.
- Migraciones y pruebas: no ejecutadas.
- Supabase remoto/Telegram/BotFather/Vercel: no tocados.
- Beta familiar: CERRADA / NO-GO.

La primera sesión con el PC será solo inventario y evaluación de aislamiento. Si el equipo es personal/de uso diario, no se presume apto como laboratorio dedicado. Si no podemos demostrar bloqueo de salida para IPv4/IPv6 y rutas alternativas, se detiene la preparación técnica y se reevalúa la opción VPS.

## 5. Siguiente paso

Realizar la inspección no invasiva del computador siguiendo `LISTA_VERIFICACION_PRIMER_DIA_PC_LABORATORIO_BETA_MAX10_V0_1.md`. No instalar, provisionar, descargar ejecutables, crear bases de datos ni ejecutar pruebas hasta que las puertas del laboratorio estén satisfechas y la fase concreta tenga autorización.

**Este addendum no modifica código, SQL, migraciones, UI, Edge Functions, servicios remotos ni configuración del equipo.**
