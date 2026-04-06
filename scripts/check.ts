import { GoogleGenAI } from "@google/genai";

const genAI = new GoogleGenAI({
  apiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY || "",
});

const symbol = "IGLB";
const prompt = `Research the current analyst ratings and financial details for ticker ${symbol} from these specific sources:
1. Zacks Rank or Zacks ETF Rank (from zacks.com): Return a number 1 to 5. You must specifically check for the "Zacks ETF Rank" if it is an Exchange Traded Fund.
2. Morningstar Rating (from morningstar.com): Return a star rating 1 to 5.
3. Trade Action / Consensus (from finance.yahoo.com): Return a short recommendation like 'Buy', 'Strong Buy', 'Hold', or 'Sell'.
4. Full Company Name: Return the official full name.
5. P/E Ratio (Trailing or Forward).
6. Beta (5Y Monthly).

Format your response EXACTLY like this:
{ "zacks": number, "morningstar": number, "recommendation": "string", "companyName": "string", "peRatio": number, "beta": number }`;

async function test() {
  const result = await genAI.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
    config: {
      tools: [
        {
          googleSearch: {
            searchTypes: {
              webSearch: {},
            },
          },
        },
      ],
    },
  });
  console.log("Response text:", result.text);
}

test();
