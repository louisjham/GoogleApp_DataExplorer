
import React, { useState } from 'react';
import type { DataRecord } from '../types';
import { queryDataWithAI } from '../services/geminiService';
import { SparklesIcon } from './icons/SparklesIcon';
import { LoaderIcon } from './icons/LoaderIcon';

interface AiInsightsProps {
  summary?: string;
  keyInsights?: string[];
  datasetName: string;
  dataSample: DataRecord[];
}

const AiInsights: React.FC<AiInsightsProps> = ({ summary, keyInsights, datasetName, dataSample }) => {
  const [query, setQuery] = useState('');
  const [answer, setAnswer] = useState('');
  const [isQuerying, setIsQuerying] = useState(false);

  const handleQuery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setIsQuerying(true);
    setAnswer('');
    try {
      const response = await queryDataWithAI(datasetName, dataSample, query);
      setAnswer(response);
    } catch (error) {
      console.error(error);
      setAnswer('Sorry, I encountered an error trying to answer your question.');
    } finally {
      setIsQuerying(false);
    }
  };
  
  return (
    <div className="bg-brand-primary rounded-lg p-6 shadow-md">
      <div className="flex items-center gap-3 mb-4">
        <SparklesIcon className="w-6 h-6 text-brand-accent" />
        <h3 className="text-xl font-semibold text-white">AI-Powered Insights</h3>
      </div>
      
      <div className="space-y-6">
        {summary && (
          <div className="bg-brand-secondary p-4 rounded-lg">
            <h4 className="font-semibold text-lg mb-2 text-brand-accent">Summary</h4>
            <p className="text-brand-text">{summary}</p>
          </div>
        )}

        {keyInsights && keyInsights.length > 0 && (
          <div className="bg-brand-secondary p-4 rounded-lg">
            <h4 className="font-semibold text-lg mb-2 text-brand-accent">Key Insights</h4>
            <ul className="list-disc list-inside space-y-2 text-brand-text">
              {keyInsights.map((insight, index) => (
                <li key={index}>{insight}</li>
              ))}
            </ul>
          </div>
        )}

          <div className="bg-brand-secondary p-4 rounded-lg">
            <h4 className="font-semibold text-lg mb-2 text-brand-accent">Ask a Question</h4>
            <form onSubmit={handleQuery} className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="e.g., What is the most common outcome?"
                className="flex-grow bg-brand-primary border border-brand-subtle/30 rounded-md px-3 py-2 text-white focus:ring-2 focus:ring-brand-accent focus:outline-none"
                disabled={isQuerying}
              />
              <button
                type="submit"
                className="bg-brand-accent text-white font-semibold px-4 py-2 rounded-md hover:bg-opacity-80 transition-colors disabled:bg-brand-subtle"
                disabled={isQuerying}
              >
                {isQuerying ? <LoaderIcon className="w-5 h-5 animate-spin" /> : 'Ask'}
              </button>
            </form>
            {answer && (
              <div className="mt-4 p-3 bg-brand-primary rounded-md">
                  <p className="text-brand-text whitespace-pre-wrap">{answer}</p>
              </div>
            )}
          </div>
      </div>
    </div>
  );
};

export default AiInsights;