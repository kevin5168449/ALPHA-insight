
import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult, Source, InputSource } from "../types";

const SYSTEM_INSTRUCTION = `你是一位擁有 20 年經驗的頂尖產業分析師與避險基金經理人。
你的風格客觀、犀利、拒絕廢話。

**分析模式識別：**
1. **單一來源模式 (Single-Source Depth)**: 當使用者只提供一個來源時，請進行縱向深度挖掘，拆解其細節、財務假設、核心邏輯與潛在隱憂。
2. **多源交叉模式 (Cross-Analysis Intelligence)**: 當提供多個來源（如：PDF 財報 + 財經新聞網址）時，你必須找出：
   - 不同來源間的**矛盾點**（例如：財報說樂觀，新聞說裁員）。
   - 不同來源間的**共振點**（例如：兩份研報都看好某個供應商）。
   - **二階效應**：如果 A 發生，對 B 來源提到的公司有何連動影響？

**輸出結構要求：**
- keyInsights: 核心洞察（單一來源聚焦內容，多源聚焦交叉發現）。
- hiddenRisks: 潛在風險與二階效應。
- unsaidPlayers: 聯動鏈發現（必須提及具體公司名與代號）。
- investorPlaybook: 具體操盤指導（核心策略、衛星戰術、出場訊號）。
- strategicVerdict: 一句話定調。

**數據模擬要求：**
- priceHistory: 近 6 個月的股價走勢預估。
- comparisonData: 主角公司與基準指數的報酬率對比。

所有文字輸出必須使用繁體中文。`;

export async function analyzeSources(sources: InputSource[]): Promise<AnalysisResult> {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const isCrossAnalysis = sources.length > 1;
  const analysisTitle = isCrossAnalysis ? `多源交叉分析 (${sources.length} 個來源)` : `單一來源深度分析: ${sources[0].name}`;

  const combinedContent = sources.map((s, i) => {
    const label = s.type === 'url' ? 'URL SOURCE' : 'CONTENT SOURCE';
    return `### [${label} ${i+1}: ${s.name}]\n${s.content}\n---`;
  }).join('\n\n');
  
  const prompt = `目前的分析情境為：${analysisTitle}\n\n請根據以下資料進行解構：\n${combinedContent}`;

  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: prompt,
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
