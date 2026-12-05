import { Router, type IRouter } from "express";
import {
  ListLivechatRepliesResponse,
  SynthesizeLivechatSpeechBody,
  SynthesizeLivechatSpeechResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();
const speechCache = new Map<string, string>();
const MAX_CACHED_SPEECHES = 64;
const DEEPGRAM_VOICE_MODEL = "aura-2-celeste-es";

const replies = [
  {
    id: "cotizacion-compartir",
    category: "Cotizaciones",
    question: "¿Cómo creo y comparto una cotización?",
    answer:
      "Abre Cotizaciones y selecciona Nueva cotización. Completa los datos de la operación, revisa el resumen y usa Compartir para enviar el enlace al cliente.",
  },
  {
    id: "cotizacion-operacion",
    category: "Cotizaciones",
    question: "¿Cómo convierto una cotización aprobada en operación?",
    answer:
      "En Cotizaciones, abre la propuesta aprobada y selecciona Convertir en operación. Revisa los datos antes de confirmar para conservar la información de origen.",
  },
  {
    id: "cotizacion-estado",
    category: "Cotizaciones",
    question: "¿Dónde reviso el estado de una cotización?",
    answer:
      "Ve a Cotizaciones y consulta la columna Estado. Puedes abrir una cotización para ver su actividad y los cambios registrados.",
  },
  {
    id: "aduana-documentos",
    category: "Aduana",
    question: "¿Qué documentos debo preparar para una operación?",
    answer:
      "Los documentos dependen de la ruta y del tipo de mercancía. Revisa la lista de requisitos de la operación y confirma cualquier duda con tu agente aduanal.",
  },
  {
    id: "embarque-seguimiento",
    category: "Embarques",
    question: "¿Dónde consulto el seguimiento de un embarque?",
    answer:
      "Abre Embarques, busca la referencia de la operación y entra al detalle para consultar el estado y las actualizaciones disponibles.",
  },
  {
    id: "documentos-busqueda",
    category: "Documentos",
    question: "¿Cómo encuentro un documento de mi operación?",
    answer:
      "En Documentos, busca por referencia o filtra por categoría. También puedes abrir la operación correspondiente para ver los archivos asociados.",
  },
];

router.get("/livechat/replies", (_req, res) => {
  res.json(ListLivechatRepliesResponse.parse(replies));
});

router.post("/livechat/speak", async (req, res): Promise<void> => {
  const parsed = SynthesizeLivechatSpeechBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const apiKey = process.env.DEEPGRAM_API_KEY;
  if (!apiKey) {
    res.status(503).json({ error: "La voz aún no está configurada." });
    return;
  }

  const text = parsed.data.text.trim();
  const cacheKey = `${DEEPGRAM_VOICE_MODEL}:${text}`;
  const cachedAudio = speechCache.get(cacheKey);
  if (cachedAudio) {
    res.json(
      SynthesizeLivechatSpeechResponse.parse({
        audioBase64: cachedAudio,
        contentType: "audio/mpeg",
      }),
    );
    return;
  }

  try {
    const response = await fetch(
      `https://api.deepgram.com/v1/speak?model=${DEEPGRAM_VOICE_MODEL}`,
      {
        method: "POST",
        headers: {
          Authorization: `Token ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ text }),
      },
    );

    if (!response.ok) {
      req.log.error(
        { status: response.status },
        "Deepgram speech synthesis failed",
      );
      res.status(502).json({ error: "No se pudo generar el audio." });
      return;
    }

    const audio = Buffer.from(await response.arrayBuffer());
    const audioBase64 = audio.toString("base64");
    if (speechCache.size >= MAX_CACHED_SPEECHES) {
      const oldestText = speechCache.keys().next().value;
      if (oldestText) speechCache.delete(oldestText);
    }
    speechCache.set(cacheKey, audioBase64);
    const result = SynthesizeLivechatSpeechResponse.parse({
      audioBase64,
      contentType: response.headers.get("content-type") ?? "audio/mpeg",
    });
    res.json(result);
  } catch (error) {
    req.log.error({ error }, "Deepgram request failed");
    res.status(502).json({ error: "El servicio de voz no está disponible." });
  }
});

export default router;
