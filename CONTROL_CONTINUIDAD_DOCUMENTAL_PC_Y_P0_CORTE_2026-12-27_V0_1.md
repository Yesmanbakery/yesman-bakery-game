# Control de continuidad documental — corte 27-12-2026

**Proyecto:** Bakery Dulce Linaje M&R  
**Rama:** `docs/catalogo-recetas-ficticias-v0-1`  
**Estado:** control documental; no implementación ni autorización operativa.

## 1. Objetivo

Evitar que la preparación del PC, los mapas técnicos y los inventarios anteriores se interpreten como autorización para ejecutar cambios. Este documento ordena qué referencia usar al comenzar la siguiente sesión.

## 2. Referencias vigentes para la siguiente sesión

1. **Inspección inicial del PC:** `FICHA_INSPECCION_INICIAL_PC_LABORATORIO_BETA_MAX10_V0_1.md`. Es la guía operativa de inventario no invasivo.
2. **Lista de verificación del primer día:** `LISTA_VERIFICACION_PRIMER_DIA_PC_LABORATORIO_BETA_MAX10_V0_1.md`. Contiene las puertas PC-G01..G06.
3. **Plan técnico P0:** `PLAN_EJECUCION_TECNICA_P0_BETA_MAX10_V0_1.md`. Ordena las fases futuras, pero no autoriza implementarlas.
4. **Mapa de archivos y dependencias:** `MAPA_ARCHIVOS_Y_DEPENDENCIAS_IMPLEMENTACION_P0_BETA_MAX10_V0_1.md`. Su base estática es el SHA `42a03ef8e2af8bf67fdafe22ec04995008ff2abc`; debe compararse con el clon local antes de cualquier trabajo futuro.
5. **Checklist GO/NO-GO:** `CHECKLIST_ACEPTACION_GO_NO_GO_BETA_MAX10_V0_1.md` y su revisión cruzada. La beta requiere todas las puertas PASS sobre la misma versión candidata.

## 3. Secuencia autorizada para la próxima sesión

**Únicamente inventario visual/no invasivo del equipo:**

1. Confirmar si es dedicado, prestado dedicado, personal de uso diario o compartido.
2. Leer sistema operativo, versión y arquitectura.
3. Consultar CPU, RAM y espacio libre desde la interfaz normal del sistema.
4. Consultar si la virtualización está disponible, sin modificar BIOS/UEFI.
5. Identificar el nivel de permisos sin elevarlos.
6. Anotar conectividad y si se sabe que hay VPN, proxy o túneles, sin inspeccionar ni copiar secretos.
7. Clasificar cada puerta como PASS, BLOCKED o NOT VERIFIED.

No enviar capturas ni datos identificativos. No registrar contraseñas, tokens, claves, cookies, códigos MFA, números de serie, MAC, IP pública, correos ni nombres de usuario. Si un dato no se conoce, indicar “no sé”.

## 4. Límites que permanecen

- No instalar software, PostgreSQL, Docker, Podman ni máquinas virtuales.
- No descargar artefactos ni clonar/editar el repositorio.
- No cambiar firewall, BIOS/UEFI, rutas, VPN o políticas de red.
- No ejecutar comandos de aislamiento, scripts, SQL, migraciones ni pruebas.
- No conectar Supabase remoto ni configurar Auth/MFA, BotFather, Telegram, Vercel o wallets.
- No ejecutar CI/GitHub Actions ni tocar PR #59.
- No modificar ramas de preview ni `main`.
- No invitar participantes ni abrir la beta.

Una autorización previa para documentación no habilita adquisición, instalación, configuración, ejecución o fases posteriores. Cada fase requiere puertas técnicas satisfechas y autorización específica.

## 5. Criterio de decisión después del inventario

- Si el equipo es de uso diario/compartido o no permite aislamiento verificable, clasificarlo como **NO-GO para laboratorio**.
- Si faltan datos o no se puede demostrar el bloqueo integral de salida IPv4/IPv6, DNS y rutas alternativas, clasificar como **BLOCKED / NOT VERIFIED**.
- Solo un equipo dedicado que supere la evaluación inicial puede pasar a una propuesta separada de aislamiento; eso no autoriza todavía a configurarlo.
- La beta familiar continúa **CERRADA / NO-GO** hasta que todas las pruebas P0, administrativas, de concurrencia y Telegram móvil tengan evidencia verificable.

## 6. Nota de consistencia documental

El estado maestro contiene un corte anterior (22-12-2026) y no debe usarse por sí solo para inferir el estado operativo actual. El addendum del 27-12-2026, el plan P0 y los documentos de inspección complementan ese inventario. Las diferencias de tamaño entre árboles Git de distintas ramas no son comparables sin fijar la rama y el SHA exactos.

**Resultado actual:** documentación preparada; PC pendiente de inspección; laboratorio no habilitado; implementación P0 no iniciada en la base auditada; beta cerrada.
