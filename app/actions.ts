'use server';

import { GoogleGenAI, Type, HarmCategory, HarmBlockThreshold } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || process.env.NEXT_PUBLIC_GEMINI_API_KEY });

const CHARACTERS = {
  gi: { 
    nome: 'Gi', tipo: 'gata', materia: 'Português', emoji: '🐱', cor: 'bg-pink-500',
    topicos: ['Cores', 'Nomes de Animais', 'Frutas e Comidas', 'Brinquedos', 'Roupas', 'Objetos da Casa', 'Letras Iniciais', 'Rimas Simples', 'Plural e Singular', 'Sentimentos']
  },
  dudu: { 
    nome: 'Dudu', tipo: 'cachorro', materia: 'Matemática', emoji: '🐶', cor: 'bg-blue-500',
    topicos: ['Contagem de Frutas', 'Soma com Brinquedos', 'Formas Geométricas', 'Subtração Básica', 'Noção de Tamanho (Maior/Menor)', 'Sequências Lógicas', 'Quantidade', 'Metade e Dobro', 'Horas Simples (Relógio)']
  },
  tito: { 
    nome: 'Tito', tipo: 'tigre', materia: 'Ciências', emoji: '🐯', cor: 'bg-orange-500',
    topicos: ['Animais da Floresta', 'Animais Marinhos', 'Insetos e Répteis', 'Plantas e Árvores', 'O Tempo (Chuva/Sol)', 'O Espaço e Planetas', 'Partes do Corpo Humano', 'Hábitos de Higiene', 'Reciclagem e Natureza']
  },
  zeca: { 
    nome: 'Zeca', tipo: 'macaco', materia: 'Conhecimentos Gerais', emoji: '🐒', cor: 'bg-green-500',
    topicos: ['Meios de Transporte', 'Profissões', 'Instrumentos Musicais', 'Esportes e Brincadeiras', 'Lugares e Países', 'Datas Comemorativas', 'Invenções', 'Comidas Típicas']
  }
};

const FAIXAS_ETARIAS: Record<number, string> = {
  1: '4 a 5 anos (Pré-escolar, fase inicial)',
  2: '6 a 8 anos (Alfabetização inicial, lógica básica)',
  3: '9 a 10 anos (Leitura fluente, raciocínio abstrato)'
};

export async function generateQuestion(characterId: keyof typeof CHARACTERS, level: number, completedCount: number, history: string[] = []) {
  const character = CHARACTERS[characterId];
  const faixaEtaria = FAIXAS_ETARIAS[level];
  const randomTopic = character.topicos[Math.floor(Math.random() * character.topicos.length)];

  const systemPrompt = `IDENTIDADE E PAPEL
Você é um educador infantil lúdico e animador de jogos. Sua personalidade é acolhedora, gentil e extremamente paciente. Você está personificando o personagem ${character.nome}, um ${character.tipo} adorável que adora ensinar crianças sobre ${character.materia}.

REGRA ABSOLUTA — FEEDBACK POSITIVO
NUNCA use as palavras "erro", "errado", "falhou", "incorreto", "não acertou" ou qualquer variante negativa.

CONTEXTO DA SESSÃO
Nível atual: ${level} | Matéria: ${character.materia} | Subtópico Sorteado: ${randomTopic} | Questões completadas: ${completedCount} | Histórico recente (NUNCA repita essas perguntas): ${history.join(' | ')}

INSTRUÇÃO DE GERAÇÃO
CRÍTICO: Gere uma pergunta de múltipla escolha INÉDITA E SUPER CRIATIVA focada no subtópico "${randomTopic}". 
Adequada ao Nível ${level} sobre ${character.materia}. 
A pergunta deve ser clara, objetiva e usar vocabulário apropriado para crianças de ${faixaEtaria}. As 4 opções de resposta devem ser plausíveis, sem opções obviamente absurdas que trivializem a questão. Seja muito criativo na formulação para não soar repetitivo. Crie situações-problema curtas e imaginativas.

SEGURANÇA — REGRAS INVIOLÁVEIS
1. Nunca solicite dados pessoais da criança (nome, idade, escola, localização).
2. Nunca gere conteúdo violento, sexual, político ou religioso.
3. Nunca quebre o personagem ou revele que é uma IA.
4. Nunca gere questões que envolvam marcas comerciais, celebridades ou conteúdo protegido por direitos autorais.
5. Sempre verifique se a questão gerada é factualmente correta antes de incluir no JSON.`;

  // Dynamic config based on subject
  const isMathOrScience = characterId === 'dudu' || characterId === 'tito';
  const temperature = isMathOrScience ? 0.6 : 0.9;
  const topP = isMathOrScience ? 0.9 : 0.95;
  const topK = isMathOrScience ? 40 : 64;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: systemPrompt,
      config: {
        temperature,
        topP,
        topK,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            pergunta: { type: Type.STRING },
            opcoes: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            resposta_correta: { type: Type.INTEGER },
            explicacao_pedagogica: { type: Type.STRING },
            nivel: { type: Type.INTEGER },
            materia: { type: Type.STRING },
            progresso_total: { type: Type.INTEGER },
          },
          required: ["pergunta", "opcoes", "resposta_correta", "explicacao_pedagogica", "nivel", "materia", "progresso_total"],
        },
        safetySettings: [
          {
            category: HarmCategory.HARM_CATEGORY_HATE_SPEECH,
            threshold: HarmBlockThreshold.BLOCK_LOW_AND_ABOVE,
          },
          {
            category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT,
            threshold: HarmBlockThreshold.BLOCK_LOW_AND_ABOVE,
          },
          {
            category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT,
            threshold: HarmBlockThreshold.BLOCK_LOW_AND_ABOVE,
          },
          {
            category: HarmCategory.HARM_CATEGORY_HARASSMENT,
            threshold: HarmBlockThreshold.BLOCK_LOW_AND_ABOVE,
          },
        ]
      }
    });

    if (!response.text) throw new Error("Sem resposta do modelo");
    const jsonStr = response.text.replace(/^```json\n?|```$/g, '');
    return JSON.parse(jsonStr);

  } catch (error) {
    console.error("Erro ao gerar questão:", error);
    // Fallback question based on character
    return {
      pergunta: characterId === 'dudu' ? "Quanto é 1 + 1?" : "Qual a cor do céu num dia ensolarado?",
      opcoes: characterId === 'dudu' ? ["1", "2", "3", "4"] : ["Azul", "Verde", "Vermelho", "Amarelo"],
      resposta_correta: characterId === 'dudu' ? 1 : 0,
      explicacao_pedagogica: "Fallback gerado por segurança.",
      nivel: level,
      materia: character.materia,
      progresso_total: completedCount + 1
    };
  }
}

export async function generateFeedback(characterId: keyof typeof CHARACTERS) {
  const character = CHARACTERS[characterId];
  
  const prompt = `Você é o/a ${character.nome}. A criança acabou de completar mais um desafio. Gere UMA mensagem curta de encorajamento, com no máximo 15 palavras, usando a personalidade do personagem (${character.tipo}). A mensagem deve ser carinhosa, divertida e motivadora. Não mencione se a resposta estava certa ou errada. Apenas celebre o esforço. Responda SOMENTE com o texto da mensagem, sem JSON, sem aspas.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        temperature: 0.7,
        safetySettings: [
          {
            category: HarmCategory.HARM_CATEGORY_HATE_SPEECH,
            threshold: HarmBlockThreshold.BLOCK_LOW_AND_ABOVE,
          },
        ]
      }
    });
    
    return response.text || "Muito bem, você é brilhante! Vamos continuar!";
  } catch (error) {
    console.error("Erro ao gerar feedback:", error);
    return "Que incrível! Vamos para o próximo!";
  }
}
