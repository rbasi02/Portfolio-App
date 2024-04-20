import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Button, Container, Form, FormGroup, Input, Label, Table, Modal, ModalBody, ModalFooter, ModalHeader, Spinner } from 'reactstrap';
import { useCookies } from 'react-cookie';

const PortfolioEdit = () => {
  const initialFormState = {
    name: '',
    stockMap: {}
  };
  const [portfolio, setPortfolio] = useState(initialFormState);
  const [newStockTicker, setNewStockTicker] = useState('');
  const [newStockQuantity, setNewStockQuantity] = useState(1);
  const [newStockPrice, setNewStockPrice] = useState({});
  const [newStockName, setNewStockName] = useState("");
  const [newStockValid, setNewStockValid] = useState(false);
  const [totalValue, setTotalValue] = useState(0);
  const navigate = useNavigate();
  const { id } = useParams();
  const [cookies] = useCookies(['XSRF-TOKEN']);
  const [loading, setLoading] = useState(false);
  const [modal, setModal] = useState(false);
  const [saveEnabled, setSaveEnabled] = useState(false); // State to control the Save button


  const toggle = () => setModal(!modal);

  useEffect(() => {
    if (id !== 'new') {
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
        })
        .catch(error => {
          console.error('Error fetching portfolio:', error);
        });
    }
  }, [id, setPortfolio]);


  const calculatePortfolioValue = () => {
    let total = 0;
    for (const ticker in portfolio.stockMap) {
      if (newStockPrice[ticker]) {
        total += newStockPrice[ticker] * portfolio.stockMap[ticker];
      }
    }
    return total;
  };


  useEffect(() => {
    setTotalValue(calculatePortfolioValue());
  }, [newStockPrice, portfolio.stockMap]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setPortfolio({ ...portfolio, [name]: value });
  };

  const handleAddStock = () => {
    if (newStockQuantity) {
      const newStock = {
        [newStockTicker]: parseFloat(newStockQuantity)
      };
      setPortfolio({ ...portfolio, stockMap: { ...portfolio.stockMap, ...newStock } });
      setNewStockTicker('');
      setNewStockQuantity('');
      getStockPrices(Object.keys({ ...portfolio.stockMap, [newStockTicker]: parseFloat(newStockQuantity) }));
    }
  };

  const handleRemoveStock = (ticker) => {
    const updatedStocks = { ...portfolio.stockMap };
    delete updatedStocks[ticker];
    setPortfolio({ ...portfolio, stockMap: updatedStocks });
    getStockPrices(Object.keys(updatedStocks));

  };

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
        setNewStockPrice(data);
        setLoading(false);
      })
      .catch(error => {
        console.error('Error fetching stock prices:', error);
        setLoading(false);
      });

  };

  const getNewStockPrice = () => {
    setNewStockValid(false);
    if (newStockTicker) {
      setLoading(true);
      fetch(`/api/price/${newStockTicker}`)
        .then(response => {
          if (!response.ok) {
            throw new Error('Failed to fetch stock price');
          }
          return response.json();
        })
        .then(data => {
          if (data.name === null) {
            setNewStockName("No stock found.");
            setNewStockValid(false);
          } else {
            setNewStockName(data.name);
            setNewStockValid(true);
          }
          setNewStockPrice(parseFloat(data.price).toFixed(2));
          setLoading(false);
        })
        .catch(error => {
          console.error('Error fetching stock price:', error);
          setLoading(false);
        });
    } else {
      setNewStockName('');
      setNewStockPrice({});
      console.error("no ticker");
      setLoading(false);
    }
  };



  const handleSubmit = async (event) => {
    event.preventDefault();

    const method = id !== "new" ? 'PUT' : 'POST';
    const body = {
      name: portfolio.name,
      stockMap: portfolio.stockMap,
      currentValue: 0
    };
    if (method === 'POST') {
      body.initialValue = totalValue;
    }

    await fetch(`/api/portfolio${id !== "new" ? `/${id}` : ''}`, {
      method: method,
      headers: {
        'X-XSRF-TOKEN': cookies['XSRF-TOKEN'],
        'Accept': 'application/json',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(body),
      credentials: 'include'
    });

    setPortfolio(initialFormState);
    navigate('/portfolios');
  };

  // Update the Save button state
  useEffect(() => {
    const isPortfolioNotEmpty = Object.keys(portfolio.stockMap).length > 0;
    const isPortfolioNameNotEmpty = portfolio.name.trim() !== '';
    setSaveEnabled(isPortfolioNotEmpty && isPortfolioNameNotEmpty);
  }, [portfolio]);


  const title = <h2>{id !== "new" ? 'Edit Portfolio' : 'Add Portfolio'}</h2>;
  
  if (loading & modal === false) {
    return (
      <Container className="mt-4">
        <h2 className="mb-3">Loading Portfolio</h2>
        <Spinner>Loading...</Spinner>
      </Container>
    )
  }

  return (
    <div>
      <Container>
        {title}
        <Form onSubmit={handleSubmit}>
          <FormGroup>
            <Label for="name"><b>Name</b></Label>
            <Input
              type="text"
              name="name"
              id="name"
              value={portfolio.name}
              onChange={handleChange}
              placeholder='Portfolio Name'
            />
          </FormGroup>
          <Button color="primary" onClick={toggle}>
            Add Stock
          </Button>
          <hr />
          <Modal isOpen={modal} toggle={toggle}>
            <ModalHeader toggle={toggle}>Add a new stock</ModalHeader>
            {loading ? (
              <ModalBody className="d-flex justify-content-center align-items-center">
                <Spinner className=""></Spinner>
              </ModalBody>
            ) :
              (<ModalBody>
                <FormGroup>
                  <Label for="newStockTicker">Ticker</Label>
                  <Input
                    type="text"
                    name="newStockTicker"
                    id="newStockTicker"
                    value={newStockTicker}
                    onBlur={(e) => getNewStockPrice()}
                    onChange={(e) => setNewStockTicker(e.target.value.toUpperCase())}
                    placeholder='Ticker'
                  />
                </FormGroup>
                <FormGroup>
                  <Input
                    disabled
                    type="text"
                    name="newStockName"
                    id="newStockName"
                    value={newStockName}
                    placeholder='Stock Name'
                  />
                </FormGroup>
                <FormGroup>
                  <Input
                    disabled
                    type="number"
                    name="newStockPrice"
                    id="newStockPrice"
                    value={newStockPrice}
                    placeholder='Price'
                  />
                </FormGroup>
                <FormGroup>
                  <Label for="newStockQuantity">Quantity</Label>
                  <Input
                    type="number"
                    name="newStockQuantity"
                    id="newStockQuantity"
                    value={newStockQuantity}
                    onChange={(e) => setNewStockQuantity(e.target.value)}
                  />
                </FormGroup>
              </ModalBody>)
            }

            <ModalFooter>
              <Button color="primary" disabled={loading || !newStockValid || newStockQuantity <= 0} onClick={() => {
                handleAddStock();
                toggle();
              }}>Add Stock</Button>{' '}
              <Button color="secondary" disabled={loading || !newStockValid} onClick={() => window.open(`/stock/${newStockTicker}`)}>
                View Stock Information
              </Button>
              <Button color="danger" onClick={toggle}>
                Cancel
              </Button>

            </ModalFooter>
          </Modal>
          {/* Table rendering logic */}
          <Table>
            <thead>
              <tr>
                <th>Ticker</th>
                <th>Quantity</th>
                <th>Current Price</th>
                <th>Percentage of Portfolio</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(portfolio.stockMap).map(([ticker, quantity]) => (
                <tr key={ticker}>
                  <td>{ticker}</td>
                  <td>{quantity}</td>
                  <td>{newStockPrice[ticker] !== undefined ? '$' + newStockPrice[ticker].toFixed(2) : '-'}</td>
                  <td>{((quantity * newStockPrice[ticker]) / totalValue * 100).toFixed(2)}%</td>
                  <td>
                    <Button color="danger" onClick={() => handleRemoveStock(ticker)}>
                      Remove
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
          <div><b>Total Portfolio Value: ${totalValue.toFixed(2)}</b></div>
          < div > <b>Initial Value: ${portfolio.initialValue}</b></div>



          <hr></hr>
          <FormGroup>
            <Button disabled={!saveEnabled} color="primary" type="submit">
              Save
            </Button>{" "}
            <Button tag={Link} to="/portfolios">
              Cancel
            </Button>
          </FormGroup>
        </Form>
      </Container>
    </div >
  );
};

export default PortfolioEdit;
