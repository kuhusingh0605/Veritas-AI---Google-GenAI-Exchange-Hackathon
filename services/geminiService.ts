
import { GoogleGenAI } from "@google/genai";
import { AnalysisResult, Source, KeyClaim, TranslationComparisonResult } from '../types';

// Ensure the API key is available from environment variables
if (!process.env.API_KEY) {
    // In a real app, you'd want to handle this more gracefully.
    // For this project, we assume it's set.
    console.warn("API_KEY environment variable not set. Using a mock service.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

const parseJsonResponse = (text: string): Omit<AnalysisResult, 'sources'> | null => {
    try {
        const jsonMatch = text.match(/```json\s*([\s\S]*?)\s*```/);
        const jsonString = jsonMatch ? jsonMatch[1] : text;
        
        const firstBrace = jsonString.indexOf('{');
        const lastBrace = jsonString.lastIndexOf('}');
        if (firstBrace === -1 || lastBrace === -1) {
            console.error("No valid JSON object found in response string.");
            return null;
        }
        const correctedJsonString = jsonString.substring(firstBrace, lastBrace + 1);
        
        return JSON.parse(correctedJsonString);
    } catch (error) {
        console.error("Failed to parse JSON from model response:", error);
        console.error("Original response text:", text);
        return null;
    }
}


export const analyzeContent = async (content1: string, content2?: string, language: string = 'auto'): Promise<AnalysisResult> => {
    if (!process.env.API_KEY) {
        // MOCK IMPLEMENTATION FOR UI DEVELOPMENT
        console.log("Using mock Gemini service...");
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        if (content1.toLowerCase().includes("error")) {
             throw new Error("This is a mock error for testing purposes.");
        }

        if (content2) {
            // Mock for comparison analysis
            return {
                credibilityScore: 68,
                summary: "This is a mock comparison. While both articles cover the same event, the translated version uses more sensationalist language and omits key context provided in the original, potentially misleading readers.",
                eli5Summary: {
                    claim: "One article says a protest was small, the other says it was huge.",
                    evidence: "The original article quotes official numbers, but the translated one uses an unverified estimate from a biased source.",
                    verdict: "The translated article might be exaggerating to make the story more dramatic."
                },
                keyClaims: [],
                sources: [],
                aiGeneratedContentProbability: 10,
                aiGeneratedContentRationale: "Both texts seem to be human-written.",
                detectedLanguage: "English",
                translationComparison: {
                    hasSignificantDifferences: true,
                    summaryOfDifferences: "The translated version amplifies emotional language and presents opinions as facts, while the original maintains a more neutral tone.",
                    specificDifferences: [
                        {
                            originalExcerpt: "The crowd was estimated to be around 5,000 people, according to police.",
                            translatedExcerpt: "A colossal wave of tens of thousands of citizens flooded the streets.",
                            differenceAnalysis: "The translation heavily exaggerates the crowd size, changing the scale of the event from a significant gathering to a massive uprising."
                        },
                        {
                            originalExcerpt: "The new policy has been met with criticism from opposition parties.",
                            translatedExcerpt: "The disastrous new policy has been universally condemned by all who value freedom.",
                            differenceAnalysis: "The translation introduces loaded words ('disastrous', 'universally condemned') and appeals to emotion ('value freedom') not present in the original, creating a strong negative bias."
                        }
                    ]
                }
            };
        }

        // Mock for single analysis
        const mockScore = Math.floor(Math.random() * 50) + 40;
        return {
            credibilityScore: mockScore,
            summary: "This is a mock analysis. The content appears to use emotionally charged language and makes several claims without citing credible sources. The primary narrative seems designed to provoke a strong reaction rather than inform.",
            eli5Summary: {
                claim: "The article suggests chocolate might be unhealthy based on a new study.",
                evidence: "However, the study was small, not yet reviewed by other experts, and funded by a group that sells vegetables.",
                verdict: "So, you should be careful about believing this claim until more research is done."
            },
            keyClaims: [
                { claim: "Claim A is presented as fact.", assessment: "This is an opinion piece presented as news. There is no verifiable evidence for this claim.", isMisleading: true, communityFeedback: { agree: 128, disagree: 12 } },
                { claim: "Source B is quoted.", assessment: "Source B is a known biased source with a history of promoting conspiracy theories.", isMisleading: true, communityFeedback: { agree: 250, disagree: 5 } },
                { claim: "Statistic C is used.", assessment: "This statistic is accurate but presented out of context to support a misleading conclusion.", isMisleading: false, communityFeedback: { agree: 45, disagree: 98 } },
            ],
            sources: [
                { uri: "https://www.example-fact-check.com/article1", title: "Fact Check on Claim A - Example News" },
                { uri: "https://www.credible-source.org/research-paper", title: "Original Research Paper on Related Topic - Credible Source" },
            ],
            aiGeneratedContentProbability: Math.floor(Math.random() * 90) + 5,
            aiGeneratedContentRationale: "The text uses a highly structured format and a formal, objective tone, which are common characteristics of AI-generated content. There is a lack of personal anecdotes or idiomatic expressions.",
            detectedLanguage: language === 'auto' ? 'English (auto-detected)' : language,
        };
    }

    const model = 'gemini-2.5-flash';
    let prompt = '';

    if (content2) {
        // PROMPT FOR TRANSLATION COMPARISON
        prompt = `
            Act as an expert multilingual analyst specializing in detecting subtle misinformation and bias in translations.
            You will be given two versions of an article: an original and a translation.
            Your task is to compare them and identify any significant differences in tone, framing, factual claims, or omissions that could alter the reader's perception.
            First, determine the overall credibility of the topic. Then, focus on the comparison.
            Provide your complete analysis in a single JSON object with this exact structure:
            {
                "credibilityScore": number (An overall score for the information, considering both versions. 0-100),
                "summary": "string (A high-level summary of the content's topic and credibility.)",
                 "eli5Summary": {
                    "claim": "string (In one simple sentence, what does the core story claim? Explain like I'm 5.)",
                    "evidence": "string (In one simple sentence, what do verified sources or context say about this? Explain like I'm 5.)",
                    "verdict": "string (In one simple sentence, what's the final verdict? Explain like I'm 5.)"
                },
                "keyClaims": [
                    {
                        "claim": "string (Identify a specific key claim made in the text)",
                        "assessment": "string (Assess the claim's validity)",
                        "isMisleading": boolean
                    }
                ],
                "aiGeneratedContentProbability": number (0-100),
                "aiGeneratedContentRationale": "string",
                "detectedLanguage": "string (Detected language of the first text)",
                "translationComparison": {
                    "hasSignificantDifferences": boolean,
                    "summaryOfDifferences": "string (A brief summary of the key differences found, if any.)",
                    "specificDifferences": [
                        {
                            "originalExcerpt": "string (A quote from the original text)",
                            "translatedExcerpt": "string (The corresponding quote from the translated text)",
                            "differenceAnalysis": "string (Explain the subtle difference in bias, tone, or meaning)"
                        }
                    ]
                }
            }
            Do not include any text outside of the JSON object. Use your search tool to verify claims.

            Original Text:
            ---
            ${content1}
            ---

            Translated Text:
            ---
            ${content2}
            ---
        `;
    } else {
        // PROMPT FOR SINGLE-LANGUAGE ANALYSIS
        prompt = `
            Analyze the following text for potential misinformation and for signs of being AI-generated. The text is in the language: ${language}. If the language is 'auto', please auto-detect it.
            Act as an expert fact-checker and an AI text analysis specialist. Be objective and neutral.
            Provide your complete analysis in a single JSON object with this exact structure: 
            {
                "credibilityScore": number (0-100),
                "summary": "string (A brief summary of your misinformation findings)",
                "eli5Summary": {
                    "claim": "string (Explain like I'm 5: What does the article claim?)",
                    "evidence": "string (Explain like I'm 5: What do facts say?)",
                    "verdict": "string (Explain like I'm 5: What's the final verdict?)"
                },
                "keyClaims": [
                    {
                        "claim": "string (A specific claim made)",
                        "assessment": "string (Assess the claim's validity)",
                        "isMisleading": boolean
                    }
                ],
                "aiGeneratedContentProbability": number (0-100),
                "aiGeneratedContentRationale": "string (Explanation for the AI content score)",
                "detectedLanguage": "string (The language you detected or were asked to use)"
            }
            Do not include any text outside of the JSON object.
            Use your search tool to verify claims against credible sources.
            
            Text to analyze:
            ---
            ${content1}
            ---
        `;
    }


    try {
        const response = await ai.models.generateContent({
            model: model,
            contents: prompt,
            config: {
                tools: [{ googleSearch: {} }],
            },
        });

        const parsedData = parseJsonResponse(response.text);

        if (!parsedData) {
            throw new Error("Failed to get a valid structured response from the AI model.");
        }
        
        const parsedDataWithFeedback = {
            ...parsedData,
            keyClaims: parsedData.keyClaims.map((claim: Omit<KeyClaim, 'communityFeedback'>) => ({
                ...claim,
                communityFeedback: {
                    agree: Math.floor(Math.random() * 200),
                    disagree: Math.floor(Math.random() * 50),
                }
            }))
        };

        const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
        const sources: Source[] = groundingChunks
            .map(chunk => chunk.web)
            .filter((web): web is { uri: string; title: string; } => !!web?.uri && !!web.title)
            .reduce((acc, current) => {
                if (!acc.some(item => item.uri === current.uri)) {
                    acc.push(current);
                }
                return acc;
            }, [] as Source[]);

        return { ...parsedDataWithFeedback, sources };
    } catch (error) {
        console.error("Error calling Gemini API:", error);
        throw new Error("An error occurred while analyzing the content. Please try again.");
    }
};
