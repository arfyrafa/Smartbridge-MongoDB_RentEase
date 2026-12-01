import { useState, useEffect, useCallback } from 'react';
import {
  Container,
  Tabs,
  Tab,
  Modal,
  Button,
  Form,
  Badge,
  Table,
  Spinner,
  Alert,
  Row,
  Col,
} from 'react-bootstrap';
import api, { getImageUrl } from '../../../api/axios';
import { useAuth } from '../../../context/AuthContext';
import { useCurrency } from '../../../context/CurrencyContext';
import AllPropertiesCards from '../../../components/AllPropertiesCards';
import ConfirmDialog from '../../../components/ConfirmDialog';
import { showSuccess, showError } from '../../common/Toast';

const STATUS_BADGE = {
  pending: 'warning',
  booked: 'success',
  cancelled: 'secondary',
};

const RenterHome = () => {
  const { user } = useAuth();
  const { formatPrice } = useCurrency();
  const [activeTab, setActiveTab] = useState('properties');

  // Property detail & booking modal
  const [selectedProperty, setSelectedProperty] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [bookingForm, setBookingForm] = useState({
    userName: user?.name || '',
    phone: user?.phone || '',
  });
  const [bookingSubmitting, setBookingSubmitting] = useState(false);

  // Booking history
  const [bookings, setBookings] = useState([]);
  const [bookingsLoading, setBookingsLoading] = useState(false);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelLoading, setCancelLoading] = useState(false);

  const fetchBookings = useCallback(async () => {
    setBookingsLoading(true);
    try {
      const res = await api.get('/user/bookings');
      setBookings(res.data.data || []);
    } catch (err) {
      showError(err.response?.data?.message || 'Failed to load booking history');
    } finally {
      setBookingsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (activeTab === 'bookings') {
      fetchBookings();
    }
  }, [activeTab, fetchBookings]);

  const handleOpenProperty = async (prop) => {
    setDetailLoading(true);
    setSelectedProperty(prop);
    setBookingForm({
      userName: user?.name || '',
      phone: user?.phone || '',
    });
    try {
      const res = await api.get(`/properties/${prop._id}`);
      setSelectedProperty(res.data.data);
    } catch (err) {
      showError(err.response?.data?.message || 'Failed to load property details');
    } finally {
      setDetailLoading(false);
    }
  };

  const handleSubmitBooking = async (e) => {
    e.preventDefault();
    if (!selectedProperty) return;

    setBookingSubmitting(true);
    try {
      const res = await api.post('/user/bookings', {
        propertyId: selectedProperty._id,
        userName: bookingForm.userName.trim(),
        phone: bookingForm.phone.trim(),
      });
      showSuccess(res.data.message || 'Booking request submitted');
      setSelectedProperty(null);
      fetchBookings();
    } catch (err) {
      showError(err.response?.data?.message || 'Failed to submit booking');
    } finally {
      setBookingSubmitting(false);
    }
  };

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;
    setCancelLoading(true);
    try {
      const res = await api.patch(`/user/bookings/${cancelTarget._id}/cancel`);
      showSuccess(res.data.message || 'Booking cancelled');
      setCancelTarget(null);
      fetchBookings();
    } catch (err) {
      showError(err.response?.data?.message || 'Failed to cancel booking');
    } finally {
      setCancelLoading(false);
    }
  };

  return (
    <Container className="py-4">
      <div className="mb-4">
        <h2 className="fw-bold mb-1">Renter Dashboard</h2>
        <p className="text-secondary mb-0">
          Browse available properties, view owner contacts, and track your booking requests.
        </p>
      </div>

      <Tabs
        activeKey={activeTab}
        onSelect={(k) => setActiveTab(k || 'properties')}
        className="mb-4"
      >
        <Tab eventKey="properties" title="All Properties">
          <AllPropertiesCards
            isAuthenticated
            userType="renter"
            onSelectProperty={handleOpenProperty}
          />
        </Tab>

        <Tab eventKey="bookings" title="Booking History">
          {bookingsLoading ? (
            <div className="text-center py-5">
              <Spinner animation="border" variant="info" />
            </div>
          ) : bookings.length === 0 ? (
            <Alert variant="secondary" className="bg-dark text-light border-secondary">
              You have not made any booking requests yet.
            </Alert>
          ) : (
            <div className="table-responsive re-surface p-3">
              <Table variant="dark" hover responsive className="mb-0 align-middle">
                <thead>
                  <tr>
                    <th>Property</th>
                    <th>Type</th>
                    <th>Price</th>
                    <th>Owner Contact</th>
                    <th>Status</th>
                    <th>Requested On</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.map((b) => (
                    <tr key={b._id}>
                      <td>{b.propertyId?.propertyAddress || 'Property removed'}</td>
                      <td className="text-capitalize">
                        {b.propertyId
                          ? `${b.propertyId.propertyType} (${b.propertyId.propertyAdType})`
                          : '-'}
                      </td>
                      <td>
                        {b.propertyId ? formatPrice(b.propertyId.propertyAmt) : '-'}
                      </td>
                      <td>{b.propertyId?.ownerContact || '-'}</td>
                      <td>
                        <Badge
                          bg={STATUS_BADGE[b.bookingStatus] || 'secondary'}
                          text={b.bookingStatus === 'pending' ? 'dark' : undefined}
                          className="text-uppercase"
                        >
                          {b.bookingStatus}
                        </Badge>
                      </td>
                      <td>{new Date(b.createdAt).toLocaleDateString()}</td>
                      <td>
                        {b.bookingStatus === 'pending' ? (
                          <Button
                            variant="outline-danger"
                            size="sm"
                            onClick={() => setCancelTarget(b)}
                          >
                            Cancel
                          </Button>
                        ) : (
                          <span className="text-secondary small">-</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          )}
        </Tab>
      </Tabs>

      <Modal
        show={Boolean(selectedProperty)}
        onHide={() => setSelectedProperty(null)}
        size="lg"
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title className="fs-5">Property Details &amp; Booking</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {detailLoading || !selectedProperty ? (
            <div className="text-center py-4">
              <Spinner animation="border" variant="info" />
            </div>
          ) : (
            <>
              {selectedProperty.propertyImages?.length > 0 && (
                <Row className="g-2 mb-3">
                  {selectedProperty.propertyImages.map((img) => (
                    <Col key={img} xs={6} md={4}>
                      <img
                        src={getImageUrl(img)}
                        alt={selectedProperty.propertyAddress}
                        className="img-fluid rounded border border-secondary"
                        style={{ height: '130px', width: '100%', objectFit: 'cover' }}
                      />
                    </Col>
                  ))}
                </Row>
              )}

              <div className="mb-3">
                <h5 className="fw-bold mb-1">{selectedProperty.propertyAddress}</h5>
                <div className="d-flex flex-wrap gap-2 mb-2">
                  <Badge bg="info" text="dark" className="text-uppercase">
                    {selectedProperty.propertyAdType}
                  </Badge>
                  <Badge bg="secondary" className="text-capitalize">
                    {selectedProperty.propertyType}
                  </Badge>
                  <Badge bg={selectedProperty.isAvailable ? 'success' : 'danger'}>
                    {selectedProperty.isAvailable ? 'Available' : 'Not Available'}
                  </Badge>
                </div>
                <p className="fs-5 fw-bold text-info mb-1">
                  {formatPrice(selectedProperty.propertyAmt)}
                  {selectedProperty.propertyAdType === 'rent' ? ' / month' : ''}
                </p>
                {selectedProperty.additionalInfo && (
                  <p className="text-secondary small mb-2">{selectedProperty.additionalInfo}</p>
                )}
                <div className="p-2 rounded border border-secondary bg-dark small">
                  <div>
                    <strong>Owner:</strong> {selectedProperty.ownerName}
                  </div>
                  <div>
                    <strong>Owner Contact:</strong>{' '}
                    {selectedProperty.ownerContact || 'Available after login'}
                  </div>
                </div>
              </div>

              {selectedProperty.isAvailable ? (
                <Form onSubmit={handleSubmitBooking} className="border-top border-secondary pt-3">
                  <h6 className="fw-semibold mb-3">Send Booking Request</h6>
                  <Row className="g-3">
                    <Col xs={12} md={6}>
                      <Form.Group controlId="book-userName">
                        <Form.Label>Your Name</Form.Label>
                        <Form.Control
                          type="text"
                          value={bookingForm.userName}
                          onChange={(e) =>
                            setBookingForm((prev) => ({ ...prev, userName: e.target.value }))
                          }
                          required
                        />
                      </Form.Group>
                    </Col>
                    <Col xs={12} md={6}>
                      <Form.Group controlId="book-phone">
                        <Form.Label>Your Phone Number</Form.Label>
                        <Form.Control
                          type="text"
                          placeholder="e.g. +91 98765 43210"
                          value={bookingForm.phone}
                          onChange={(e) =>
                            setBookingForm((prev) => ({ ...prev, phone: e.target.value }))
                          }
                          required
                        />
                      </Form.Group>
                    </Col>
                  </Row>
                  <div className="d-flex justify-content-end gap-2 mt-3">
                    <Button variant="secondary" onClick={() => setSelectedProperty(null)}>
                      Close
                    </Button>
                    <Button
                      type="submit"
                      variant="info"
                      className="text-dark fw-semibold"
                      disabled={bookingSubmitting}
                    >
                      {bookingSubmitting ? 'Submitting...' : 'Confirm Booking Request'}
                    </Button>
                  </div>
                </Form>
              ) : (
                <Alert variant="warning" className="mb-0">
                  This property is currently marked as unavailable.
                </Alert>
              )}
            </>
          )}
        </Modal.Body>
      </Modal>

      <ConfirmDialog
        show={Boolean(cancelTarget)}
        title="Cancel Booking"
        message="Are you sure you want to cancel this pending booking request?"
        confirmText="Yes, Cancel Booking"
        loading={cancelLoading}
        onConfirm={handleConfirmCancel}
        onCancel={() => setCancelTarget(null)}
      />
    </Container>
  );
};

export default RenterHome;
