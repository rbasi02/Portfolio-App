import React, { useState } from 'react';
import { Container, Button, Form, FormGroup, Label, Input, InputGroup, InputGroupText, Modal, ModalHeader, ModalBody, ModalFooter, Table, FormText } from 'reactstrap';
import StepWizard from 'react-step-wizard';
import AppNavbar from './AppNavbar';
import { useCookies } from 'react-cookie';
import { suggestStocks } from './GetSuggestedStocks';


const CreatePortfolio = () => {

  const [investmentAmount, setInvestmentAmount] = useState('');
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
          <Step2 investmentAmount={investmentAmount} setInvestmentAmount={setInvestmentAmount} portfolio={portfolio} setPortfolio={setPortfolio} />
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

const Step2 = ({ investmentAmount, setInvestmentAmount, portfolio, setPortfolio, ...props }) => {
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
      {selectedOption === 'ai' && <Step2AI investmentAmount={investmentAmount} setInvestmentAmount={setInvestmentAmount} portfolio={portfolio} setPortfolio={setPortfolio} nextStep={props.nextStep} />}
      {selectedOption === 'manual' && <Step2Manual investmentAmount={investmentAmount} setInvestmentAmount={setInvestmentAmount} portfolio={portfolio} setPortfolio={setPortfolio} nextStep={props.nextStep} />}
    </div>
  );
};

function Step2AI({ investmentAmount, setInvestmentAmount, portfolio, setPortfolio, ...props }) {

  const [inputWords, setInputWords] = useState('');
  const [amount, setAmount] = useState(5);
  const [suggestedStocks, setSuggestedStocks] = useState([]);
  const [cookies] = useCookies(['XSRF-TOKEN']);
  const [loading, setLoading] = useState(false);


  //AI FEATURES
  const handleInputChange = (e) => {
    setInputWords(e.target.value);
  };

  const handleGenerateStocks = () => {
    fetchSuggestedStocks(inputWords);
  };



  const fetchSuggestedStocks = async (words) => {
    setLoading(true);
    try {
      const suggestedStocksResponse = await suggestStocks(words, amount);
      const updatedSuggestedStocks = [...suggestedStocksResponse.formattedStocks];
      getQuantities(updatedSuggestedStocks, investmentAmount);

    } catch (error) {
      window.alert('Error. Please try again later.');
      console.error(error);
      setLoading(false);
    }
  };

  const getQuantities = async (stockMap, spend) => {
    setLoading(true);
    try {
      const data = { stockMap, spend }; 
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
        setLoading(false);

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
    return <p>Loading...</p>;
  }

  return (
    <div>
      <h4>Portfolio Generation</h4>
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
            Results will be omitted if stock price is below $5
          </FormText>
        </FormGroup>
        <Button color="primary" disabled={!inputWords || amount < 5 || amount > 20} onClick={handleGenerateStocks}>Generate Stocks</Button>
      </Form>
      <h5 className="mt-4">Suggested Stocks:</h5>
      <Table>
        <thead>
          <tr>
            <th>Ticker</th>
            <th>Price</th>
            <th>Quantity</th>
          </tr>
        </thead>
        <tbody>
          {suggestedStocks.map((stock, index) => (
            <tr key={index}>
              <td>{`${stock.symbol} - ${stock.name}`}</td>
              <td>${stock.price.toFixed(2)}</td>
              <td>{stock.quantity}</td>
            </tr>
          ))}
        </tbody>
      </Table>
      <Button onClick={generatePortfolioAI}>Generate Portfolio</Button>
    </div>
  );
}

function Step2Manual({ investmentAmount, setInvestmentAmount, portfolio, setPortfolio, ...props }) {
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