import React, { useState, useMemo } from 'react';
import type { DataRecord } from '../types';
import { TableIcon } from './icons/TableIcon';
import { ArrowUpIcon } from './icons/ArrowUpIcon';
import { ArrowDownIcon } from './icons/ArrowDownIcon';


interface DataPreviewProps {
  data: DataRecord[];
}

interface SortConfig {
  key: string | null;
  direction: 'ascending' | 'descending';
}


const DataPreview: React.FC<DataPreviewProps> = ({ data }) => {
  const [sortConfig, setSortConfig] = useState<SortConfig>({ key: null, direction: 'ascending' });

  const sortedData = useMemo(() => {
    if (!data || data.length === 0) {
      return [];
    }
    let sortableData = [...data];
    if (sortConfig.key) {
      sortableData.sort((a, b) => {
        const aVal = a[sortConfig.key!];
        const bVal = b[sortConfig.key!];

        if (aVal == null) return 1; // Pushes nulls/undefined to the end
        if (bVal == null) return -1;

        // Attempt numeric comparison for values that are purely numbers
        const numA = Number(aVal);
        const numB = Number(bVal);

        if (String(aVal).trim() !== '' && !isNaN(numA) && String(bVal).trim() !== '' && !isNaN(numB)) {
            if (numA < numB) return sortConfig.direction === 'ascending' ? -1 : 1;
            if (numA > numB) return sortConfig.direction === 'ascending' ? 1 : -1;
            return 0;
        }

        // Fallback to locale-aware string comparison for other types
        const stringA = String(aVal);
        const stringB = String(bVal);

        return sortConfig.direction === 'ascending' 
            ? stringA.localeCompare(stringB) 
            : stringB.localeCompare(stringA);
      });
    }
    return sortableData;
  }, [data, sortConfig]);

  const requestSort = (key: string) => {
    let direction: 'ascending' | 'descending' = 'ascending';
    if (sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }
    setSortConfig({ key, direction });
  };
  
  if (data.length === 0) {
    return null;
  }

  const headers = Object.keys(data[0]);
  const previewData = sortedData.slice(0, 10);

  return (
    <div className="bg-brand-primary rounded-lg p-6 shadow-md">
      <div className="flex items-center gap-3 mb-4">
        <TableIcon className="w-6 h-6 text-brand-accent" />
        <h3 className="text-xl font-semibold text-white">Data Preview</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left text-brand-subtle">
          <thead className="text-xs text-brand-text uppercase bg-brand-secondary">
            <tr>
              {headers.map(header => (
                <th key={header} scope="col" className="px-6 py-3 select-none">
                   <button 
                    onClick={() => requestSort(header)} 
                    className="flex items-center gap-2 hover:text-white transition-colors font-semibold"
                    aria-label={`Sort by ${header.replace(/_/g, ' ')}`}
                  >
                    {header.replace(/_/g, ' ')}
                    {sortConfig.key === header && (
                      sortConfig.direction === 'ascending' ? <ArrowUpIcon className="w-3 h-3 text-brand-accent" /> : <ArrowDownIcon className="w-3 h-3 text-brand-accent" />
                    )}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {previewData.map((row, index) => (
              <tr key={index} className="bg-brand-primary border-b border-brand-secondary">
                {headers.map(header => (
                  <td key={`${index}-${header}`} className="px-6 py-4">
                    {typeof row[header] === 'object' ? JSON.stringify(row[header]) : String(row[header])}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default DataPreview;