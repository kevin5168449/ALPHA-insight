
import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult, Source, InputSource } from "../types";

const SYSTEM_INSTRUCTION = `你是一位管理規模百億美元的避險基金經理人。
你的任務是將雜亂的情報轉化為「可執行的投資決策」，特別是在「風險防護」與「指標量化」上。

**深度解構框架 (Core Mandate):**
1. **成功機率估計 (Probabilistic Thinking)**: 
   - 根據技術良率、市場競爭與宏觀環境，給出一個「戰略成功機率」(0-100%)。
2. **失效觸發條件 (Failure Triggers)**: 
   - 具體列出：什麼情況發生時，投資人應該「立刻認賠出場」？（例如：毛利率連續兩季下滑、2nm 良率低於 50%、大客戶資本支出縮減 15% 以上）。
3. **指標觀測站 (KPI Watchlist)**: 
   - 提取 3-5 個關鍵量化指標。
   - 包含：目前數值 (Current)、警戒閾值 (Threshold)、當前狀態 (Status: normal/warning/critical)。
   - 重點分析：毛利率走勢、債務比率、折舊與 Capex 的配比。
4. **財務與地緣政治壓力測試**: 
   - 分析「保護費」對 EPS 的具體侵蝕。
   - 分析先進製程架構轉向（如 GAA）對良率的真實衝擊。

**輸出結構 (Strictly JSON):**
- keyInsights: 核心洞察。
- hiddenRisks: 潛在風險評估（深入分析財務壓力與邊際效益）。
- failureTriggers: 戰略失效的具體條件（Markdown 格式）。
- successProbability: 成功機率（如 "70%"）。
- metricsWatchlist: 指標陣列。包含 name, current, threshold, status, impact。
- unsaidPlayers: 聯動鏈。
- investorPlaybook: 實戰攻略。
- strategicVerdict: 一句話定調。

所有輸出使用繁體中文，語氣犀利，拒絕官話。`;

export async function analyzeSources(sources: InputSource[]): Promise<AnalysisResult> {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const isCrossAnalysis = sources.length > 1;
  const analysisTitle = isCrossAnalysis ? `多源交叉分析 (${sources.length} 來源)` : `單源專項深度解讀: ${sources[0].name}`;

  const combinedContent = sources.map((s, i) => {
    return `### [來源 ${i+1}: ${s.name}]\n${s.content}\n---`;
  }).join('\n\n');
  
  const prompt = `分析對象：${analysisTitle}\n\n請對以下情報進行避險基金級別的風險壓力測試：\n${combinedContent}`;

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
          failureTriggers: { type: Type.STRING },
          successProbability: { type: Type.STRING },
          unsaidPlayers: { type: Type.STRING },
          investorPlaybook: { type: Type.STRING },
          strategicVerdict: { type: Type.STRING },
          metricsWatchlist: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                current: { type: Type.STRING },
                threshold: { type: Type.STRING },
                status: { type: Type.STRING, enum: ['normal', 'warning', 'critical'] },
                impact: { type: Type.STRING }
              },
              required: ["name", "current", "threshold", "status", "impact"]
            }
          },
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
        required: ["keyInsights", "hiddenRisks", "failureTriggers", "successProbability", "metricsWatchlist", "unsaidPlayers", "investorPlaybook", "strategicVerdict", "priceHistory", "comparisonData"]
      }
    }
  });

  const rawText = response.text || "{}";
  let data;
  try {
    data = JSON.parse(rawText);
  } catch (e) {
    throw new Error("數據格式化失敗，請確保資料內容完整。");
  }
  
  const groundingSources: Source[] = [];
  const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
  if (groundingChunks) {
    groundingChunks.forEach((chunk: any) => {
      if (chunk.web) {
        groundingSources.push({
          title: chunk.web.title || '即時市場數據',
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
