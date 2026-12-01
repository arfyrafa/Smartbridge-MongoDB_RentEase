import { useState, useEffect, useCallback } from 'react';
import { Row, Col, Card, Badge, Button, Form, Spinner, Alert } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import api, { getImageUrl } from '../api/axios';
import { useCurrency } from '../context/CurrencyContext';
import { showError } from '../modules/common/Toast';
import Pagination from './Pagination';

const PLACEHOLDER_IMG =
  'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=800&q=80';

const AllPropertiesCards = ({ isAuthenticated = false, userType = null, onSelectProperty }) => {
  const { formatPrice } = useCurrency();
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const [filters, setFilters] = useState({
    search: '',
    adType: '',
    propertyType: '',
    minPrice: '',
    maxPrice: '',
    available: '',
    sort: 'newest',
  });

  const [appliedFilters, setAppliedFilters] = useState(filters);

  const fetchProperties = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        page,
        limit: 12,
        sort: appliedFilters.sort || 'newest',
      };
      if (appliedFilters.search.trim()) params.search = appliedFilters.search.trim();
      if (appliedFilters.adType) params.adType = appliedFilters.adType;
      if (appliedFilters.propertyType) params.propertyType = appliedFilters.propertyType;
      if (appliedFilters.minPrice !== '') params.minPrice = appliedFilters.minPrice;
      if (appliedFilters.maxPrice !== '') params.maxPrice = appliedFilters.maxPrice;
      if (appliedFilters.available !== '') params.available = appliedFilters.available;

      const res = await api.get('/properties', { params });
      setProperties(res.data.data.properties || []);
      setTotalPages(res.data.data.pagination?.totalPages || 1);
      setTotal(res.data.data.pagination?.total || 0);
    } catch (err) {
      showError(err.response?.data?.message || 'Failed to load properties');
    } finally {
      setLoading(false);
    }
  }, [page, appliedFilters]);

  useEffect(() => {
    fetchProperties();
  }, [fetchProperties]);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const handleApplyFilters = (e) => {
    e.preventDefault();
    setPage(1);
    setAppliedFilters(filters);
  };

  const handleResetFilters = () => {
    const empty = {
      search: '',
      adType: '',
      propertyType: '',
      minPrice: '',
      maxPrice: '',
      available: '',
      sort: 'newest',
    };
    setFilters(empty);
    setPage(1);
    setAppliedFilters(empty);
  };

  return (
    <div>
      <Form onSubmit={handleApplyFilters} className="re-surface p-3 mb-4">
        <Row className="g-2 align-items-end">
          <Col xs={12} md={4} lg={3}>
            <Form.Label htmlFor="filter-search" className="small text-secondary mb-1">
              Search Address / Location
            </Form.Label>
            <Form.Control
              id="filter-search"
              name="search"
              type="text"
              placeholder="e.g. MG Road, Indiranagar..."
              value={filters.search}
              onChange={handleFilterChange}
            />
          </Col>
          <Col xs={6} md={2}>
            <Form.Label htmlFor="filter-adType" className="small text-secondary mb-1">
              Ad Type
            </Form.Label>
            <Form.Select
              id="filter-adType"
              name="adType"
              value={filters.adType}
              onChange={handleFilterChange}
            >
              <option value="">All</option>
              <option value="rent">Rent</option>
              <option value="sale">Sale</option>
            </Form.Select>
          </Col>
          <Col xs={6} md={2}>
            <Form.Label htmlFor="filter-propertyType" className="small text-secondary mb-1">
              Property Type
            </Form.Label>
            <Form.Select
              id="filter-propertyType"
              name="propertyType"
              value={filters.propertyType}
              onChange={handleFilterChange}
            >
              <option value="">All</option>
              <option value="residential">Residential</option>
              <option value="commercial">Commercial</option>
            </Form.Select>
          </Col>
          <Col xs={6} md={2} lg={1}>
            <Form.Label htmlFor="filter-minPrice" className="small text-secondary mb-1">
              Min Price
            </Form.Label>
            <Form.Control
              id="filter-minPrice"
              name="minPrice"
              type="number"
              min="0"
              placeholder="0"
              value={filters.minPrice}
              onChange={handleFilterChange}
            />
          </Col>
          <Col xs={6} md={2} lg={1}>
            <Form.Label htmlFor="filter-maxPrice" className="small text-secondary mb-1">
              Max Price
            </Form.Label>
            <Form.Control
              id="filter-maxPrice"
              name="maxPrice"
              type="number"
              min="0"
              placeholder="Any"
              value={filters.maxPrice}
              onChange={handleFilterChange}
            />
          </Col>
          <Col xs={6} md={3} lg={1}>
            <Form.Label htmlFor="filter-available" className="small text-secondary mb-1">
              Status
            </Form.Label>
            <Form.Select
              id="filter-available"
              name="available"
              value={filters.available}
              onChange={handleFilterChange}
            >
              <option value="">All</option>
              <option value="true">Available</option>
              <option value="false">Unavailable</option>
            </Form.Select>
          </Col>
          <Col xs={6} md={3} lg={2}>
            <Form.Label htmlFor="filter-sort" className="small text-secondary mb-1">
              Sort By
            </Form.Label>
            <Form.Select
              id="filter-sort"
              name="sort"
              value={filters.sort}
              onChange={handleFilterChange}
            >
              <option value="newest">Newest</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </Form.Select>
          </Col>
          <Col xs={12} className="d-flex gap-2 justify-content-end mt-2">
            <Button variant="outline-secondary" size="sm" type="button" onClick={handleResetFilters}>
              Reset
            </Button>
            <Button variant="info" size="sm" type="submit" className="text-dark fw-semibold">
              Apply Filters
            </Button>
          </Col>
        </Row>
      </Form>

      <div className="d-flex justify-content-between align-items-center mb-3">
        <span className="text-secondary small">
          Showing {properties.length} of {total} properties
        </span>
      </div>

      {loading ? (
        <div className="text-center py-5">
          <Spinner animation="border" variant="info" />
          <p className="text-secondary mt-2 mb-0">Loading properties...</p>
        </div>
      ) : properties.length === 0 ? (
        <Alert variant="secondary" className="bg-dark text-light border-secondary text-center py-4">
          No properties match your search criteria. Try adjusting the filters.
        </Alert>
      ) : (
        <Row className="g-4">
          {properties.map((prop) => {
            const imgSrc =
              prop.propertyImages && prop.propertyImages.length > 0
                ? getImageUrl(prop.propertyImages[0])
                : PLACEHOLDER_IMG;

            return (
              <Col key={prop._id} xs={12} sm={6} lg={4}>
                <Card className="re-card h-100">
                  <div className="position-relative">
                    <Card.Img
                      variant="top"
                      src={imgSrc}
                      alt={prop.propertyAddress}
                      className="re-property-img"
                      onError={(e) => {
                        e.currentTarget.src = PLACEHOLDER_IMG;
                      }}
                    />
                    <Badge
                      bg={prop.isAvailable ? 'success' : 'danger'}
                      className="position-absolute top-0 end-0 m-2"
                    >
                      {prop.isAvailable ? 'Available' : 'Not Available'}
                    </Badge>
                    <Badge
                      bg="info"
                      text="dark"
                      className="position-absolute top-0 start-0 m-2 text-uppercase"
                    >
                      {prop.propertyAdType}
                    </Badge>
                  </div>
                  <Card.Body className="d-flex flex-column">
                    <div className="d-flex justify-content-between align-items-start mb-2">
                      <Badge bg="secondary" className="text-capitalize">
                        {prop.propertyType}
                      </Badge>
                      <span className="fw-bold text-info fs-5">
                        {formatPrice(prop.propertyAmt)}
                        {prop.propertyAdType === 'rent' ? '/mo' : ''}
                      </span>
                    </div>
                    <Card.Title className="fs-6 mb-2">{prop.propertyAddress}</Card.Title>
                    {prop.additionalInfo && (
                      <Card.Text className="text-secondary small flex-grow-1">
                        {prop.additionalInfo.length > 90
                          ? `${prop.additionalInfo.slice(0, 90)}...`
                          : prop.additionalInfo}
                      </Card.Text>
                    )}
                    <div className="mt-auto pt-2 border-top border-secondary d-flex justify-content-between align-items-center">
                      <small className="text-secondary">Owner: {prop.ownerName}</small>
                      {!isAuthenticated ? (
                        <Button as={Link} to="/login" variant="outline-info" size="sm">
                          Login to see details
                        </Button>
                      ) : (
                        <Button
                          variant={prop.isAvailable ? 'info' : 'secondary'}
                          size="sm"
                          className={prop.isAvailable ? 'text-dark fw-semibold' : ''}
                          disabled={!prop.isAvailable && userType === 'renter'}
                          onClick={() => onSelectProperty && onSelectProperty(prop)}
                        >
                          {prop.isAvailable ? 'Get Info / Book' : 'Not Available'}
                        </Button>
                      )}
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            );
          })}
        </Row>
      )}

      <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
    </div>
  );
};

export default AllPropertiesCards;
