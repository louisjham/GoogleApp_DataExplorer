
import React from 'react';
import type { Anomaly } from '../types';
import { AlertIcon } from './icons/AlertIcon';

interface AnomalyDetectorProps {
  anomalies: Anomaly[];
}

const AnomalyDetector: React.FC<AnomalyDetectorProps> = ({ anomalies }) => {
  if (!anomalies || anomalies.length === 0) {
    return null;
  }

  return (
    <div className="bg-brand-primary rounded-lg p-6 shadow-md">
      <div className="flex items-center gap-3 mb-4">
        <AlertIcon className="w-6 h-6 text-brand-accent" />
        <h3 className="text-xl font-semibold text-white">Anomaly Detection</h3>
      </div>
      <div className="space-y-4">
        {anomalies.map((anomaly, index) => (
          <div key={index} className="bg-brand-secondary p-4 rounded-lg">
            <p className="font-semibold text-brand-text mb-1">{anomaly.description}</p>
            <p className="text-sm text-brand-subtle mb-3"><span className="font-medium text-brand-subtle/80">Potential Cause:</span> {anomaly.potentialCause}</p>
            <div className="bg-brand-primary p-2 rounded">
              <p className="text-sm font-semibold text-brand-text/80 mb-1">Anomalous Data</p>
              <pre className="text-xs text-brand-accent bg-black/20 p-2 rounded overflow-x-auto">
                <code>{typeof anomaly.dataPoint === 'object' ? JSON.stringify(anomaly.dataPoint, null, 2) : String(anomaly.dataPoint)}</code>
              </pre>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AnomalyDetector;
