import React, { useEffect, useState } from 'react';
import { Button, ButtonGroup, Container, Input, Table, Spinner } from 'reactstrap';
import { Link } from 'react-router-dom';
import AppNavbar from './AppNavbar';

const StockList = () => {
  const [exchange, setExchange] = useState("LSE");
  const [stocks, setStocks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    setLoading(true);
    try { 
      fetch(`/api/stocks/${exchange}`)
      .then(response => response.json())
      .then(data => {
        setStocks(data);
        setLoading(false);
      });
    }
    catch (error) {
      window.alert('Error. Please try again later.');
    }
    
  }, [exchange]);

  const handleSearchChange = (event) => {
    setSearchQuery(event.target.value);
  };

  const handleExchangeChange = (selectedExchange) => {
    setExchange(selectedExchange);
    setStocks([]);
  };

  const filteredStocks = stocks.filter(stock =>
    stock && stock.name && (stock.name.toLowerCase().includes(searchQuery.toLowerCase()) || stock.symbol.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  if (loading) {
    return (
      <div>
        <AppNavbar/>
        <Container className="mt-4">
        <h3 className="mb-3">Stocks</h3>
        <Spinner>Loading...</Spinner>
        </Container>
      </div>
    );
  }

  const stockList = filteredStocks.map(stock => (
    <tr key={stock.symbol}>
      <td>
        <Link to={`/stock/${stock.symbol}`} className="text-dark font-weight-bold">
          {stock.name}
        </Link>
      </td>
      <td>
        <Link to={`/stock/${stock.symbol}`} className="text-secondary">
          {stock.symbol}
        </Link>
      </td>
      <td>
        <span className="text-primary">
          {exchange === "LSE" ? '£' : '$'}
        </span>
        <span className="font-weight-bold">{stock.price.toFixed(2)}</span>
      </td>
    </tr>
  ));

  return (
    <div>
      <AppNavbar />
      <Container className="mt-4">
        <h3 className="mb-3">Stocks</h3>
        <ButtonGroup className="mb-3">
          <Button color="primary" active={exchange === 'LSE'} onClick={() => handleExchangeChange('LSE')}>LSE</Button>
          <Button color="primary" active={exchange === 'NYSE'} onClick={() => handleExchangeChange('NYSE')}>NYSE</Button>
          <Button color="primary" active={exchange === 'NASDAQ'} onClick={() => handleExchangeChange('NASDAQ')}>NASDAQ</Button>
        </ButtonGroup>
        <Input
          type="text"
          placeholder="Search by name..."
          value={searchQuery}
          onChange={handleSearchChange}
          className="mb-3"
        />
        <Table striped bordered hover>
          <thead>
            <tr>
              <th>Name</th>
              <th>Ticker</th>
              <th>Value</th>
            </tr>
          </thead>
          <tbody>
            {stockList}
          </tbody>
        </Table>
      </Container>
    </div>
  );
};

export default StockList;
