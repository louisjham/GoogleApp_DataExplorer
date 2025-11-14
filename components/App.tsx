
import React, { useState, useCallback, useEffect, useRef } from 'react';
import type { Dataset, AnalysisResult, DataRecord, Anomaly, EnrichmentSuggestion, AppError } from '../types';
import Header from './Header';
import DatasetSelector from './DatasetSelector';
import Dashboard from './Dashboard';
import { fetchData, fetchAllDatasets } from '../services/openDataService';
import { analyzeData, getEnrichmentSuggestions, detectAnomalies } from '../services/geminiService';
import InitialLoader from './InitialLoader';
import { LoaderIcon } from './icons/LoaderIcon'; // Ensure LoaderIcon is imported for use in the catalog loading state

const CACHE_PREFIX = 'dataset-cache-';
const CACHE_DURATION_MS = 24 * 60 * 60 * 1000; // 24 hours

interface CachedData {
  data: DataRecord[];
  analysis: AnalysisResult;
  enrichmentSuggestions: EnrichmentSuggestion[];
  anomalies: Anomaly[];
  timestamp: number;
}

const App: React.FC = () => {
  const [allDatasets, setAllDatasets] = useState<Dataset[]>([]);
  const [selectedDataset, setSelectedDataset] = useState<Dataset | null>(null);
  const [datasetData, setDatasetData] = useState<DataRecord[]>([]);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [enrichmentSuggestions, setEnrichmentSuggestions] = useState<any[]>([]);
  const [anomalies, setAnomalies] = useState<Anomaly[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isCatalogLoading, setIsCatalogLoading] = useState(true);
  const [error, setError] = useState<AppError | null>(null);
  const [loadingProgress, setLoadingProgress] = useState({ value: 0, message: '' });

  const dashboardRef = useRef<HTMLDivElement>(null); // Create a ref for the Dashboard

  const handleResetApp = useCallback(() => {
    setSelectedDataset(null);
    setDatasetData([]);
    setAnalysis(null);
    setEnrichmentSuggestions([]);
    setAnomalies([]);
    setError(null);
    window.scrollTo(0, 0);
  }, []);

  const handleEnrichmentSelect = useCallback(async (datasetId: string) => {
    const datasetToSelect = allDatasets.find(d => d.id === datasetId);
    if (datasetToSelect) {
      await handleDatasetSelect(datasetToSelect);
    }
  }, [allDatasets]); // Dependency on allDatasets

  const handleDatasetSelect = useCallback(async (dataset: Dataset) => {
    // Scroll to the dashboard area immediately upon selection
    dashboardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });

    // --- Caching Logic: Check for valid cache first ---
    const cacheKey = `${CACHE_PREFIX}${dataset.id}`;
    const cachedItem = localStorage.getItem(cacheKey);

    if (cachedItem) {
      try {
        const parsedCache: CachedData = JSON.parse(cachedItem);
        if (Date.now() - parsedCache.timestamp < CACHE_DURATION_MS) {
          console.log(`Loading ${dataset.name} from cache.`);
          setSelectedDataset(dataset);
          setDatasetData(parsedCache.data);
          setAnalysis(parsedCache.analysis);
          setEnrichmentSuggestions(parsedCache.enrichmentSuggestions);
          setAnomalies(parsedCache.anomalies);
          setError(null);
          setIsLoading(false); // Ensure loading screen is not shown
          return; // Exit early as we've loaded from cache
        } else {
            console.log(`Cache for ${dataset.name} is stale. Fetching fresh data.`);
            localStorage.removeItem(cacheKey);
        }
      } catch (e) {
        console.error("Failed to parse cache, fetching fresh data.", e);
        localStorage.removeItem(cacheKey); // Clear potentially corrupted cache
      }
    }
    // --- End Caching Logic ---

    setIsLoading(true);
    setError(null);
    setSelectedDataset(dataset);
    setDatasetData([]);
    setAnalysis(null);
    setEnrichmentSuggestions([]);
    setAnomalies([]);

    try {
      setLoadingProgress({ value: 10, message: 'Fetching data...' });
      const data = await fetchData(dataset.id);
      setDatasetData(data);

      if (data.length > 0) {
        setLoadingProgress({ value: 40, message: 'Analyzing data with AI...' });
        const analysisResult = await analyzeData(dataset.name, data);
        setAnalysis(analysisResult);

        setLoadingProgress({ value: 70, message: 'Finding enrichment opportunities...' });
        const enrichmentResult = await getEnrichmentSuggestions(dataset, allDatasets.filter(d => d.id !== dataset.id));
        setEnrichmentSuggestions(enrichmentResult.enrichmentSuggestions || []);

        setLoadingProgress({ value: 85, message: 'Detecting anomalies...' });
        const anomalyResult = await detectAnomalies(dataset.name, data);
        setAnomalies(anomalyResult.anomalies || []);

        // --- Caching Logic: Cache results ---
        const cacheData: CachedData = {
          data,
          analysis: analysisResult,
          enrichmentSuggestions: enrichmentResult.enrichmentSuggestions || [],
          anomalies: anomalyResult.anomalies || [],
          timestamp: Date.now(),
        };
        localStorage.setItem(cacheKey, JSON.stringify(cacheData));
        // --- End Caching Logic ---

      } else {
        setError({ type: 'data_format', message: 'The selected dataset appears to be empty or in an unsupported format.', details: `Dataset ID: ${dataset.id}` });
      }
    } catch (e: any) {
      console.error("Failed to process dataset:", e);
      setError({
        type: (e.message.includes('Failed to fetch') || e.message.includes('network')) ? 'network' : (e.message.includes('API_KEY') || e.message.includes('Failed to fetch dataset')) ? 'api' : 'ai_parsing',
        message: e.message || 'An unexpected error occurred.',
        details: e.stack,
      });
      localStorage.removeItem(cacheKey); // Clear cache if processing failed
    } finally {
      setIsLoading(false);
      setLoadingProgress({ value: 0, message: '' }); // Reset progress bar
    }
  }, [allDatasets]); // Removed handleEnrichmentSelect from dependencies as it's now internal

  useEffect(() => {
    const loadDatasets = async () => {
      setIsCatalogLoading(true);
      try {
        const datasets = await fetchAllDatasets();
        setAllDatasets(datasets);
      } catch (e: any) {
        setError({ type: 'network', message: 'Failed to load dataset catalog.', details: e.message });
      } finally {
        setIsCatalogLoading(false);
      }
    };
    loadDatasets();
  }, []);

  return (
    <div className="min-h-screen bg-brand-secondary font-sans text-brand-text">
      <Header onReset={handleResetApp} />
      <main className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
        <aside className="lg:col-span-1">
          {isCatalogLoading ? (
            <div className="bg-brand-primary rounded-lg p-4 shadow-lg h-full flex flex-col items-center justify-center min-h-[300px]">
              <LoaderIcon className="w-10 h-10 animate-spin text-brand-accent mb-4" />
              <p className="text-white text-lg font-semibold">Loading Dataset Catalog...</p>
              <p className="text-brand-subtle text-sm text-center">This may take a few moments.</p>
            </div>
          ) : (
            <DatasetSelector
              datasets={allDatasets}
              onSelect={handleDatasetSelect}
              selectedDatasetId={selectedDataset?.id}
              isLoading={isLoading}
            />
          )}
        </aside>
        <section className="lg:col-span-2">
          <Dashboard
            ref={dashboardRef} // Pass the ref to Dashboard
            dataset={selectedDataset}
            data={datasetData}
            analysis={analysis}
            enrichmentSuggestions={enrichmentSuggestions}
            anomalies={anomalies}
            isLoading={isLoading}
            error={error}
            onEnrichmentSelect={handleEnrichmentSelect}
            loadingProgress={loadingProgress}
          />
        </section>
      </main>
    </div>
  );
};

export default App;
