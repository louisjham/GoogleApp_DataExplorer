
import type { DataRecord, Dataset } from '../types';

const API_BASE_URL = 'https://data.austintexas.gov/resource';

export const fetchData = async (datasetId: string, limit: number = 2000): Promise<DataRecord[]> => {
  const url = `${API_BASE_URL}/${datasetId}.json?$limit=${limit}`;
  const response = await fetch(url);

  if (!response.ok) {
    if (response.status === 404) {
      throw new Error(`Dataset with ID '${datasetId}' not found. It may have been moved or deleted.`);
    }
    throw new Error(`Failed to fetch data from dataset ${datasetId} (status: ${response.status}).`);
  }

  const data = await response.json();
  return data;
};

interface SocrataDataset {
  resource: {
    id: string;
    name: string;
    description: string;
  };
  classification?: {
    domain_category?: string;
    domain_tags?: string[];
  }
}

export const fetchAllDatasets = async (): Promise<Dataset[]> => {
  const url = 'https://data.austintexas.gov/api/catalog/v1?only=datasets&search_context=data.austintexas.gov&limit=2000';
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error('Failed to fetch dataset catalog');
  }
  const data = await response.json();
  // The API wraps results in a `results` key
  return data.results.map((item: SocrataDataset) => ({
    id: item.resource.id,
    name: item.resource.name,
    description: item.resource.description,
    category: item.classification?.domain_category,
    tags: item.classification?.domain_tags || [],
  }));
};