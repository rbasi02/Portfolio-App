import React, { useState } from 'react';
import AppNavbar from './AppNavbar';
import { Container, Form, FormGroup, Input, Label, ListGroup, ListGroupItem, Button, Table } from 'reactstrap';
import { suggestStocks } from './GetSuggestedStocks';
import { useCookies } from 'react-cookie';
import { Link, useNavigate, useParams } from 'react-router-dom';






const NewPortfolio = () => {
  const [inputWords, setInputWords] = useState('');
  const [suggestedStocks, setSuggestedStocks] = useState([]);
  const [selectedStocks, setSelectedStocks] = useState([]);
  const [cookies] = useCookies(['XSRF-TOKEN']);
  const navigate = useNavigate();

  const initialFormState = {
    name: '',
    stockMap: {},
    value: 0
  };
  const [portfolio, setPortfolio] = useState(initialFormState);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setPortfolio({ ...portfolio, [name]: value });
  };

  const handleInputChange = (e) => {
    setInputWords(e.target.value);
  };

  const handleGenerateStocks = () => {
    fetchSuggestedStocks(inputWords);
  };

  const fetchSuggestedStocks = async (words) => {
    try {
      const suggestedStocksResponse = await suggestStocks(words);
      setSuggestedStocks(suggestedStocksResponse.formattedStocks);
    } catch (error) {
      console.error(error);
    }
  };

  const handleCheckboxChange = (id) => {
    const index = selectedStocks.indexOf(id);
    if (index === -1) {
      setSelectedStocks([...selectedStocks, id]);
    } else {
      setSelectedStocks(selectedStocks.filter(stockId => stockId !== id));
    }
  };

  const handleCreatePortfolio = async () => {
    const stockMap = {};
    selectedStocks.forEach(stockId => {
      const selectedStock = suggestedStocks.find(stock => stock.id === stockId);
      if (selectedStock) {
        stockMap[selectedStock.symbol] = selectedStock.quantity;
      }
    });

    setPortfolio({
      ...portfolio,
      name: portfolio.name, 
      stockMap: portfolio.stockMap,
      value: portfolio.value 
    });

    console.log('Creating portfolio with selected stocks:', suggestedStocks);
    console.log(stockMap)

    await fetch(`/api/portfolio`, {
      method: 'POST',
      headers: {
        'X-XSRF-TOKEN': cookies['XSRF-TOKEN'],
        'Accept': 'application/json',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        name: portfolio.name,
        stockMap: stockMap,
        value: 0
      }),
      credentials: 'include'
    });
    navigate('/portfolios');
  };



  return (
    <div>
      <AppNavbar />
      <Container>
        <h3>New Portfolio</h3>
        <Form>
          <FormGroup>
            <Label for="inputWords">Enter words separated by spaces</Label>
            <Input
              type="text"
              name="inputWords"
              id="inputWords"
              value={inputWords}
              onChange={handleInputChange}
              placeholder="Tech, green, automotive"
            />
          </FormGroup>
          <Button color="primary" onClick={handleGenerateStocks}>Generate Stocks</Button>
        </Form>
        <h5 className="mt-4">Suggested Stocks:</h5>
        <Table>
          <thead>
            <tr>
              <th>Ticker</th>
              <th>Price</th>
              <th>Quantity</th>
              <th>Selected</th>
            </tr>
          </thead>
          <tbody>
            {suggestedStocks.map((stock, index) => (
              <tr key={index}>
                <td>{`${stock.symbol} - ${stock.name}`}</td>
                <td>{stock.price}</td>
                <td>{stock.quantity}</td>
                <td><input
                  type="checkbox"
                  id={`stock_${stock.id}`}
                  checked={selectedStocks.includes(stock.id)}
                  onChange={() => handleCheckboxChange(stock.id)}
                /></td>
              </tr>
            ))}
          </tbody>
        </Table>
        <Label for="inputWords">Portfolio Name</Label>
        <Input
          type="text"
          name="name"
          id="name"
          value={portfolio.name}
          onChange={handleChange}
          autoComplete="name"
        />
        <Button color="primary" className="mt-3" onClick={handleCreatePortfolio}>Create Portfolio</Button>
      </Container>
    </div>
  );
};

export default NewPortfolio;
