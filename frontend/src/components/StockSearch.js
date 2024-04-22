// import React, { useEffect, useState } from 'react';
// import { Button, ButtonGroup, Container, Input, Label, Table } from 'reactstrap';
// import AppNavbar from './AppNavbar';
// import { Link, useLocation } from 'react-router-dom';

// const StockSearch = () => {
//   const location = useLocation();
//   const [exchange, setExchange] = useState("LSE"); 
//   const [stocks, setStocks] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const [searchQuery, setSearchQuery] = useState('hello');

//   useEffect(() => {
//     setLoading(true);
//     fetch(`/api/search/${searchQuery}`)
//       .then(response => response.json())
//       .then(data => {
//         console.log(data);
//         setStocks(data);
//         setLoading(false);
//       })
//   }, [searchQuery]);


//   const handleSearchChange = (event) => {
//     setSearchQuery(event.target.value);
//   };

//   const handleExchangeChange = (selectedExchange) => {
//     setExchange(selectedExchange);
//   };

//   // const filteredStocks = stocks.filter(stock =>
//   //   stock && stock.name && stock.name.toLowerCase().includes(searchQuery.toLowerCase())
//   // );

//   if (loading) {
//     return <p>Loading...</p>;
//   }

//   const stockList = stocks.map(stock => {
//     return (
//       <tr key={stock.symbol}>
//           <td style={{ whiteSpace: 'nowrap' }}>
//               <Link to={`/stock/${stock.symbol}`}>
//                   {stock.name}
//               </Link>
//           </td>
//           <td style={{ whiteSpace: 'nowrap' }}>
//               {exchange == "LSE" ? `£` : `$`}
              
//               {stock.price.toFixed(2)}
//           </td>
//       </tr>
//     );
//   });

//   return (
//     <div>
//       <AppNavbar/>
//       <Container fluid>
//         <h3>Stocks</h3>
//         <div>
//           <ButtonGroup>
//             <Button color="primary" active={exchange === 'LSE'} onClick={() => handleExchangeChange('LSE')}>LSE</Button>
//             <Button color="primary" active={exchange === 'NYSE'} onClick={() => handleExchangeChange('NYSE')}>NYSE</Button>
//             <Button color="primary" active={exchange === 'NASDAQ'} onClick={() => handleExchangeChange('NASDAQ')}>NASDAQ</Button>
//           </ButtonGroup>
//         </div>
//         <br></br>
//         <Input
//           type="text"
//           placeholder="Search by name..."
//           value={searchQuery}
//           onChange={handleSearchChange}
//           className="mb-3"
//         />
//         <Table className="mt-4">
//           <thead>
//           <tr>
//             <th>Name</th>
//             <th>Value</th>
//           </tr>
//           </thead>
//           <tbody>
//           {stockList}
//           </tbody>
//         </Table>
//       </Container>
//     </div>
//   );
// };

// export default StockSearch;
