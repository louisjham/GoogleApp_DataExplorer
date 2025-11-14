
import React from 'react';
import type { EnrichmentSuggestion } from '../types';
import { LinkIcon } from './icons/LinkIcon';

interface EnrichmentSuggestionsProps {
  suggestions: EnrichmentSuggestion[];
  onSelectDataset: (datasetId: string) => void;
}

const EnrichmentSuggestions: React.FC<EnrichmentSuggestionsProps> = ({ suggestions, onSelectDataset }) => {
  if (!suggestions || suggestions.length === 0) {
    return null;
  }

  return (
    <div className="bg-brand-primary rounded-lg p-6 shadow-md">
      <div className="flex items-center gap-3 mb-4">
        <LinkIcon className="w-6 h-6 text-brand-accent" />
        <h3 className="text-xl font-semibold text-white">Data Enrichment Opportunities</h3>
      </div>
      <p className="text-brand-subtle mb-4">Combine this dataset with others to uncover deeper insights. Click to explore a suggested dataset.</p>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {suggestions.map((suggestion, index) => (
          <button
            key={index}
            onClick={() => onSelectDataset(suggestion.datasetId)}
            className="bg-brand-secondary p-4 rounded-lg text-left hover:bg-brand-secondary/70 transition-all duration-200 hover:ring-2 hover:ring-brand-accent focus:outline-none focus:ring-2 focus:ring-brand-accent"
          >
            <p className="font-semibold text-brand-text text-lg">{suggestion.datasetName}</p>
            <p className="text-sm text-brand-subtle mt-1">{suggestion.reason}</p>
          </button>
        ))}
      </div>
    </div>
  );
};

export default EnrichmentSuggestions;