import React, { useState, useEffect } from 'react';
import { Button, ButtonGroup, Container, Input, Table, Spinner } from 'reactstrap';
import { Link } from 'react-router-dom';

const StockSearch = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [exchange, setExchange] = useState('ALL');

  useEffect(() => {
    const handleKeyPress = (event) => {
      if (event.key === 'Enter') {
        handleSearch();
      }
    };

    document.addEventListener('keydown', handleKeyPress);

    return () => {
      document.removeEventListener('keydown', handleKeyPress);
    };
  }, []);

  const handleExchangeChange = (selectedExchange) => {
    setExchange(selectedExchange);
  };

  const handleSearch = async () => {
    if (searchQuery.trim() === '') {
      // If search query is empty, clear search results
      setSearchResults([]);
      return;
    }

    // Set loading state while fetching data
    setLoading(true);

    try {
      const response = await fetch(`/api/search/${searchQuery}/${exchange}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json'
        }
      });
      if (!response.ok) {
        throw new Error('Failed to fetch search results');
      }
      const data = await response.json();
      setSearchResults(data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container className="mt-4">
      <h2 className="mb-4">Stock Search</h2>
      <div className="d-flex mb-3">
        <Input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Enter stock symbol or company name"
          className="mr-2"
          style={{ flex: '1' }}
        />
        <Button color="primary" onClick={handleSearch} disabled={loading}>
          Search
        </Button>
      </div>
      <ButtonGroup className="mb-3">
        <Button color="primary" active={exchange === 'LSE'} onClick={() => handleExchangeChange('LSE')}>
          LSE
        </Button>
        <Button color="primary" active={exchange === 'NYSE'} onClick={() => handleExchangeChange('NYSE')}>
          NYSE
        </Button>
        <Button color="primary" active={exchange === 'NASDAQ'} onClick={() => handleExchangeChange('NASDAQ')}>
          NASDAQ
        </Button>
        <Button color="primary" active={exchange === 'ALL'} onClick={() => handleExchangeChange('ALL')}>
          All
        </Button>
      </ButtonGroup>
      <div>
        {loading ? (
          <Spinner color="primary" />
        ) : searchResults.length > 0 ? (
          <Table striped bordered hover>
            <thead>
              <tr>
                <th>Symbol</th>
                <th>Name</th>
              </tr>
            </thead>
            <tbody>
              {searchResults.map((result) => (
                <tr key={result.symbol}>
                  <td>
                    <Link to={`/stock/${result.symbol}`}>{result.symbol}</Link>
                  </td>
                  <td>{result.name}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        ) : (
          <p>No results found.</p>
        )}
      </div>
    </Container>
  );
};

export default StockSearch;
