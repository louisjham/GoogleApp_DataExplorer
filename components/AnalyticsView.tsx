
import React from 'react';
import type { DataRecord, ChartSuggestion } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';
import { ChartIcon } from './icons/ChartIcon';

interface AnalyticsViewProps {
  data: DataRecord[];
  charts?: ChartSuggestion[];
}

const COLORS = ['#EC4899', '#F59E0B', '#84CC16', '#38BDF8', '#A78BFA', '#22D3EE'];

const AnalyticsView: React.FC<AnalyticsViewProps> = ({ data, charts }) => {
  if (!charts || charts.length === 0 || data.length === 0) {
    return null;
  }

  const renderChart = (chart: ChartSuggestion, index: number) => {
    // Process data for charts
    const chartData = data.map(d => ({
      name: d[chart.x_axis],
      value: parseFloat(d[chart.y_axis]) || 1, // Use 1 for frequency counts if value is not numeric
    }));
    
    // Aggregate data for bar/pie charts
    const aggregatedData = chartData.reduce((acc, item) => {
      if (item.name) {
          const key = String(item.name);
          const existing = acc.find(x => x.name === key);
          if (existing) {
              existing.value += item.value;
          } else {
              acc.push({ name: key, value: item.value });
          }
      }
      return acc;
    }, [] as {name: string, value: number}[]).slice(0, 10); // Limit to top 10 for clarity

    switch (chart.type) {
      case 'bar':
        return (
          <div key={index} className="bg-brand-secondary p-4 rounded-lg">
            <h4 className="text-md font-semibold mb-2 text-brand-text">{chart.description}</h4>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={aggregatedData} margin={{ top: 5, right: 20, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#A78BFA" strokeOpacity={0.2}/>
                <XAxis dataKey="name" stroke="#A78BFA" tick={{ fontSize: 12 }} />
                <YAxis stroke="#A78BFA" tick={{ fontSize: 12 }}/>
                <Tooltip contentStyle={{ backgroundColor: '#2E1065', border: 'none', color: '#F5F3FF' }}/>
                <Legend />
                <Bar dataKey="value" name={chart.y_axis.replace(/_/g, ' ')} fill="#EC4899" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        );
      case 'pie':
        return (
          <div key={index} className="bg-brand-secondary p-4 rounded-lg">
            <h4 className="text-md font-semibold mb-2 text-brand-text">{chart.description}</h4>
            <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                    <Pie data={aggregatedData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} fill="#8884d8">
                        {aggregatedData.map((_entry, idx) => <Cell key={`cell-${idx}`} fill={COLORS[idx % COLORS.length]} />)}
                    </Pie>
                    <Tooltip contentStyle={{ backgroundColor: '#2E1065', border: 'none', color: '#F5F3FF' }}/>
                    <Legend />
                </PieChart>
            </ResponsiveContainer>
          </div>
        );
      case 'line':
         return (
          <div key={index} className="bg-brand-secondary p-4 rounded-lg">
            <h4 className="text-md font-semibold mb-2 text-brand-text">{chart.description}</h4>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={chartData.slice(0, 50)} margin={{ top: 5, right: 20, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#A78BFA" strokeOpacity={0.2}/>
                <XAxis dataKey="name" stroke="#A78BFA" tick={{ fontSize: 12 }} />
                <YAxis stroke="#A78BFA" tick={{ fontSize: 12 }} />
                <Tooltip contentStyle={{ backgroundColor: '#2E1065', border: 'none', color: '#F5F3FF' }}/>
                <Legend />
                <Line type="monotone" dataKey="value" name={chart.y_axis.replace(/_/g, ' ')} stroke="#EC4899" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        );
      default:
        return <p key={index} className="text-brand-subtle">Unsupported chart type: {chart.type}</p>;
    }
  };

  return (
    <div className="bg-brand-primary rounded-lg p-6 shadow-md">
       <div className="flex items-center gap-3 mb-4">
          <ChartIcon className="w-6 h-6 text-brand-accent" />
          <h3 className="text-xl font-semibold text-white">AI Generated Analytics</h3>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {charts.map(renderChart)}
      </div>
    </div>
  );
};

export default AnalyticsView;