import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { PieChart, Pie, Tooltip, Cell } from 'recharts';

const ViewPortfolio = () => {
  const [portfolio, setPortfolio] = useState(null);
  const [totalValue, setTotalValue] = useState(0);
  const [loading, setLoading] = useState(false);
  const { id } = useParams();

  useEffect(() => {
    fetch(`/api/portfolio/${id}`)
      .then(response => {
        if (!response.ok) {
          throw new Error('Failed to fetch portfolio');
        }
        return response.json();
      })
      .then(data => {
        setPortfolio(data);
        calculateTotalValue(data);
      })
      .catch(error => {
        console.error('Error fetching portfolio:', error);
      });
  }, [id]);

  const calculateTotalValue = (data) => {
    let total = 0;
    for (const ticker in data.stockMap) {
      if (data.stockMap.hasOwnProperty(ticker)) {
        total += data.stockMap[ticker].quantity * data.stockMap[ticker].price;
      }
    }
    setTotalValue(total);
  };

  if (!portfolio) {
    return <div>Loading...</div>;
  }

  return (
    <div>
      <h2>View Portfolio</h2>
      <h3>Total Portfolio Value: ${totalValue.toFixed(2)}</h3>

      <table>
        <thead>
          <tr>
            <th>Ticker</th>
            <th>Quantity</th>
            <th>Price</th>
            <th>Value</th>
          </tr>
        </thead>
        <tbody>
          {Object.keys(portfolio.stockMap).map(ticker => (
            <tr key={ticker}>
              <td>{ticker}</td>
              <td>{portfolio.stockMap[ticker].quantity}</td>
              {/* <td>${portfolio.stockMap[ticker].price.toFixed(2)}</td> */}
              <td>${(portfolio.stockMap[ticker].quantity * portfolio.stockMap[ticker].price).toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <PieChart width={400} height={400}>
        <Pie
          data={Object.keys(portfolio.stockMap).map(ticker => ({
            name: ticker,
            value: (portfolio.stockMap[ticker].quantity * portfolio.stockMap[ticker].price) / totalValue * 100
          }))}
          dataKey="value"
          nameKey="name"
          cx="50%"
          cy="50%"
          outerRadius={150}
          fill="#8884d8"
          label
        >
          {Object.keys(portfolio.stockMap).map((ticker, index) => (
            <Cell key={`cell-${index}`} fill={`#${index}7a82`} />
          ))}
        </Pie>
        <Tooltip />
      </PieChart>
    </div>
  );
};

export default ViewPortfolio;
