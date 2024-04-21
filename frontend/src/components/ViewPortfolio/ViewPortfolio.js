import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { PieChart, Pie, Tooltip, Cell } from 'recharts';
import { useCookies } from 'react-cookie';
import { aggregateAndSortData } from '../FormatForGraph';
import { Chart } from 'react-google-charts';
import { Container, Card, CardText, CardBody, CardTitle, Spinner, Modal, ModalHeader, ModalBody, ModalFooter, Button, FormGroup, Label, Input, Row, Col, CardHeader, CardFooter } from 'reactstrap';
import { faEdit, faArrowUp, faArrowDown } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import './ViewPortfolio.css';


const ViewPortfolio = () => {
  const [portfolio, setPortfolio] = useState(null);
  const [totalValue, setTotalValue] = useState(0);
  const [loading, setLoading] = useState(true);
  const { id } = useParams();
  const [cookies] = useCookies(['XSRF-TOKEN']);
  const [historicalData, setHistoricalData] = useState(null);
  const [prices, setPrices] = useState({});
  const navigate = useNavigate();




  useEffect(() => {
    fetchStockData();
  }, [id]);

  const fetchStockData = async () => {
    try {
      fetch(`/api/portfolio/${id}`)
        .then(response => {
          if (!response.ok) {
            throw new Error('Failed to fetch portfolio');
          }
          return response.json();
        })
        .then(data => {
          setPortfolio(data);
          getStockPrices(Object.keys(data.stockMap));
          createQuantityArray(data);
        })
        .catch(error => {
          console.error('Error fetching portfolio:', error);
        });
    }
    catch (error) {
      console.error(error);
    }
    finally {
      setLoading(false)
    }

  }
  const createQuantityArray = (data) => {
    console.log(data);
    const stocksWithQuantities = Object.entries(data.stockMap).map(([ticker, quantity]) => ({
      ticker,
      quantity
    }));

    // Define the URL of your FastAPI endpoint
    const url = '/api/historical';

    // Define the request options
    const options = {
      method: 'POST',
      headers: {
        'X-XSRF-TOKEN': cookies['XSRF-TOKEN'],
        'Accept': 'application/json',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(stocksWithQuantities) // Remove the extra object wrapper
    };

    // Send the POST request to your FastAPI backend
    fetch(url, options)
      .then(response => {
        if (!response.ok) {
          throw new Error('Network response was not ok');
        }
        return response.json();
      })
      .then(data => {
        // Handle the response from the backend if needed
        console.log('Response from backend:', data);
        setHistoricalData(data);
      })
      .catch(error => {
        // Handle errors if any
        console.error('Error:', error);
      });
  }


  const getStockPrices = async (tickers) => {
    setLoading(true);
    const tickersString = tickers.join(',');
    fetch(`/api/prices/${tickersString}`)
      .then(response => {
        if (!response.ok) {
          throw new Error('Failed to fetch stock prices');
        }
        return response.json();
      })
      .then(data => {
        setPrices(data);
        setLoading(false);
      })
      .catch(error => {
        console.error('Error fetching stock prices:', error);
        setLoading(false);
      });

  };

  const handleCardClick = (ticker) => {
    navigate(`/stock/${ticker}`);
  }


  if (!historicalData || !portfolio) {
    return (
      <Container className="mt-4">
        <h2 className="mb-3">Loading Portfolio</h2>
        <Spinner>Loading...</Spinner>
      </Container>
    )
  }

  const percentageChange = ((portfolio.currentValue - portfolio.initialValue) / portfolio.initialValue) * 100;
  const icon = percentageChange >= 0 ? faArrowUp : faArrowDown;
  const iconColor = percentageChange >= 0 ? 'green' : 'red';

  return (
    <div>
      <Container className='view-stock-container'>
        <div className='d-flex justify-content-between align-items-center mb-3'>
          <h1>{portfolio.name}</h1>
          <div className="text-center">
            <h1>${portfolio.currentValue.toFixed(2)}</h1> {icon && <FontAwesomeIcon icon={icon} className="change-icon" />}
            <span className={`change-percentage ${percentageChange >= 0 ? 'positive' : 'negative'}`}>{percentageChange.toFixed(2)}% since creation.</span>
          </div>
          <Button size='lg' color='primary' tag={Link} to={`/portfolios/${id}`}>
          <FontAwesomeIcon icon={faEdit} className="mr-2" /> Edit
        </Button>
        </div>
        
        <div>
          <Row>
            {Object.entries(portfolio.stockMap).map(([ticker, quantity]) => (
              <Col key={ticker} xs="12" md="4">
                <Card className='stock-card' onClick={() => handleCardClick(ticker)}>
                  <CardHeader className="d-flex justify-content-between align-items-center">
                    <h3 className="card-title">{ticker}</h3>
                    <h4>
                      {((quantity * prices[ticker]) / portfolio.currentValue * 100).toFixed(2)}%
                    </h4>
                  </CardHeader>
                  <CardBody>
                    <h4>
                      ${prices[ticker].toFixed(2)} per share
                    </h4>
                  </CardBody>
                  <CardFooter className="d-flex justify-content-between align-items-center">
                    <h4>
                      x{quantity}
                    </h4>
                    <h4>
                      Holdings: ${(prices[ticker] * quantity).toFixed(2)}
                    </h4>
                  </CardFooter>
                </Card>
              </Col>
            ))}
          </Row>
        </div>
        <hr/>

        <div className="historical-data">
          <h2>Historical Performance of Portfolio</h2>
          <Chart
            width={'100%'}
            height={'400px'}
            chartType="LineChart"
            loader={<div>Loading Chart</div>}
            data={[
              ['Month', 'Average Price (USD)'],
              ...aggregateAndSortData(historicalData)
            ]}
            options={{
              chart: {
                title: 'Stock Price',
              },
              hAxis: {
                title: 'Month',
              },
              vAxis: {
                title: 'Average Price (USD)',
              },
            }}
            rootProps={{ 'data-testid': '1' }}
          />
        </div>
        <br></br>

        <div className="portfolio-info">

          <div className="change-info">

          </div>
        </div>


      </Container>
    </div>
  );
};

export default ViewPortfolio;
