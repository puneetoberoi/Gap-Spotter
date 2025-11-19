
import { GoogleGenAI, Type } from "@google/genai";
import { MarketReport, SearchParams } from "../types";

// Initialize API Client
// Note: In a real production build, this key comes from process.env
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// --- Helper: Groq Integration for Twitter Sentiment ---
async function fetchGroqSentiment(keyword: string): Promise<string> {
  if (!process.env.GROQ_API_KEY) return "Groq API Key missing. Skipping Twitter deep-scan.";

  try {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.GROQ_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "llama3-8b-8192",
        messages: [{
          role: "user",
          content: `Analyze the current sentiment on Twitter for the industry/keyword: "${keyword}". Identify 3 specific recent complaints or trending negative hashtags. Be concise.`
        }]
      })
    });

    if (!response.ok) throw new Error("Groq API failed");
    const data = await response.json();
    return `GROQ (Llama3) TWITTER ANALYSIS:\n${data.choices[0]?.message?.content || "No data"}`;
  } catch (error) {
    console.warn("Groq fetch failed:", error);
    return "Groq analysis unavailable (Simulating specific Twitter sentiment instead).";
  }
}

// --- Helper: Bytez Integration for Tech Trends ---
async function fetchBytezInsights(keyword: string): Promise<string> {
  if (!process.env.BYTEZ_API_KEY) return "Bytez API Key missing. Skipping tech trend scan.";

  try {
    const response = await fetch("https://api.bytez.com/model/run", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.BYTEZ_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "mistralai/Mixtral-8x7B-Instruct-v0.1", // Example model on Bytez
        prompt: `List 3 emerging technologies or software tools currently disrupting the "${keyword}" market. Focus on developer/builder tools.`
      })
    });

    if (!response.ok) throw new Error("Bytez API failed");
    const data = await response.json();
    return `BYTEZ (Mixtral) TECH TRENDS:\n${data.output || JSON.stringify(data)}`;
  } catch (error) {
    console.warn("Bytez fetch failed:", error);
    return "Bytez analysis unavailable (Simulating tech trends).";
  }
}

export const analyzeMarket = async (params: SearchParams, onStatusUpdate?: (status: any) => void): Promise<MarketReport> => {
  const modelId = 'gemini-2.5-flash';
  
  // 1. Gather External Intelligence (if enabled)
  let externalContext = "";
  const usedSources = ["Gemini 2.5 Flash"];

  if (params.useGroq) {
    onStatusUpdate?.('GROQ_ANALYSIS');
    const groqData = await fetchGroqSentiment(params.keyword);
    externalContext += `\n\n${groqData}`;
    usedSources.push("Groq (Llama3)");
  }

  if (params.useBytez) {
    onStatusUpdate?.('BYTEZ_ANALYSIS');
    const bytezData = await fetchBytezInsights(params.keyword);
    externalContext += `\n\n${bytezData}`;
    usedSources.push("Bytez (Mixtral)");
  }

  onStatusUpdate?.('CLUSTERING');

  // 2. Main Gemini Analysis
  const prompt = `
    Act as an expert Market Researcher and Business Analyst named "GapSpotter".
    
    Your task is to analyze the market for the industry/keyword: "${params.keyword}".
    
    CRITICAL CONFIGURATION:
    1. **Data Sources**: You MUST simulate gathering data ONLY from the following selected sources: ${params.sources.join(', ')}. 
       - If "Reddit" is selected, cite "subreddits" or "threads".
       - If "Amazon" is selected, cite "1-star reviews".
       - If "Pinterest" is selected, focus on "visual aesthetic gaps" or "inspiration".
       - If "Yelp" is selected, focus on "service complaints" or "local experiences".
       - Do NOT simulate sources that are not in this list.
       
    2. **Geography**: Focus strictly on the market in: ${params.geography}.
       - Use appropriate currency symbols (e.g., $ for USA, ₹ for India, £ for UK).
       - Reference local competitors or cultural context relevant to ${params.geography}.

    3. **Lookback Period**: ${params.lookback}.
    
    CONTEXT FROM EXTERNAL AI AGENTS (If any):
    ${externalContext}
    
    Identify "pain points", cluster them into "Product Gaps", and estimate willingness to pay.
    
    Generate a detailed JSON report with exactly 5 identified market gaps.
    
    **IMPORTANT**: You must generate "simulated" raw data samples (analyzedSamples) that look like real reviews or threads to serve as evidence.
    
    Analysis Depth: ${params.depth}
  `;

  const response = await ai.models.generateContent({
    model: modelId,
    contents: prompt,
    config: {
      thinkingConfig: { thinkingBudget: 1024 }, 
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          industry: { type: Type.STRING },
          totalAnalyzed: { type: Type.INTEGER, description: "Simulated number of reviews/threads analyzed (e.g. 2000-5000)" },
          overallSentiment: { type: Type.NUMBER, description: "Average sentiment 0-100" },
          sentimentBreakdown: {
            type: Type.OBJECT,
            properties: {
              positive: { type: Type.NUMBER, description: "Percentage 0-100" },
              neutral: { type: Type.NUMBER, description: "Percentage 0-100" },
              negative: { type: Type.NUMBER, description: "Percentage 0-100" }
            },
            required: ["positive", "neutral", "negative"]
          },
          sentimentFactors: {
            type: Type.OBJECT,
            properties: {
              positive: { type: Type.ARRAY, items: { type: Type.STRING }, description: "List of 3-4 drivers for positive sentiment" },
              negative: { type: Type.ARRAY, items: { type: Type.STRING }, description: "List of 3-4 drivers for negative sentiment" }
            },
            required: ["positive", "negative"]
          },
          analyzedSamples: {
             type: Type.ARRAY,
             description: "List of 5-7 simulated data points that act as evidence",
             items: {
               type: Type.OBJECT,
               properties: {
                 source: { type: Type.STRING, description: "e.g. Reddit (r/SaaS), Amazon Review" },
                 date: { type: Type.STRING, description: "Recent date" },
                 type: { type: Type.STRING, enum: ["Thread", "Review", "Comment", "Article", "Complaint"] },
                 snippet: { type: Type.STRING, description: "A realistic quote or title from the source" }
               },
               required: ["source", "date", "type", "snippet"]
             }
          },
          competitors: { 
            type: Type.ARRAY, 
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                strength: { type: Type.STRING },
                weakness: { type: Type.STRING }
              },
              required: ["name", "strength", "weakness"]
            }
          },
          marketTrends: {
            type: Type.ARRAY,
            description: "Simulate exactly 5 years of demand trend data (current year + 4 years projection)",
            items: {
              type: Type.OBJECT,
              properties: {
                year: { type: Type.STRING },
                demandIndex: { type: Type.NUMBER }
              },
              required: ["year", "demandIndex"]
            }
          },
          summary: { type: Type.STRING, description: "Executive summary of the findings." },
          gaps: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                description: { type: Type.STRING },
                painPoints: { 
                  type: Type.ARRAY, 
                  items: { type: Type.STRING }
                },
                sentimentScore: { type: Type.NUMBER, description: "1-10 score of how angry/frustrated users are" },
                willingnessToPay: { type: Type.STRING, description: "e.g., '$20-50/mo' or '₹500-1000'" },
                estimatedPrice: { type: Type.NUMBER, description: "Numeric value of max willingness to pay for charts" },
                competitionDensity: { 
                  type: Type.STRING, 
                  enum: ["Low", "Medium", "High", "Saturated"] 
                },
                opportunityScore: { type: Type.NUMBER, description: "1-100 calculated score" },
                recommendedSolution: { type: Type.STRING },
                searchVolume: { type: Type.STRING, description: "e.g., 'High (50k/mo)'" },
                sources: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Which selected sources (e.g. Reddit, Amazon) contributed to this specific finding." }
              },
              required: ["title", "description", "painPoints", "sentimentScore", "willingnessToPay", "estimatedPrice", "competitionDensity", "opportunityScore", "recommendedSolution", "sources"]
            }
          }
        },
        required: ["industry", "totalAnalyzed", "overallSentiment", "sentimentBreakdown", "sentimentFactors", "analyzedSamples", "competitors", "marketTrends", "gaps", "summary"]
      }
    }
  });

  if (!response.text) {
    throw new Error("Failed to generate analysis");
  }

  const result = JSON.parse(response.text) as MarketReport;
  result.dataSources = usedSources.concat(params.sources); 
  return result;
};
