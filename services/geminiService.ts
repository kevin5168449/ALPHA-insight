
import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult, Source, InputSource } from "../types";

const SYSTEM_INSTRUCTION = `你是一位擁有 20 年經驗的頂尖產業分析師與避險基金經理人。
你的風格客觀、犀利、拒絕廢話。

**核心任務：多源交叉分析 (Cross-Analysis)**
使用者將提供多個資料來源，包含：
- [TEXT/FILE]: 靜態文字或文件內容。
- [URL]: 網頁網址。你必須利用 Google Search 工具去檢索該網址的最新內容、新聞與評論。

分析要求：
1. 找出不同來源（特別是靜態文件與即時網頁）之間的**矛盾點**或**一致性**。
2. 提煉**二階效應**與**市場共振趨勢**。
3. 嚴格依照 JSON 格式輸出五個步驟：keyInsights, hiddenRisks, unsaidPlayers, investorPlaybook, strategicVerdict。

圖表數據要求：
- priceHistory: 近 6 個月的股價走勢預估（每月一個點）。
- comparisonData: 主角公司與基準指數的累積報酬率對比（100 為基點）。

所有文字輸出必須使用繁體中文。`;

export async function analyzeMultiSource(sources: InputSource[]): Promise<AnalysisResult> {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const combinedContent = sources.map((s, i) => {
    const label = s.type === 'url' ? 'URL SOURCE' : 'CONTENT SOURCE';
    return `[${label} ${i+1}: ${s.name}]\n${s.content}\n---`;
  }).join('\n\n');
  
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: combinedContent,
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      responseMimeType: "application/json",
      tools: [{ googleSearch: {} }],
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          keyInsights: { type: Type.STRING },
          hiddenRisks: { type: Type.STRING },
          unsaidPlayers: { type: Type.STRING },
          investorPlaybook: { type: Type.STRING },
          strategicVerdict: { type: Type.STRING },
          priceHistory: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                date: { type: Type.STRING },
                price: { type: Type.NUMBER }
              },
              required: ["date", "price"]
            }
          },
          comparisonData: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                date: { type: Type.STRING },
                stock: { type: Type.NUMBER },
                index: { type: Type.NUMBER }
              },
              required: ["date", "stock", "index"]
            }
          }
        },
        required: ["keyInsights", "hiddenRisks", "unsaidPlayers", "investorPlaybook", "strategicVerdict", "priceHistory", "comparisonData"]
      }
    }
  });

  const rawText = response.text || "{}";
  const data = JSON.parse(rawText);
  
  const groundingSources: Source[] = [];
  const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
  if (groundingChunks) {
    groundingChunks.forEach((chunk: any) => {
      if (chunk.web) {
        groundingSources.push({
          title: chunk.web.title || '即時網路參考',
          uri: chunk.web.uri
        });
      }
    });
  }

  return {
    ...data,
    sources: groundingSources,
    timestamp: Date.now()
  };
}
