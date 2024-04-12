import React, { useEffect, useState } from 'react';
import { Container, Button, ButtonGroup, Form, FormGroup, Label, Input, InputGroup, InputGroupText, Modal, ModalHeader, ModalBody, ModalFooter, Table, FormText, Spinner } from 'reactstrap';
import StepWizard from 'react-step-wizard';
import AppNavbar from './AppNavbar';
import { useCookies } from 'react-cookie';
import { suggestStocks } from './GetSuggestedStocks';


const CreatePortfolio = () => {

  const [investmentAmount, setInvestmentAmount] = useState('');
  const [totalValue, setTotalValue] = useState(0);
  const initialFormState = {
    name: '',
    stockMap: {},
    value: 0
  };
  const [portfolio, setPortfolio] = useState(initialFormState);

  return (
    <div>
      <AppNavbar />
      <Container>
        <h3>Create New Portfolio</h3>
        <hr></hr>
        <StepWizard>
          <Step1 investmentAmount={investmentAmount} setInvestmentAmount={setInvestmentAmount} portfolio={portfolio} setPortfolio={setPortfolio} />
          <Step2 investmentAmount={investmentAmount} setInvestmentAmount={setInvestmentAmount} portfolio={portfolio} setPortfolio={setPortfolio} totalValue={totalValue} setTotalValue={setTotalValue} />
          <Step3 portfolio={portfolio} setPortfolio={setPortfolio} />
        </StepWizard>
      </Container>
    </div>
  );
};

const Step1 = ({ investmentAmount, setInvestmentAmount, ...props }) => {

  const handleNext = () => {
    props.nextStep();
  };

  return (
    <div>
      <h4>Investment Amount</h4>
      <Form>
        <FormGroup>
          <Label for="investmentAmount">Enter the amount you wish to invest in this portfolio:</Label>
          <InputGroup>
            <InputGroupText>
              $
            </InputGroupText>
            <Input
              type="number"
              name="investmentAmount"
              id="investmentAmount"
              value={investmentAmount}
              onChange={(e) => setInvestmentAmount(e.target.value)}
            />
          </InputGroup>
        </FormGroup>
      </Form>
      <Button disabled={!(investmentAmount >= 100)} color="primary" onClick={handleNext}>Next</Button>

    </div>
  );
};

const Step2 = ({ investmentAmount, setInvestmentAmount, portfolio, setPortfolio, totalValue, setTotalValue, ...props }) => {
  const [selectedOption, setSelectedOption] = useState('');
  const [modal, setModal] = useState(false);
  const toggle = () => setModal(!modal);


  const handleOptionSelect = (option) => {
    setSelectedOption(option);
  };

  return (
    <div>
      <h4>Choose how to generate this portfolio</h4>
      <p>Do you wish to input your own stocks or have the program generate a portfolio for you?</p>
      <Button color="primary" onClick={() => handleOptionSelect('ai')}>AI Generation</Button>
      {' '}
      <Button color="secondary" onClick={() => handleOptionSelect('manual')}>Manual Input</Button>
      {' '}
      <Button color="info" onClick={toggle}>Help</Button>
      <Modal isOpen={modal} toggle={toggle}>
        <ModalHeader toggle={toggle}>Help</ModalHeader>
        <ModalBody>
          AI generation uses an LLM to suggest stocks based on some things you are interested in,
          for example sports, technology, etc. Following this, the portfolio is analysed using modern
          portfolio theory to find the best possible stock allocation, picking a portfolio with optimal
          returns based on past performance.
          <hr></hr>
          Alternatively, you can enter in your own stock tickers and quantities.
        </ModalBody>
        <ModalFooter>
          <Button color="primary" onClick={toggle}>
            Close
          </Button>{' '}
        </ModalFooter>
      </Modal>
      {/* Conditionally render AI or Manual Input based on user's choice */}
      <hr></hr>
      {selectedOption === 'ai' && <Step2AI investmentAmount={investmentAmount} setInvestmentAmount={setInvestmentAmount} portfolio={portfolio} setPortfolio={setPortfolio} nextStep={props.nextStep} totalValue={totalValue} setTotalValue={setTotalValue} />}
      {selectedOption === 'manual' && <Step2Manual investmentAmount={investmentAmount} setInvestmentAmount={setInvestmentAmount} portfolio={portfolio} setPortfolio={setPortfolio} nextStep={props.nextStep} totalValue={totalValue} setTotalValue={setTotalValue} />}

    </div>
  );
};

function Step2AI({ investmentAmount, setInvestmentAmount, portfolio, setPortfolio, totalValue, setTotalValue, ...props }) {

  const [inputWords, setInputWords] = useState('');
  const [amount, setAmount] = useState(5);
  const [suggestedStocks, setSuggestedStocks] = useState([]);
  const [cookies] = useCookies(['XSRF-TOKEN']);
  const [loading, setLoading] = useState(false);
  const [risk, setRisk] = useState(2);

  useEffect(() => {
    console.log("RISK = " + risk);
  }, [risk]);

  const handleInputChange = (e) => {
    setInputWords(e.target.value);
  };

  const handleGenerateStocks = () => {
    fetchSuggestedStocks(inputWords);
  };

  const calculatePortfolioValue = (stocks) => {
    let totalValue = 0;

    stocks.forEach(stock => {
      totalValue += stock.price * stock.quantity;
      console.log(totalValue);
    });

    setTotalValue(totalValue);
    setLoading(false);
  };



  const fetchSuggestedStocks = async (words) => {
    setLoading(true);
    try {
      const suggestedStocksResponse = await suggestStocks(words, amount);
      const updatedSuggestedStocks = [...suggestedStocksResponse.formattedStocks];
      getQuantities(updatedSuggestedStocks, investmentAmount, risk);

    } catch (error) {
      window.alert('Error. Please try again later.');
      console.error(error);
      setLoading(false);
    }
  };

  const getQuantities = async (stockMap, spend, risk) => {
    setLoading(true);
    try {
      const data = { stockMap, spend, risk };
      const response = await fetch('/api/quantity', {
        method: 'POST',
        headers: {
          'X-XSRF-TOKEN': cookies['XSRF-TOKEN'],
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      if (response.ok) {
        const updatedStockMap = await response.json();
        console.log('Updated Stock Map:', updatedStockMap);
        setSuggestedStocks(updatedStockMap);
        calculatePortfolioValue(updatedStockMap);

      } else {
        console.error('Failed to send data');
        window.alert('Error. Please try again later.');
        setLoading(false);

      }
    } catch (error) {
      console.error('Error:', error);
      window.alert('Error. Please try again later.');
      setLoading(false);
    }
  }


  const generatePortfolioAI = () => {
    // Placeholder function for AI generation
    props.nextStep();
  };

  if (loading) {
    return <Spinner>Loading...</Spinner>;
  }

  return (
    <div>
      <h4>Portfolio Generation</h4>
      <Form>
        <FormGroup>
          <Label for="inputWords">Enter words separated by commas</Label>
          <Input
            type="text"
            name="inputWords"
            id="inputWords"
            value={inputWords}
            onChange={handleInputChange}
            placeholder="Tech, green, automotive"
          />
        </FormGroup>
        <FormGroup>
          <Label for="amount">Enter the amount of stocks to generate (minimum 5, maximum 20):</Label>
          <InputGroup>
            <Input
              type="number"
              name="amount"
              id="amount"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          </InputGroup>
          <FormText>
            Results may be omitted
          </FormText>


        </FormGroup>
        <FormGroup>
          <InputGroup>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <Label for="risklevel">Choose a risk level</Label>
              <ButtonGroup id='risklevel' className="mb-3">
                <Button color="danger" active={risk === 1} onClick={() => setRisk(1)}>Minimum Risk</Button>
                <Button color="danger" active={risk === 2} onClick={() => setRisk(2)}>Moderate Risk</Button>
                <Button color="danger" active={risk === 3} onClick={() => setRisk(3)}>Maximum Return</Button>
              </ButtonGroup>
            </div>
          </InputGroup>
          <FormText>
            {risk === 1 ? <p>Minimum risk creates a portfolio with low variance</p> : risk===2 ? <p>Moderate risk prioritises sharpe ratio</p> : <p>Maximum return creates a portfolio with the highest returns based on historical performance</p>}

          </FormText>
        </FormGroup>

        <Button color="primary" disabled={!inputWords || amount < 5 || amount > 20} onClick={handleGenerateStocks}>Generate Stocks</Button>
      </Form>
      <h5 className="mt-4">Suggested Stocks:</h5>
      <Table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Stock Price</th>
            <th>Number of Shares</th>
            <th>Percentage of Portfolio</th>
          </tr>
        </thead>
        <tbody>
          {suggestedStocks.map((stock, index) => (
            <tr key={index}>
              <td>{`${stock.symbol} - ${stock.name}`}</td>
              <td>${stock.price.toFixed(2)}</td>
              <td>{stock.quantity}</td>
              <td>{((stock.quantity * stock.price) / totalValue * 100).toFixed(2)}%</td>
            </tr>
          ))}
        </tbody>
      </Table>
      <div><b>Total Portfolio Value: ${totalValue.toFixed(2)}</b></div>
      <hr></hr>
      <Button onClick={generatePortfolioAI}>Generate Portfolio</Button>
    </div>
  );
}

function Step2Manual({ investmentAmount, setInvestmentAmount, portfolio, setPortfolio, totalValue, setTotalValue, ...props }) {
  const handleManualInput = () => {
    // Placeholder function to handle manual input
    props.nextStep();
  };

  return (
    <div>
      <h4>Input your own stocks</h4>
      <p>Add your own stocks here</p>
      {/* Implement form for manual input */}
      <Form>
        <FormGroup>
          <Label for="stockInput">Enter stock tickers:</Label>
          <Input type="text" name="stockInput" id="stockInput" />
        </FormGroup>
      </Form>
      <Button color="primary" onClick={handleManualInput}>Next</Button>
    </div>
  );
}

function Step3({ portfolio, setPortfolio, ...props }) {
  // Placeholder function to handle saving portfolio
  const handleSave = () => {
    // Perform actions to save portfolio object and send it to backend
  };

  const handleName = (event) => {
    const { name, value } = event.target;
    setPortfolio({ ...portfolio, [name]: value });
  };

  return (
    <div>
      <h4>Enter name</h4>
      <Form>
        <FormGroup>
          <Label for="name">Enter the name of this portfolio:</Label>
          <InputGroup>
            <Input
              type="text"
              name="name"
              id="name"
              value={portfolio.name}
              onChange={handleName}
              autoComplete="name"
            />
          </InputGroup>
        </FormGroup>
      </Form>
      <Button disabled={!portfolio.name} color="primary" onClick={handleSave}>Next</Button>
    </div>
  );
};


export default CreatePortfolio;