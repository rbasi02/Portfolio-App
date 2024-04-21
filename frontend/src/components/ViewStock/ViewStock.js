import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Container, Card, CardText, CardBody, CardTitle, Spinner, Modal, ModalHeader, ModalBody, ModalFooter, Button, FormGroup, Label, Input } from 'reactstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faAngleDown, faAngleUp, faPlusCircle, faQuestionCircle } from '@fortawesome/free-solid-svg-icons';
import { Chart } from 'react-google-charts';
import './ViewStock.css';
import { aggregateAndSortData } from '../FormatForGraph';
import { useCookies } from 'react-cookie';

const ViewStock = () => {
    const { ticker } = useParams();
    const [stockData, setStockData] = useState(null);
    const [showFullDescription, setShowFullDescription] = useState(false);
    const [loading, setLoading] = useState(true);
    const [historicalData, setHistoricalData] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isHelpModalOpen, setIsHelpModalOpen] = useState(false);
    const [selectedPortfolio, setSelectedPortfolio] = useState(null);
    const [quantity, setQuantity] = useState(0);
    const [portfolios, setPortfolios] = useState([]);
    const [cookies] = useCookies(['XSRF-TOKEN']);
    const navigate = useNavigate();


    useEffect(() => {
        if (ticker) {
            const uppercaseTicker = ticker.toUpperCase()
            fetchStockData(uppercaseTicker);
            fetchPortfolios();
        }
    }, [ticker]);

    // Fetch stock data
    const fetchStockData = async (uppercaseTicker) => {
        try {
            const response = await fetch(`/api/stock/${uppercaseTicker}`);
            if (!response.ok) {
                window.alert('Error. Please try again later.');
                throw new Error('Failed to fetch stock data');
            }
            const data = await response.json();
            setStockData(data);
            console.log(data);
        } catch (error) {
            console.error(error);
            window.alert('Error. Please try again later.');
        }
        try {
            const response = await fetch(`/api/stocks/historical/${uppercaseTicker}`);
            if (!response.ok) {
                window.alert('Error. Please try again later.');
                throw new Error('Failed to fetch historical data');
            }
            const data = await response.json();
            setHistoricalData(data);
        } catch (error) {
            console.error(error);
            window.alert('Error. Please try again later.');
        } finally {
            setLoading(false);
        }
    };

    // Fetch portfoliosq for stock to be added to
    const fetchPortfolios = async () => {
        try {
            const response = await fetch('/api/portfolios');
            if (!response.ok) {
                window.alert('Error. Please try again later.');
                throw new Error('Failed to fetch portfolios');
            }
            const data = await response.json();
            setPortfolios(data);
        } catch (error) {
            console.error(error);
            window.alert('Error. Please try again later.');

        }
    };

    // Toggle description
    const toggleDescription = () => {
        setShowFullDescription(!showFullDescription);
    };

    // Handle add stock
    const handleAddStock = () => {
        setIsModalOpen(true);
    };

    // Handle modal toggle
    const handleModalToggle = () => {
        setIsModalOpen(!isModalOpen);
        setSelectedPortfolio(null);
        setQuantity(0);
    };

    const handleHelpModalToggle = () => {
        setIsHelpModalOpen(!isHelpModalOpen);
    };

    // Handle portfolio change
    const handlePortfolioChange = (event) => {
        setSelectedPortfolio(event.target.value);
    };

    // Handle quantity change
    const handleQuantityChange = (event) => {
        setQuantity(event.target.value);
    };

    // Handle submit
    const handleSubmit = async (uppercaseTicker) => {
        try {
            const response = await fetch(`/api/portfolio/${selectedPortfolio}/add?stockTicker=${uppercaseTicker}&stockQuantity=${quantity}`, {
                method: 'POST',
                headers: {
                    'X-XSRF-TOKEN': cookies['XSRF-TOKEN'],
                    'Accept': 'application/json',
                    'Content-Type': 'application/json'
                },
            });
            if (!response.ok) {
                throw new Error('Failed to add stock to portfolio');
            }
            // Assuming success, you may want to handle it accordingly
            window.alert('Stock added successfully to portfolio');
            handleModalToggle();
            navigate(`/view/${selectedPortfolio}`);
        } catch (error) {
            console.error(error);
            window.alert('Error adding stock to portfolio. Please try again later.');
        }
    };

    // Render loading spinner
    if (loading) {
        return (
            <Container className="mt-4">
                <h2 className="mb-3">Loading Stock</h2>
                <Spinner>Loading...</Spinner>
            </Container>
        )
    }

    // Render stock data
    return (
        <div>
            <Container className="view-stock-container">
                {stockData && stockData.profile && stockData.profile.length > 0 ? (
                    <div>
                        <div className="stock-info">
                            {stockData.profile[0].image && (
                                <img className="stock-icon" src={stockData.profile[0].image} alt={stockData.profile[0].companyName} />
                            )}
                            <h1 className="company-name">{stockData.profile[0].companyName}</h1>
                        </div>
                        <Button className="add-stock-btn" size='lg' color='primary' onClick={handleAddStock}>
                            <FontAwesomeIcon icon={faPlusCircle} className="mr-2" /> Add Stock to Portfolio
                        </Button>
                        <br />
                        <Card className="stock-card">
                            <CardBody>
                                <CardTitle className="h2 d-flex justify-content-between align-items-center">
                                    <b> ${stockData.profile[0].price.toFixed(2)} </b>
                                    {stockData.pbRatio && (
                                        <div>
                                            <span className='mx-1' style={{ color: stockData.pbRatio > 5 ? 'red' : stockData.pbRatio < 1 ? 'green' : 'orange' }}>
                                            P/B Ratio: {stockData.pbRatio.toFixed(2)}
                                            </span>  
                                            <FontAwesomeIcon onClick={handleHelpModalToggle} icon={faQuestionCircle}/>
                                          
                                        </div>
                                    )}

                                </CardTitle>
                                <CardText className="stock-description">
                                    <span className="toggle-description" onClick={toggleDescription}>
                                        {stockData.profile[0].description && (showFullDescription ? (
                                            <FontAwesomeIcon icon={faAngleUp} />
                                        ) : (
                                            <FontAwesomeIcon icon={faAngleDown} />
                                        ))}
                                    </span>
                                    {stockData.profile[0].description && (
                                        showFullDescription
                                            ? " " + stockData.profile[0].description
                                            : ` ${stockData.profile[0].description.slice(0, 150)}...`
                                    )}
                                </CardText>
                            </CardBody>
                        </Card>
                        {historicalData && (
                            <div className="historical-data">
                                <h2>Historical Performance</h2>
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
                        )}
                        <h2 className="news-heading">{stockData.news && stockData.news.results.length > 1 ? 'News' : "No stock news available"}</h2>
                        {stockData.news ? (
                            stockData.news.results.map(newsItem => (
                                <Card key={newsItem.id} className="news-card">
                                    <CardBody>
                                        <CardTitle className="news-title">{newsItem.title}</CardTitle>
                                        <CardText className="news-description">{newsItem.description}</CardText>
                                        <a className="news-link" href={newsItem.article_url}>Read more</a>
                                    </CardBody>
                                </Card>
                            ))
                        ) : <p>The news API is rate limited.</p>}
                        {stockData.news && stockData.news.results.length === 0 ? (
                            <p>There is no news to show for this stock.</p>
                        ) : null}
                    </div>
                ) : <h2>No data for {ticker}</h2>}
            </Container>
            <Modal isOpen={isModalOpen} toggle={handleModalToggle}>
                <ModalHeader toggle={handleModalToggle}>Add Stock</ModalHeader>
                <ModalBody>
                    <FormGroup>
                        <Label for="portfolioSelect">Select Portfolio</Label>
                        <Input type="select" name="portfolioSelect" id="portfolioSelect" value={selectedPortfolio} onChange={handlePortfolioChange}>
                            <option value="">Select a portfolio...</option>
                            {/* Map over portfolios to generate options */}
                            {portfolios.map(portfolio => (
                                <option key={portfolio.id} value={portfolio.id}>{portfolio.name}</option>
                            ))}
                        </Input>
                    </FormGroup>
                    <FormGroup>
                        <Label for="quantityInput">Quantity</Label>
                        <Input type="number" name="quantityInput" id="quantityInput" value={quantity} onChange={handleQuantityChange} />
                    </FormGroup>
                </ModalBody>
                <ModalFooter>
                    <Button color="primary" onClick={() => handleSubmit(ticker.toUpperCase())} disabled={quantity <= 0 || selectedPortfolio === ''}>Add</Button>
                    <Button color="secondary" onClick={handleModalToggle}>Cancel</Button>
                </ModalFooter>
            </Modal>
            {/* PB Help Modal */}
            <Modal isOpen={isHelpModalOpen} toggle={handleHelpModalToggle}>
                <ModalHeader toggle={handleHelpModalToggle}>Price to Book Ratio</ModalHeader>
                <ModalBody className='text-center'>
                    <p>
                    The price to book ratio is the ratio of a company's share price over its book value (the value of a company's assets). 
                    <br></br>
                    For more information click here:
                    </p>
                <Button tag={Link} to='https://www.investopedia.com/investing/using-price-to-book-ratio-evaluate-companies/' target="_blank">More information</Button>
                </ModalBody>
                <ModalFooter>
                    <Button color="primary" onClick={handleHelpModalToggle}>Hide</Button>
                </ModalFooter>
            </Modal>
        </div>
    );
};

export default ViewStock;




