import React, { useState, useEffect } from 'react';
import { Chart } from 'react-google-charts';

const StockChart = () => {
  const [stockData, setStockData] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch(
          'https://financialmodelingprep.com/api/v3/historical-chart/1day/AAPL?apikey=' + process.env.REACT_APP_FMP_API_KEY
        );
        const data = await response.json();
        setStockData(data);
      } catch (error) {
        console.error('Error fetching stock data:', error);
      }
    };

    fetchData();
  }, []);

  return (
    <div>
      <h2>Stock Price Chart (Past Year)</h2>
      <Chart
        width={'800px'}
        height={'400px'}
        chartType="LineChart"
        loader={<div>Loading Chart</div>}
        data={[
          ['Date', 'Price (USD)'],
          ...stockData.map((data) => [new Date(data.date), data.close]),
        ]}
        options={{
          chart: {
            title: 'Stock Price',
          },
          hAxis: {
            title: 'Date',
          },
          vAxis: {
            title: 'Price (USD)',
          },
        }}
        rootProps={{ 'data-testid': '1' }}
      />
    </div>
  );
};

export default StockChart;
