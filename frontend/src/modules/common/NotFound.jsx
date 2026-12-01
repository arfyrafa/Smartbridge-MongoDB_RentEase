import { Container, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';

const NotFound = () => (
  <Container className="py-5 text-center">
    <h1 className="display-1 fw-bold text-info">404</h1>
    <h2 className="mb-3">Page Not Found</h2>
    <p className="text-secondary mb-4">
      The page you are looking for does not exist or has been moved.
    </p>
    <Button as={Link} to="/" variant="info" className="text-dark fw-semibold">
      Back to Home
    </Button>
  </Container>
);

export default NotFound;
