import React, { useState, useEffect } from 'react';
import { Card, CardBody, CardText, Container } from 'reactstrap';
import { Link } from 'react-router-dom';

const SelectPortfolio = () => {
  const [portfolios, setPortfolios] = useState([]);

  useEffect(() => {
    fetchPortfolios();
  }, []);

  const fetchPortfolios = async () => {
    try {
      const response = await fetch('/api/portfolios');
      if (!response.ok) {
        throw new Error('Failed to fetch portfolios');
      }
      const data = await response.json();
      setPortfolios(data);
    } catch (error) {
      console.error(error);
      window.alert('Error. Please try again later.');
    }
  };

  return (
    <Container className="mt-4">
      <h2 className="mb-3">Select Portfolio</h2>
      {portfolios.map(portfolio => (
        <Card key={portfolio.id} className="mb-3">
          <CardBody>
            <Link to={`/view/${portfolio.id}`}>
              <h5 className="card-title">{portfolio.name}</h5>
            </Link>
            <CardText>
              {Object.keys(portfolio.stockMap).map((stockSymbol, index) => (
                <span key={index}>
                  {stockSymbol}
                  {index < Object.keys(portfolio.stockMap).length - 1 ? ', ' : ''}
                </span>
              ))}
            </CardText>
          </CardBody>
        </Card>
      ))}
    </Container>
  );
};

export default SelectPortfolio;