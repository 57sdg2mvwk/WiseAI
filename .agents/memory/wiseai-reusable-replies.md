---
name: Respuestas reutilizables de WiseAI
description: El livechat usa respuestas preescritas y voz en caché, no IA por consulta.
---

En el asistente de operaciones WiseAI, las consultas deben resolverse con respuestas guardadas y reutilizables, no con texto nuevo generado por IA en cada mensaje ni con conversaciones de voz fluidas. Deepgram se usa solo cuando la persona reproduce una respuesta; reutiliza el audio generado para evitar síntesis repetida.

**Why:** el usuario quiere evitar llamadas repetidas a la IA y no necesita conversaciones fluidas de voz.

**How to apply:** conserva la biblioteca de respuestas y la voz bajo demanda con caché. No añadas generación de texto por consulta salvo que el usuario lo pida explícitamente.
