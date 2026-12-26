# Addendum — reconciliación de fases y autorización del laboratorio aislado

**Proyecto:** Bakery Dulce Linaje M&R  
**Fecha:** 26 de diciembre de 2026  
**Estado:** aclaración documental; no habilita ni ejecuta el laboratorio.

## 1. Documentos reconciliados

Este addendum armoniza:
- `PROTOCOLO_PREPARACION_VALIDACION_LOCAL_AISLADA_BETA_MAX10_V0_1.md`;
- `GUIA_HABILITACION_Y_ACEPTACION_LABORATORIO_AISLADO_BETA_MAX10_V0_1.md`;
- `CHECKLIST_ACEPTACION_GO_NO_GO_BETA_TELEGRAM_MAX10_V0_1.md).

No sustituye sus criterios técnicos ni modifica las matrices P0, ADM o I.

## 2. Secuencia vinculante

1. **Preparación documental/lectura:** revisar especificaciones, identificar los artefactos candidatos y planear la obtención de sus hashes. No implica instalar software, crear una VM, copiar secretos, ejecutar scripts, migraciones o código, ni crear una base de datos.
2. **Preparación del artefacto (Fase A):** solo después de contar con una autorización específica para esa preparación, obtener desde el repositorio los artefactos exactos, revisar configuración sin revelar secretos y congelar hashes. Esta fase puede requerir conectividad para obtener el material, pero no permite ejecutar el material.
3. **Aislamiento y aceptación (Fase B):** desconectar la red y demostrar todas las condiciones L-02 a L-04 desde el propio entorno. No crear PostgreSQL hasta que el aislamiento sea verificable.
4. **Base desechable (Fase C):** crear PostgreSQL local, aplicar únicamente las migraciones del artefacto congelado y cargar fixtures sintéticos después de aceptar L-01 a L-09.
5. **Ejecución (Fase D):** cada grupo de pruebas requiere que sus dependencias estén aceptadas y una autorización específica que identifique el alcance de ejecución. La autorización para documentar, preparar o adquirir artefactos no autoriza ejecutar SQL, migraciones, scripts o pruebas.
6. **Destrucción (Fase E):** destruir el entorno y conservar únicamente evidencia redactada y hashes no sensibles aprobados.

## 3. Regla de autorización

La autorización específica debe preceder a la acción correspondiente:
- preparar/adquirir artefactos no autoriza provisionar ni ejecutar;
- provisionar el laboratorio no autoriza ejecutar pruebas;
- ejecutar P0 no autoriza automáticamente ejecutar escenarios ADM o I fuera del alcance expresamente aprobado;
- aceptar el laboratorio no autoriza configurar BotFather, dominio, URL Mini App, preview compartido ni abrir la beta familiar.

La puerta L-10 se registra por ejecución concreta. No se marca PASS por una autorización general o por una conversación previa cuyo alcance no identifique esa ejecución.

## 4. Resolución de cualquier discrepancia

Prevalece el control más restrictivo: si un documento parece permitir una acción antes de que otro la autorice, se detiene la acción hasta aclarar el alcance. Las puertas de seguridad no se compensan entre sí y una puerta BLOCKED mantiene NO-GO.

## 5. Estado verificado al redactar

La guía de laboratorio registra el entorno actual como no disponible/no aceptado: no hay runtime PostgreSQL/Docker/Podman y no se demuestra bloqueo de red externa. Por tanto, L-01 a L-09 permanecen BLOCKED y L-10 PENDIENTE. Los 32 casos P0, 25 ADM y 12 intercalados permanecen NOT RUN. No se creó VM ni base, no se ejecutaron comandos/SQL/migraciones/pruebas, no se instaló software y no se modificó código, preview, Supabase remoto, Telegram, PAN ni producción.

**Conclusión:** NO-GO / BLOCKED. Este addendum aclara el orden y la autorización; no elimina ningún bloqueo.
