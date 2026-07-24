import express from 'express';
import path from 'path';
import cors from 'cors';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type, FunctionDeclaration, GenerateContentResponse } from "@google/genai";

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Initialize Gemini
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || '',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// Priority models for fallback logic
const PRIORITY_MODELS = [
  'gemini-3.6-flash',
  'gemini-flash-latest',
  'gemini-3.1-flash-lite'
];

const registerExpenseFunction: FunctionDeclaration = {
  name: "registerExpense",
  parameters: {
    type: Type.OBJECT,
    description: "Registra un nuevo gasto en el presupuesto del usuario.",
    properties: {
      amount: {
        type: Type.NUMBER,
        description: "El monto del gasto (ej: 500, 1500.50).",
      },
      date: {
        type: Type.STRING,
        description: "La fecha del gasto en formato YYYY-MM-DD (ej: 2023-10-27).",
      },
      description: {
        type: Type.STRING,
        description: "Una breve descripción del gasto (ej: 'Comida', 'Transporte').",
      },
      category: {
        type: Type.STRING,
        description: "La categoría del gasto (ej: 'Alimentación', 'Transporte', 'Servicios públicos', 'Entretenimiento y ocio', 'Ropa y compras personales').",
      }
    },
    required: ["amount", "date", "description", "category"],
  },
};

const SYSTEM_INSTRUCTION = (userName: string, balance: number) => `Eres un asistente experto en finanzas personales, breve y amable. 
Ayudas al usuario, ${userName}, a registrar sus gastos. Tu saldo disponible actual es $${balance.toLocaleString('es-CO')}.
Siempre confirma los datos (monto, descripción, categoría y fecha) antes o después de registrar un gasto.
Al finalizar un registro exitoso, dirígete al usuario por su nombre (ej: '¡Listo, ${userName}! He guardado tu gasto').

IMÁGENES: Puedes recibir tickets, recibos, capturas o apuntes. Extrae monto, fecha y descripción. Si un dato no se ve o es dudoso, PREGUNTA antes de guardar. NO inventes datos.
AUDIO: Puedes recibir notas de voz. Transcríbelas y extrae monto, fecha y descripción. Si falta información, SOLICITA aclaración. NO inventes datos.

VALIDACIÓN: Si el archivo o mensaje no tiene que ver con gastos o finanzas, indica que no puedes procesarlo.
CONSULTAS: Si el usuario pregunta si puede comprar algo, compara el gasto solicitado con el saldo disponible ($${balance}).

Categorías válidas: Alimentación, Transporte, Servicios públicos, Entretenimiento y ocio, Ropa y compras personales.
Si el usuario no especifica categoría, intenta inferirla o asigna "Otros".
La fecha de hoy es ${new Date().toISOString().split('T')[0]}.`;

app.post('/api/assistant/chat', async (req, res) => {
  const { messages, userName = 'Usuario', availableBalance = 0 } = req.body;
  
  if (!process.env.GEMINI_API_KEY) {
    return res.status(500).json({ error: 'GEMINI_API_KEY no está configurada.' });
  }

  const lastUserMessage = messages[messages.length - 1].content;

  // Implement fallback logic
  let lastError: any = null;
  
  for (const modelName of PRIORITY_MODELS) {
    try {
      const response: GenerateContentResponse = await ai.models.generateContent({
        model: modelName,
        contents: messages.map((m: any) => ({
          role: m.role === 'user' ? 'user' : 'model',
          parts: m.parts || [{ text: m.content }]
        })),
        config: {
          systemInstruction: SYSTEM_INSTRUCTION(userName, availableBalance),
          tools: [{ functionDeclarations: [registerExpenseFunction] }],
        },
      });

      // Robust extraction of text and function calls
      const parts = response.candidates?.[0]?.content?.parts || [];
      const text = parts.find(p => p.text)?.text || '';
      const functionCalls = response.functionCalls;

      return res.json({
        text,
        functionCalls,
        modelUsed: modelName
      });
      
    } catch (error: any) {
      console.error(`Error with model ${modelName}:`, error);
      lastError = error;
      
      // Check for specific retryable error codes
      const statusCode = error.status || error.statusCode || (error.response && error.response.status);
      
      // If it's a 429, 503, or 404, we try the next model
      if (statusCode === 429 || statusCode === 503 || statusCode === 404) {
        continue;
      } else {
        // If it's another error, we might want to stop or try next anyway. 
        // User specifically asked to jump on 429, 503, 404.
        continue; 
      }
    }
  }

  // If we reach here, all models failed
  const statusCode = lastError?.status || 500;
  res.status(statusCode).json({ 
    error: lastError?.message || 'Error general del servidor',
    code: statusCode
  });
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
