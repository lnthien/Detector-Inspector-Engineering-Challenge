import { useRef } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  LineElement,
  PointElement,
  Title,
  Tooltip,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import type { ChartData } from './api';

ChartJS.register(CategoryScale, LinearScale, LineElement, PointElement, Title, Tooltip);

/** White background so the downloaded PNG isn't transparent. */
const whiteBackground = {
  id: 'whiteBackground',
  beforeDraw: (chart: ChartJS) => {
    const { ctx, width, height } = chart;
    ctx.save();
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  },
};

export function Chart({ data }: { data: ChartData }) {
  const chartRef = useRef<ChartJS<'line'>>(null);

  // The chart is drawn on a <canvas>, so the image file is just the canvas exported as PNG.
  const downloadPng = () => {
    const chart = chartRef.current;
    if (!chart) return;
    const link = document.createElement('a');
    link.href = chart.toBase64Image('image/png');
    link.download = `${data.column.replace(/\W+/g, '_') || 'chart'}.png`;
    link.click();
  };

  return (
    <div>
      <Line
        ref={chartRef}
        plugins={[whiteBackground]}
        data={{
          labels: data.labels,
          datasets: [{ label: data.column, data: data.values, borderColor: '#3366cc' }],
        }}
        options={{
          plugins: { title: { display: true, text: data.title } },
          scales: { y: { title: { display: true, text: data.column } } },
        }}
      />
      <button onClick={downloadPng}>Download PNG</button>
    </div>
  );
}
