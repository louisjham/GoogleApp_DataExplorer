import React, { useState, useMemo } from 'react';
import type { Dataset } from '../types';
import { SearchIcon } from './icons/SearchIcon';
import { TopicsIcon } from './icons/TopicsIcon';
import { ListIcon } from './icons/ListIcon';
import { AUSTIN_OPEN_DATA_TOPICS } from '../constants';

interface DatasetSelectorProps {
  datasets: Dataset[];
  onSelect: (dataset: Dataset) => void;
  selectedDatasetId?: string | null;
  isLoading: boolean;
}

type Mode = 'search' | 'topics' | 'all';

const ModeButton: React.FC<{
  label: string;
  isActive: boolean;
  onClick: () => void;
  children: React.ReactNode;
}> = ({ label, isActive, onClick, children }) => (
  <button
    onClick={onClick}
    className={`flex-1 flex items-center justify-center gap-2 py-2 px-1 text-sm font-semibold border-b-2 transition-colors duration-200 ${
      isActive
        ? 'border-brand-accent text-brand-accent'
        : 'border-transparent text-brand-subtle hover:text-white'
    }`}
    aria-current={isActive}
  >
    {children}
    {label}
  </button>
);

const DatasetItem: React.FC<{
    dataset: Dataset;
    isSelected: boolean;
    onSelect: () => void;
    isLoading: boolean;
}> = ({ dataset, isSelected, onSelect, isLoading }) => (
     <button
        key={dataset.id}
        onClick={onSelect}
        disabled={isLoading}
        className={`w-full text-left p-3 rounded-md transition-colors duration-200 ${
          isSelected
            ? 'bg-brand-accent text-white font-semibold shadow-md'
            : 'bg-brand-secondary hover:bg-brand-secondary/70 text-brand-text'
        } disabled:opacity-50 disabled:cursor-not-allowed`}
      >
        <p className="font-medium">{dataset.name}</p>
        <p className={`text-sm ${isSelected ? 'text-white/80' : 'text-brand-subtle'}`}>
          {dataset.description}
        </p>
      </button>
);


const DatasetSelector: React.FC<DatasetSelectorProps> = ({ datasets, onSelect, selectedDatasetId, isLoading }) => {
  const [mode, setMode] = useState<Mode>('search');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTopic, setSelectedTopic] = useState<{ displayName: string; apiNames: string[]; } | null>(null);

  const topics = AUSTIN_OPEN_DATA_TOPICS;

  const displayedDatasets = useMemo(() => {
    switch (mode) {
      case 'search':
        if (!searchTerm) return [];
        const lowercasedFilter = searchTerm.toLowerCase();
        return datasets.filter(d =>
          d.name.toLowerCase().includes(lowercasedFilter) ||
          d.description.toLowerCase().includes(lowercasedFilter)
        );
      case 'topics':
        if (!selectedTopic) return [];
        const lowercasedApiNames = selectedTopic.apiNames.map(name => name.toLowerCase());
        return datasets.filter(d => {
          const categoryMatch = d.category && lowercasedApiNames.includes(d.category.toLowerCase());
          const tagMatch = d.tags?.some(tag => lowercasedApiNames.includes(tag.toLowerCase()));
          return categoryMatch || tagMatch;
        });
      case 'all':
        return datasets;
      default:
        return [];
    }
  }, [mode, searchTerm, selectedTopic, datasets]);
  
  const handleSetMode = (newMode: Mode) => {
    setMode(newMode);
    setSearchTerm('');
    setSelectedTopic(null);
  };

  const handleDatasetItemSelect = (dataset: Dataset) => {
    onSelect(dataset);
    // When a user selects a dataset from a long list (Topics or All),
    // they might not see the dashboard loading on mobile.
    // Switching to search mode mimics the user's manual workaround by
    // shrinking this component's height and revealing the dashboard.
    if (mode === 'topics' || mode === 'all') {
      handleSetMode('search');
    }
  };

  const renderContent = () => {
    if (mode === 'topics' && !selectedTopic) {
      return (
        <div className="space-y-2">
          {topics.map(topic => (
            <button
              key={topic.displayName}
              onClick={() => setSelectedTopic(topic)}
              className="w-full text-left p-3 rounded-md bg-brand-secondary hover:bg-brand-secondary/70 text-brand-text transition-colors duration-200"
            >
              {topic.displayName}
            </button>
          ))}
        </div>
      );
    }
    
    if (displayedDatasets.length === 0 && mode === 'search' && searchTerm) {
       return <p className="text-center text-brand-subtle pt-8">No datasets found for "{searchTerm}".</p>
    }
    
    if (displayedDatasets.length === 0 && mode === 'search' && !searchTerm) {
       return <p className="text-center text-brand-subtle pt-8">Start typing to search for a dataset.</p>
    }

    if (mode === 'topics' && selectedTopic && displayedDatasets.length === 0) {
        return <p className="text-center text-brand-subtle pt-8">No datasets found in the "{selectedTopic.displayName}" topic.</p>
    }

    return (
      <div className="space-y-2">
        {displayedDatasets.map(dataset => (
          <DatasetItem
            key={dataset.id}
            dataset={dataset}
            isSelected={selectedDatasetId === dataset.id}
            onSelect={() => handleDatasetItemSelect(dataset)}
            isLoading={isLoading}
          />
        ))}
      </div>
    );
  };

  return (
    <div className="bg-brand-primary rounded-lg p-4 shadow-lg h-full flex flex-col max-h-[calc(100vh-6rem)]">
      <h2 className="text-lg font-semibold mb-4 text-white px-2">Explore Datasets</h2>

      <div className="flex border-b border-brand-secondary/50 mb-4">
        <ModeButton label="Search" isActive={mode === 'search'} onClick={() => handleSetMode('search')}>
            <SearchIcon className="w-5 h-5" />
        </ModeButton>
        <ModeButton label="Topics" isActive={mode === 'topics'} onClick={() => handleSetMode('topics')}>
            <TopicsIcon className="w-5 h-5" />
        </ModeButton>
        <ModeButton label="All" isActive={mode === 'all'} onClick={() => handleSetMode('all')}>
            <ListIcon className="w-5 h-5" />
        </ModeButton>
      </div>

       {mode === 'search' && (
          <div className="relative mb-4">
            <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-brand-subtle" />
            <input
              type="text"
              placeholder="Search by name or description..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-brand-secondary border border-brand-secondary/50 rounded-md pl-10 pr-3 py-2 text-white focus:ring-2 focus:ring-brand-accent focus:outline-none"
            />
          </div>
      )}

      {mode === 'topics' && selectedTopic && (
          <div className="mb-4">
              <button onClick={() => setSelectedTopic(null)} className="text-sm text-brand-accent hover:underline">
                  &larr; Back to all topics
              </button>
          </div>
      )}
      
      <div className="flex-grow overflow-y-auto pr-2">
        {renderContent()}
      </div>
    </div>
  );
};

export default DatasetSelector;