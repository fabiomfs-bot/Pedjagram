
import { GoogleGenAI, Modality } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

const retry = async <T,>(fn: () => Promise<T>, retries = 3, delay = 2000): Promise<T> => {
    let lastError: Error | undefined;
    for (let i = 0; i < retries; i++) {
        try {
            return await fn();
        } catch (error) {
            lastError = error as Error;
            console.error(`Attempt ${i + 1} failed:`, error);
            if (i < retries - 1) {
                const backoff = delay * Math.pow(2, i);
                console.log(`Retrying in ${backoff / 1000}s...`);
                await new Promise(res => setTimeout(res, backoff));
            }
        }
    }
    throw new Error(`Operation failed after ${retries} attempts. Last error: ${lastError?.message}`);
};

export const generateStyledImage = async (modelInstruction: string, base64Image: string, mimeType: string): Promise<string> => {
    return retry(async () => {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image-preview',
            contents: {
                parts: [
                    { text: modelInstruction },
                    { inlineData: { data: base64Image, mimeType } },
                ],
            },
            config: {
                responseModalities: [Modality.IMAGE, Modality.TEXT],
            },
        });

        const imagePart = response.candidates?.[0]?.content?.parts?.find(p => p.inlineData);
        if (imagePart?.inlineData) {
            return `data:${imagePart.inlineData.mimeType};base64,${imagePart.inlineData.data}`;
        }

        throw new Error("A API não retornou dados de imagem.");
    });
};

export const generateDynamicPrompt = async (themeDescription: string): Promise<string> => {
     return retry(async () => {
        const result = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            // FIX: Simplified prompt to be more direct.
            contents: `Gere um prompt de estilo específico, criativo e detalhado para uma sessão de fotos de estúdio em um shopping dos anos 80. O prompt deve ser uma única frase concisa descrevendo um fundo e atmosfera únicos. Exemplo: "Um fundo de estúdio retrô dos anos 80 com raios laser, formas geométricas de neon, névoa e uma dramática luz de fundo." A descrição do tema é: "${themeDescription}"`
        });
        // FIX: Access the 'text' property directly from the response object.
        return result.text;
     });
};
