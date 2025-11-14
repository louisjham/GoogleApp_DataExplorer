
import React from 'react';
import type { Dataset, DataRecord, AnalysisResult, EnrichmentSuggestion, Anomaly, AppError } from '../types';
import DataPreview from './DataPreview';
import AnalyticsView from './AnalyticsView';
import AiInsights from './AiInsights';
import AnomalyDetector from './AnomalyDetector';
import EnrichmentSuggestions from './EnrichmentSuggestions';
import ProgressBar from './ProgressBar';
import { AlertIcon } from './icons/AlertIcon'; // Import AlertIcon

interface DashboardProps {
  dataset: Dataset | null;
  data: DataRecord[];
  analysis: AnalysisResult | null;
  enrichmentSuggestions: EnrichmentSuggestion[];
  anomalies: Anomaly[];
  isLoading: boolean;
  error: AppError | null; // Updated type
  onEnrichmentSelect: (datasetId: string) => void;
  loadingProgress: { value: number; message: string; };
}

const Dashboard = React.forwardRef<HTMLDivElement, DashboardProps>(({ dataset, data, analysis, enrichmentSuggestions, anomalies, isLoading, error, onEnrichmentSelect, loadingProgress }, ref) => {
  if (isLoading) {
    return (
      <div ref={ref} className="flex flex-col items-center justify-center h-full bg-brand-primary rounded-lg p-8 min-h-[500px]">
        <p className="text-xl font-semibold">Analyzing {dataset?.name}...</p>
        <p className="text-brand-subtle mb-8">Fetching up to 2000 records and generating insights. This may take a moment.</p>
        <ProgressBar progress={loadingProgress.value} text={loadingProgress.message} />
      </div>
    );
  }

  if (error) {
    return (
      <div ref={ref} className="flex flex-col items-center justify-center h-full bg-brand-primary rounded-lg p-8 min-h-[500px] text-center">
        <AlertIcon className="w-12 h-12 text-red-400 mb-4" />
        <p className="text-xl font-semibold text-red-400 mb-2">Error: {error.type.replace(/_/g, ' ').toUpperCase()}</p>
        <p className="text-brand-subtle">{error.message}</p>
        {error.type === 'network' && (
            <p className="text-sm text-brand-subtle mt-2">Please check your internet connection and try again.</p>
        )}
        {error.type === 'api' && (
            <p className="text-sm text-brand-subtle mt-2">The data portal or AI service encountered an issue. You might want to try selecting the dataset again or refreshing the page.</p>
        )}
        {error.type === 'ai_parsing' && (
            <p className="text-sm text-brand-subtle mt-2">The AI response could not be understood. This might be a temporary issue, please try again.</p>
        )}
        {error.type === 'data_format' && (
            <p className="text-sm text-brand-subtle mt-2">This dataset might be empty or in an unexpected format, preventing analysis.</p>
        )}
        {/* Uncomment below for debugging if needed */}
        {/* {error.details && <p className="text-xs text-brand-subtle mt-4">Details: {error.details}</p>} */}
      </div>
    );
  }

  if (!dataset) {
    return (
      <div ref={ref} className="flex flex-col items-center justify-center h-full bg-brand-primary rounded-lg p-8 min-h-[500px]">
        <p className="text-xl text-brand-subtle">Please select a dataset to begin.</p>
      </div>
    );
  }
  
  return (
    <div ref={ref} className="space-y-8">
      <header className="bg-brand-primary rounded-lg p-6 shadow-md">
        <h2 className="text-3xl font-bold text-white">{dataset.name}</h2>
        <p className="text-brand-subtle mt-1">{dataset.description}</p>
      </header>

      <AiInsights
        summary={analysis?.summary}
        keyInsights={analysis?.keyInsights}
        datasetName={dataset.name}
        dataSample={data}
      />
      
      <EnrichmentSuggestions 
        suggestions={enrichmentSuggestions}
        onSelectDataset={onEnrichmentSelect}
      />

      <AnomalyDetector anomalies={anomalies} />

      <AnalyticsView
        data={data}
        charts={analysis?.charts}
      />
      
      <DataPreview data={data} />
    </div>
  );
});

export default Dashboard;
