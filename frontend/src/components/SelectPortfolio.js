import React, { useState, useEffect } from 'react';
import { Card, CardBody, CardHeader, CardText, Container, Button, Spinner, CardFooter } from 'reactstrap';
import { useNavigate, Link } from 'react-router-dom';
import { useCookies } from 'react-cookie';

const SelectPortfolio = () => {
  const [loading, setLoading] = useState(false);
  const [portfolios, setPortfolios] = useState([]);
  const navigate = useNavigate();
  const [cookies] = useCookies(['XSRF-TOKEN']);

  const handleCardClick = (id) => {
    navigate(`/view/${id}`);
  };

  const handleEditClick = (id) => {
    navigate(`/portfolios/${id}`); // Navigate to the edit page for the specific portfolio
  };

  const handleDeleteClick = async (id) => {
    try {
      await fetch(`/api/portfolio/${id}`, {
        method: 'DELETE',
        headers: {
          'X-XSRF-TOKEN': cookies['XSRF-TOKEN'],
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        },
        credentials: 'include'
      });
      fetchPortfolios(); // Fetch portfolios again after successful deletion
    } catch (error) {
      console.error('Error deleting portfolio:', error);
      window.alert('Error deleting portfolio. Please try again later.');
    }
  };

  useEffect(() => {
    setLoading(true);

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
      console.error('Error fetching portfolios:', error);
      window.alert('Error fetching portfolios. Please try again later.');
    }
    setLoading(false);
  };
  if (loading) {
    return (
      <Container className="mt-4">
      <h2 className="mb-3">Select Portfolio</h2>
      <Spinner>Loading...</Spinner>
    </Container>
    )
  }

  return (
    <Container className="mt-4">
      <div className="float-end">
          <Button color="success" tag={Link} to="/portfolios/new">Add Portfolio</Button>
        </div>
      <h2 className="mb-3">Select Portfolio</h2>
      {portfolios.length === 0 ? (
        <div>
          <p>No portfolios found. Click the button below to create a portfolio.</p>
          <Button color="primary" onClick={() => navigate('/createportfolio')}>Create Portfolio</Button>
        </div>
      ) : (
        portfolios.map(portfolio => (
          <Card key={portfolio.id} className="mb-3 clickable-card">
            <CardHeader className="d-flex justify-content-between align-items-center">
              <h3 className="card-title">{portfolio.name}</h3>
              <div className='d-flex justify-content-between'>
                <Button onClick={() => handleCardClick(portfolio.id)}>View</Button>
                <Button color='primary' className='mx-2' onClick={() => handleEditClick(portfolio.id)}>Edit</Button>
                <Button color='danger' onClick={() => handleDeleteClick(portfolio.id)}>Delete</Button>
              </div>
            </CardHeader>
            <CardBody className="d-flex justify-content-between align-items-center">
              <div>
                <CardText>
                  <p>Stocks: </p>
                  {Object.keys(portfolio.stockMap).map((stockSymbol, index) => (
                    <span key={index}>
                      <b>
                        {stockSymbol}
                        {index < Object.keys(portfolio.stockMap).length - 1 ? ', ' : ''}
                      </b>
                    </span>
                  ))}
                </CardText>
              </div>
              <h1>${portfolio.currentValue.toFixed(2)}</h1>
            </CardBody>
          </Card>
        ))
      )}
    </Container>
  );
};

export default SelectPortfolio;
