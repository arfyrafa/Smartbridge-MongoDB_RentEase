import { Container, Carousel, Button, Badge } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { useAuth, getHomeRouteForRole } from '../../context/AuthContext';
import AllPropertiesCards from '../../components/AllPropertiesCards';

const SLIDES = [
  {
    src: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1400&q=80',
    tag: 'Direct From Verified Owners',
    title: 'Find Your Ideal Rental Home',
    subtitle: 'Transparent pricing, real-time availability, and zero middleman fees.',
  },
  {
    src: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1400&q=80',
    tag: 'Residential & Commercial',
    title: 'Spaces Built for Every Need',
    subtitle: 'Filter effortlessly by location, budget, property type, and availability.',
  },
  {
    src: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1400&q=80',
    tag: 'Fast Booking Workflow',
    title: 'Request & Track in Real Time',
    subtitle: 'Submit a booking request in seconds and monitor owner confirmation.',
  },
];

const Home = () => {
  const { isAuthenticated, user } = useAuth();

  return (
    <div>
      <div className="re-hero-wrap mb-5">
        <Carousel fade indicators controls>
          {SLIDES.map((slide) => (
            <Carousel.Item key={slide.title}>
              <img className="d-block w-100 re-hero-img" src={slide.src} alt={slide.title} />
              <div className="re-hero-overlay" />
              <Carousel.Caption className="pb-4 pb-md-5">
                <div className="re-hero-glass">
                  <Badge
                    bg="info"
                    text="dark"
                    className="rounded-pill px-3 py-1 mb-2 text-uppercase fw-semibold"
                  >
                    {slide.tag}
                  </Badge>
                  <h1 className="fw-bold display-6 mb-2">{slide.title}</h1>
                  <p className="text-light opacity-75 small fs-md-6 mb-3 d-none d-sm-block">
                    {slide.subtitle}
                  </p>
                  {isAuthenticated && user ? (
                    <Button
                      as={Link}
                      to={getHomeRouteForRole(user.type)}
                      className="re-glass-btn rounded-pill px-4"
                    >
                      Go to Dashboard
                    </Button>
                  ) : (
                    <div className="d-flex gap-2 justify-content-center flex-wrap">
                      <Button
                        as={Link}
                        to="/register"
                        className="re-glass-btn rounded-pill px-4"
                      >
                        Get Started Free
                      </Button>
                      <Button
                        as={Link}
                        to="/login"
                        variant="outline-light"
                        className="rounded-pill px-4"
                      >
                        Sign In
                      </Button>
                    </div>
                  )}
                </div>
              </Carousel.Caption>
            </Carousel.Item>
          ))}
        </Carousel>
      </div>

      <Container className="pb-5">
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-end mb-4 gap-2">
          <div>
            <span className="text-info text-uppercase small fw-semibold letter-spacing-1">
              Curated Listings
            </span>
            <h2 className="fw-bold mb-1">Available Properties</h2>
            <p className="text-secondary mb-0">
              Browse verified homes and commercial spaces. Log in as a renter to view owner contacts and book.
            </p>
          </div>
        </div>

        <AllPropertiesCards isAuthenticated={false} />
      </Container>
    </div>
  );
};

export default Home;
