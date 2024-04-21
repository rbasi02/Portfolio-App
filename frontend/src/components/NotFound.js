import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from 'reactstrap'; 

const NotFound = () => (
  <div className="d-flex justify-content-center align-items-center">
    <div className="text-center">
      <p>Page does not exist.</p>
      <Link to="/">
        <Button color="primary">Go to Homepage</Button>
      </Link>
    </div>
  </div>
);

NotFound.propTypes = {};

NotFound.defaultProps = {};

export default NotFound;
