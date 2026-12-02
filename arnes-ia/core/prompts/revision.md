---
description: Revisa los cambios pendientes contra la checklist de revisión del arnés
argument-hint: [rama o archivos]
---

Tarea: revisar **$ARGUMENTS** (si no se indica, los cambios sin commit: `git diff` y `git diff --staged`).

1. Lee `docs/checklists/revision-de-codigo.md` y `docs/checklists/definicion-de-terminado.md`.
2. Revisa cada archivo cambiado contra la checklist. **No modifiques nada**: solo reporta.
3. Ejecuta `npm run verificar` y anota el resultado de cada verificación.
4. Entrega una tabla de hallazgos con: archivo y línea, regla de la checklist que incumple, severidad (bloquea / mejora) y corrección sugerida.
5. Indica si el cambio cumple la definición de terminado y qué falta.
6. Si un hallazgo se repite de tareas anteriores, propón la regla del arnés que lo evitaría (para el `CHANGELOG.md`).
