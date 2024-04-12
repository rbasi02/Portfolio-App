import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Container, Card, CardText, CardBody, CardTitle, Spinner } from 'reactstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faAngleDown, faAngleUp } from '@fortawesome/free-solid-svg-icons';
import './ViewStock.css';
import AppNavbar from '../AppNavbar';

const ViewStock = () => {
    const { ticker } = useParams();
    const [stockData, setStockData] = useState(null);
    const [showFullDescription, setShowFullDescription] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (ticker) {
            fetchStockData();
        }
    }, [ticker]);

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
        } finally {
            setLoading(false);

        }
    };
    const toggleDescription = () => {
        setShowFullDescription(!showFullDescription);
    };

    if (loading) {
        return (
            <div>
                <AppNavbar />
                <Container className="view-stock-container">
                    <div className="stock-info">

                        <img className="stock-icon" />
                        <h1 className="company-name">Loading...</h1>
                    </div>
                    <Spinner>Loading...</Spinner>
                </Container>
            </div>
        )
    }

    return (
        <div>
            <AppNavbar />
            <Container className="view-stock-container">
                {stockData && stockData.profile && stockData.profile.length > 0 ? (
                    <div>
                        <div className="stock-info">
                            {stockData.profile[0].image && (
                                <img className="stock-icon" src={stockData.profile[0].image} alt={stockData.profile[0].companyName} />
                            )}
                            <h1 className="company-name">{stockData.profile[0].companyName}</h1>
                        </div>
                        <br />
                        <Card className="stock-card">
                            <CardBody>
                                <CardTitle className="stock-price">Price: ${stockData.profile[0].price.toFixed(2)}</CardTitle>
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
        </div>
    );
};

export default ViewStock;
