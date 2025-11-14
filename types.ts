
export interface Dataset {
  id: string;
  name: string;
  description: string;
  category?: string;
  tags?: string[];
}

export type DataRecord = Record<string, any>;

export interface ChartSuggestion {
  type: 'bar' | 'line' | 'pie';
  x_axis: string;
  y_axis: string;
  description: string;
}

export interface AnalysisResult {
  summary: string;
  keyInsights: string[];
  charts: ChartSuggestion[];
}

export interface EnrichmentSuggestion {
  datasetName: string;
  datasetId: string;
  reason: string;
}

export interface Anomaly {
  description: string;
  potentialCause: string;
  dataPoint: string | Record<string, any>;
}

export interface AppError {
  type: 'network' | 'api' | 'ai_parsing' | 'data_format' | 'generic';
  message: string;
  details?: string;
}
