
import { GoogleGenAI, Type } from "@google/genai";
import type { DataRecord, AnalysisResult, Dataset, Anomaly, EnrichmentSuggestion } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

/**
 * Cleans and parses a JSON string from a Gemini response.
 * Handles potential markdown wrappers and throws informative errors.
 * @param text The raw text from the AI response.
 * @returns The parsed JSON object.
 */
const cleanAndParseJson = (text: string) => {
    const cleanedText = text.trim().replace(/^```json\n?/, '').replace(/\n?```$/, '');
    if (!cleanedText) {
        throw new Error("Received empty JSON string from AI model.");
    }
    try {
        return JSON.parse(cleanedText);
    } catch (error) {
        console.error("Failed to parse JSON:", cleanedText);
        throw new Error("Received malformed JSON from the AI model.");
    }
};

const analysisSchema = {
    type: Type.OBJECT,
    properties: {
        summary: { type: Type.STRING, description: 'A brief, one-paragraph summary of the dataset.' },
        keyInsights: { 
            type: Type.ARRAY, 
            items: { type: Type.STRING },
            description: 'A list of 3 to 5 key insights discovered from the data.'
        },
        charts: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    type: { type: Type.STRING, description: "Chart type, one of 'bar', 'line', or 'pie'." },
                    x_axis: { type: Type.STRING, description: 'The column name to be used for the x-axis or labels.' },
                    y_axis: { type: Type.STRING, description: 'The column name to be used for the y-axis or values.' },
                    description: { type: Type.STRING, description: 'A brief description of what the chart shows.' }
                },
                required: ['type', 'x_axis', 'y_axis', 'description']
            },
            description: 'An array of 2 suggested chart configurations.'
        }
    },
    required: ['summary', 'keyInsights', 'charts']
};

export const analyzeData = async (datasetName: string, dataSample: DataRecord[]): Promise<AnalysisResult> => {
    const dataSampleString = JSON.stringify(dataSample, null, 2);
    const prompt = `
        Analyze the following data from the '${datasetName}' dataset.
        Provide a brief summary, identify 3-5 key insights, and suggest two simple chart types from 'bar', 'line', 'pie' that would be suitable for visualizing this data, along with the columns to use for each.
        
        Data:
        ${dataSampleString}
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: 'application/json',
                responseSchema: analysisSchema,
            },
        });

        return cleanAndParseJson(response.text) as AnalysisResult;
    } catch (error) {
        console.error(`Error in analyzeData for dataset "${datasetName}":`, error);
        throw error; // Re-throw to be handled by the main app component
    }
};

const enrichmentSchema = {
    type: Type.OBJECT,
    properties: {
        enrichmentSuggestions: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    datasetName: { type: Type.STRING },
                    datasetId: { type: Type.STRING },
                    reason: { type: Type.STRING, description: 'A brief explanation of why this dataset would be valuable for enrichment.' }
                },
                required: ['datasetName', 'datasetId', 'reason']
            },
            description: 'A list of suggested datasets for enrichment.'
        }
    },
    required: ['enrichmentSuggestions']
};

export const getEnrichmentSuggestions = async (targetDataset: Dataset, availableDatasets: Dataset[]): Promise<{ enrichmentSuggestions: EnrichmentSuggestion[] }> => {
    // Smartly select a smaller, more relevant list of candidate datasets to avoid overly large prompts.
    const MAX_CANDIDATES = 100;
    
    // Prioritize datasets from the same category or with shared tags
    const relatedDatasets = availableDatasets.filter(d => {
        if (d.id === targetDataset.id) return false;
        // Match if categories are the same
        if (targetDataset.category && d.category === targetDataset.category) {
            return true;
        }
        // Also match if they share any tags
        if (targetDataset.tags && d.tags) {
            const targetTags = new Set(targetDataset.tags);
            return d.tags.some(tag => targetTags.has(tag));
        }
        return false;
    });

    // Get a shuffled list of other datasets
    const otherDatasets = availableDatasets
        .filter(d => !relatedDatasets.some(rd => rd.id === d.id) && d.id !== targetDataset.id)
        .sort(() => 0.5 - Math.random());
        
    // Build the final list of candidates for the prompt
    let candidateDatasets = relatedDatasets;
    if (candidateDatasets.length < MAX_CANDIDATES) {
        const remainingNeeded = MAX_CANDIDATES - candidateDatasets.length;
        candidateDatasets = candidateDatasets.concat(otherDatasets.slice(0, remainingNeeded));
    } else {
        candidateDatasets = relatedDatasets.slice(0, MAX_CANDIDATES);
    }

    const availableDatasetsString = JSON.stringify(candidateDatasets.map(d => ({id: d.id, name: d.name})), null, 2);
    const targetColumns = `(Assume columns like 'location', 'date', 'type', etc. if not provided)`;

    const prompt = `
        Given the dataset '${targetDataset.name}' (ID: ${targetDataset.id}) with potential columns ${targetColumns}, which of the following other Austin Open Data Portal datasets could be used to enrich it? For each of your 2 best suggestions, briefly explain the potential value of joining them to uncover deeper and unpredictable analytical insights.
        
        Available Datasets:
        ${availableDatasetsString}
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: 'application/json',
                responseSchema: enrichmentSchema,
            },
        });
        
        return cleanAndParseJson(response.text);
    } catch (error) {
        console.error(`Error in getEnrichmentSuggestions for dataset "${targetDataset.name}":`, error);
        throw error; // Changed from returning empty array to throwing error
    }
};

export const queryDataWithAI = async (datasetName: string, dataSample: DataRecord[], question: string): Promise<string> => {
    const dataSampleString = JSON.stringify(dataSample, null, 2);
    const prompt = `
        You are a data analyst. Given the following data from the '${datasetName}' dataset, answer the user's question.
        Keep your answer concise and to the point.
        
        Data:
        ${dataSampleString}
        
        User Question:
        '${question}'
    `;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
    });

    return response.text;
};

const anomalySchema = {
    type: Type.OBJECT,
    properties: {
        anomalies: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    description: { type: Type.STRING, description: 'A concise description of the anomaly found.' },
                    potentialCause: { type: Type.STRING, description: 'A brief explanation of a potential cause for this anomaly.' },
                    dataPoint: { type: Type.STRING, description: 'The specific data point or value that is anomalous, formatted as a string.' }
                },
                required: ['description', 'potentialCause', 'dataPoint']
            },
            description: 'A list of up to 3 detected anomalies or outliers.'
        }
    },
    required: ['anomalies']
};

export const detectAnomalies = async (datasetName: string, dataSample: DataRecord[]): Promise<{ anomalies: Anomaly[] }> => {
    const dataSampleString = JSON.stringify(dataSample, null, 2);
    const prompt = `
        You are a data scientist tasked with finding anomalies in a dataset. Analyze the following data from the '${datasetName}' dataset.
        Identify any statistical anomalies, significant outliers, or unusual patterns. For each anomaly found, provide a concise description, a potential cause, and the specific data point or value that is anomalous.
        Return up to 3 of the most significant anomalies. If no significant anomalies are found, return an empty array.
        
        Data:
        ${dataSampleString}
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: 'application/json',
                responseSchema: anomalySchema,
            },
        });

        return cleanAndParseJson(response.text);
    } catch (error) {
        console.error(`Error in detectAnomalies for dataset "${datasetName}":`, error);
        throw error; // Changed from returning empty object to throwing error
    }
};