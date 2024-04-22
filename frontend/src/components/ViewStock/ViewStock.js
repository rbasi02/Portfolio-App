import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Container, Card, CardText, CardBody, CardTitle } from 'reactstrap';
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

        fetchStockData();

        return () => {};
    }, [ticker]);

    const toggleDescription = () => {
        setShowFullDescription(!showFullDescription);
    };

    return (
        <div>
            <AppNavbar />
            <Container className="view-stock-container">
                {!loading && stockData && stockData.profile && stockData.profile.length > 0 ? (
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
                                <CardTitle className="stock-price">Price: ${stockData.profile[0].price}</CardTitle>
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
                        <h2 className="news-heading">{stockData.news && stockData.news.results ? 'News' : ""}</h2>
                        {stockData.news && (stockData.news.results ? (
                            stockData.news.results.map(newsItem => (
                                <Card key={newsItem.id} className="news-card">
                                    <CardBody>
                                        <CardTitle className="news-title">{newsItem.title}</CardTitle>
                                        <CardText className="news-description">{newsItem.description}</CardText>
                                        <a className="news-link" href={newsItem.article_url}>Read more</a>
                                    </CardBody>
                                </Card>
                            ))
                        ) : (
                            <p>API rate limited.</p>
                        ))}
                    </div>
                ) : loading ? (
                    <p>Loading...</p>
                ) : <h1>No data for {ticker}</h1>}
            </Container>
        </div>
    );
};

export default ViewStock;
