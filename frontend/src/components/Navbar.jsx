import { Container, Nav, Navbar as BsNavbar, Button, Badge } from 'react-bootstrap';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth, getHomeRouteForRole } from '../context/AuthContext';
import { useCurrency } from '../context/CurrencyContext';

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const { currency, changeCurrency } = useCurrency();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const dashboardPath = user ? getHomeRouteForRole(user.type) : '/';

  return (
    <BsNavbar variant="dark" expand="lg" className="re-navbar sticky-top">
      <Container>
        <BsNavbar.Brand as={Link} to="/" className="d-flex align-items-center gap-2">
          <span className="re-brand-icon" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="M3 10.5L12 3l9 7.5" />
              <path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5" />
            </svg>
          </span>
          <span className="re-brand-text fs-4">RentEase</span>
        </BsNavbar.Brand>

        <BsNavbar.Toggle aria-controls="rentease-navbar-nav" />
        <BsNavbar.Collapse id="rentease-navbar-nav">
          <Nav className="me-auto gap-1 mt-2 mt-lg-0 ms-lg-3">
            {isAuthenticated && user && (
              <Nav.Link
                as={Link}
                to={dashboardPath}
                className={`re-nav-link ${location.pathname === dashboardPath ? 'active' : ''}`}
              >
                Dashboard
              </Nav.Link>
            )}
          </Nav>

          <Nav className="align-items-lg-center gap-2 mt-3 mt-lg-0">
            <div className="re-currency-pill" role="group" aria-label="Currency selector">
              <Button
                size="sm"
                variant={currency === 'IDR' ? 'info' : 'link'}
                className={`re-currency-btn text-decoration-none ${
                  currency === 'IDR' ? 'text-dark fw-semibold' : 'text-secondary'
                }`}
                onClick={() => changeCurrency('IDR')}
              >
                IDR (Rp)
              </Button>
              <Button
                size="sm"
                variant={currency === 'USD' ? 'info' : 'link'}
                className={`re-currency-btn text-decoration-none ${
                  currency === 'USD' ? 'text-dark fw-semibold' : 'text-secondary'
                }`}
                onClick={() => changeCurrency('USD')}
              >
                USD ($)
              </Button>
            </div>

            {isAuthenticated && user ? (
              <div className="d-flex flex-wrap align-items-center gap-2 ms-lg-2">
                <div className="d-flex align-items-center gap-2 px-2 py-1 rounded-pill border border-secondary bg-dark bg-opacity-50">
                  <span
                    className="rounded-circle bg-info text-dark fw-bold d-inline-flex align-items-center justify-content-center"
                    style={{ width: '24px', height: '24px', fontSize: '0.75rem' }}
                  >
                    {user.name?.charAt(0).toUpperCase() || 'U'}
                  </span>
                  <span className="text-light small fw-medium">{user.name}</span>
                  <Badge bg="info" text="dark" className="text-uppercase rounded-pill">
                    {user.type}
                  </Badge>
                </div>
                <Button
                  variant="outline-danger"
                  size="sm"
                  className="rounded-pill px-3"
                  onClick={handleLogout}
                >
                  Logout
                </Button>
              </div>
            ) : (
              <div className="d-flex align-items-center gap-2 ms-lg-2">
                <Button
                  as={Link}
                  to="/login"
                  variant="outline-light"
                  size="sm"
                  className="rounded-pill px-3"
                >
                  Login
                </Button>
                <Button
                  as={Link}
                  to="/register"
                  size="sm"
                  className="re-glass-btn rounded-pill px-3 py-1"
                >
                  Register
                </Button>
              </div>
            )}
          </Nav>
        </BsNavbar.Collapse>
      </Container>
    </BsNavbar>
  );
};

export default Navbar;
