import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Container, Card, CardText, CardBody, CardTitle, Spinner, Modal, ModalHeader, ModalBody, ModalFooter, Button, FormGroup, Label, Input } from 'reactstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faAngleDown, faAngleUp, faPlusCircle } from '@fortawesome/free-solid-svg-icons';
import { Chart } from 'react-google-charts';
import './ViewStock.css';

const ViewStock = () => {
    const { ticker } = useParams();
    const [stockData, setStockData] = useState(null);
    const [showFullDescription, setShowFullDescription] = useState(false);
    const [loading, setLoading] = useState(true);
    const [historicalData, setHistoricalData] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedPortfolio, setSelectedPortfolio] = useState('');
    const [quantity, setQuantity] = useState(0);
    const [portfolios, setPortfolios] = useState([]);

    useEffect(() => {
        if (ticker) {
            fetchStockData();
            fetchPortfolios();
        }
    }, [ticker]);

    // Fetch stock data
    const fetchStockData = async () => {
        try {
            const response = await fetch(`/api/stock/${ticker}`);
            if (!response.ok) {
                window.alert('Error. Please try again later.');
                throw new Error('Failed to fetch stock data');
            }
            const data = await response.json();
            setStockData(data);
        } catch (error) {
            console.error(error);
            window.alert('Error. Please try again later.');
        }
        try {
            const response = await fetch(`/api/stocks/historical/${ticker}`);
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

    // Fetch portfolios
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

    // Aggregate and sort data
    const aggregateAndSortData = (data) => {
        const monthlyAverages = [];
        const aggregatedData = {};
        for (const [date, price] of Object.entries(data)) {
            const month = date.substring(0, 7); // Extract year-month
            if (!aggregatedData[month]) {
                aggregatedData[month] = { sum: 0, count: 0 };
            }
            aggregatedData[month].sum += price;
            aggregatedData[month].count++;
        }
        for (const [month, { sum, count }] of Object.entries(aggregatedData)) {
            monthlyAverages.push({ date: month, averagePrice: (sum / count).toFixed(2) });
        }
        // Sort data by date
        monthlyAverages.sort((a, b) => (a.date > b.date ? 1 : -1));
        return monthlyAverages.map(({ date, averagePrice }) => [date, parseFloat(averagePrice)]);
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
        setSelectedPortfolio('');
        setQuantity(0);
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
    const handleSubmit = async () => {
        try {
            const response = await fetch(`/api/portfolio/${selectedPortfolio}/add?stockTicker=${ticker}&stockQuantity=${quantity}`, {
                method: 'POST'
            });
            if (!response.ok) {
                throw new Error('Failed to add stock to portfolio');
            }
            // Assuming success, you may want to handle it accordingly
            window.alert('Stock added successfully to portfolio');
            handleModalToggle(); // Close the modal after successful addition
        } catch (error) {
            console.error(error);
            window.alert('Error adding stock to portfolio. Please try again later.');
        }
    };

    // Render loading spinner
    if (loading) {
        return (
            <div>
                <Container className="view-stock-container">
                    <div>
                        <Spinner/>
                        <h1 className="company-name">Loading...</h1>
                    </div>
                </Container>
            </div>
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
                        <br/>
                        <Card className="stock-card">
                            <CardBody>
                                <CardTitle className="h2"><b> ${stockData.profile[0].price.toFixed(2)} </b></CardTitle>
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
                <Button color="primary" onClick={handleSubmit} disabled={quantity <= 0 || selectedPortfolio === ''}>Add</Button>
                    <Button color="secondary" onClick={handleModalToggle}>Cancel</Button>
                </ModalFooter>
            </Modal>
        </div>
    );
};

export default ViewStock;



