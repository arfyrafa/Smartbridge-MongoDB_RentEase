import { useState, useEffect, useCallback } from 'react';
import {
  Container,
  Tabs,
  Tab,
  Alert,
  Form,
  Button,
  Row,
  Col,
  Table,
  Badge,
  Spinner,
  Modal,
} from 'react-bootstrap';
import api from '../../../api/axios';
import { useAuth } from '../../../context/AuthContext';
import { useCurrency } from '../../../context/CurrencyContext';
import ConfirmDialog from '../../../components/ConfirmDialog';
import { showSuccess, showError } from '../../common/Toast';

const INITIAL_PROP_FORM = {
  propertyType: 'residential',
  propertyAdType: 'rent',
  propertyAddress: '',
  ownerContact: '',
  propertyAmt: '',
  additionalInfo: '',
};

const OwnerHome = () => {
  const { user, refreshUser } = useAuth();
  const { formatPrice } = useCurrency();
  const [activeTab, setActiveTab] = useState('properties');

  const [properties, setProperties] = useState([]);
  const [propsLoading, setPropsLoading] = useState(true);

  const [bookings, setBookings] = useState([]);
  const [bookingsLoading, setBookingsLoading] = useState(false);

  // Add property state
  const [addForm, setAddForm] = useState(INITIAL_PROP_FORM);
  const [addFiles, setAddFiles] = useState([]);
  const [addSubmitting, setAddSubmitting] = useState(false);

  // Edit property modal
  const [editTarget, setEditTarget] = useState(null);
  const [editForm, setEditForm] = useState(INITIAL_PROP_FORM);
  const [editFiles, setEditFiles] = useState([]);
  const [editSubmitting, setEditSubmitting] = useState(false);

  // Delete property confirm
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const isGranted = Boolean(user?.granted);

  const fetchProperties = useCallback(async () => {
    setPropsLoading(true);
    try {
      const res = await api.get('/owner/properties');
      setProperties(res.data.data || []);
    } catch (err) {
      showError(err.response?.data?.message || 'Failed to load your properties');
    } finally {
      setPropsLoading(false);
    }
  }, []);

  const fetchBookings = useCallback(async () => {
    setBookingsLoading(true);
    try {
      const res = await api.get('/owner/bookings');
      setBookings(res.data.data || []);
    } catch (err) {
      showError(err.response?.data?.message || 'Failed to load bookings');
    } finally {
      setBookingsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
    fetchProperties();
  }, [refreshUser, fetchProperties]);

  useEffect(() => {
    if (activeTab === 'bookings') {
      fetchBookings();
    }
  }, [activeTab, fetchBookings]);

  const handleAddProperty = async (e) => {
    e.preventDefault();
    if (!isGranted) {
      showError('Your owner account is pending admin approval.');
      return;
    }
    if (addFiles.length === 0) {
      showError('Please select at least one property image (JPG, PNG, or WEBP)');
      return;
    }

    const formData = new FormData();
    Object.entries(addForm).forEach(([key, val]) => formData.append(key, val));
    Array.from(addFiles).forEach((file) => formData.append('propertyImages', file));

    setAddSubmitting(true);
    try {
      const res = await api.post('/owner/properties', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      showSuccess(res.data.message || 'Property added successfully');
      setAddForm(INITIAL_PROP_FORM);
      setAddFiles([]);
      setActiveTab('properties');
      fetchProperties();
    } catch (err) {
      showError(err.response?.data?.message || 'Failed to add property');
    } finally {
      setAddSubmitting(false);
    }
  };

  const openEditModal = (prop) => {
    setEditTarget(prop);
    setEditForm({
      propertyType: prop.propertyType,
      propertyAdType: prop.propertyAdType,
      propertyAddress: prop.propertyAddress,
      ownerContact: prop.ownerContact,
      propertyAmt: String(prop.propertyAmt),
      additionalInfo: prop.additionalInfo || '',
    });
    setEditFiles([]);
  };

  const handleUpdateProperty = async (e) => {
    e.preventDefault();
    if (!editTarget) return;

    const formData = new FormData();
    Object.entries(editForm).forEach(([key, val]) => formData.append(key, val));
    if (editFiles.length > 0) {
      Array.from(editFiles).forEach((file) => formData.append('propertyImages', file));
    }

    setEditSubmitting(true);
    try {
      const res = await api.put(`/owner/properties/${editTarget._id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      showSuccess(res.data.message || 'Property updated');
      setEditTarget(null);
      fetchProperties();
    } catch (err) {
      showError(err.response?.data?.message || 'Failed to update property');
    } finally {
      setEditSubmitting(false);
    }
  };

  const handleToggleAvailability = async (prop) => {
    try {
      const res = await api.patch(`/owner/properties/${prop._id}/availability`, {
        isAvailable: !prop.isAvailable,
      });
      showSuccess(res.data.message);
      fetchProperties();
    } catch (err) {
      showError(err.response?.data?.message || 'Failed to toggle availability');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleteLoading(true);
    try {
      const res = await api.delete(`/owner/properties/${deleteTarget._id}`);
      showSuccess(res.data.message || 'Property deleted');
      setDeleteTarget(null);
      fetchProperties();
    } catch (err) {
      showError(err.response?.data?.message || 'Failed to delete property');
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleBookingStatus = async (bookingId, bookingStatus) => {
    try {
      const res = await api.patch(`/owner/bookings/${bookingId}/status`, { bookingStatus });
      showSuccess(res.data.message);
      fetchBookings();
      fetchProperties();
    } catch (err) {
      showError(err.response?.data?.message || 'Failed to update booking status');
    }
  };

  return (
    <Container className="py-4">
      <div className="mb-3">
        <h2 className="fw-bold mb-1">Owner Dashboard</h2>
        <p className="text-secondary mb-0">Manage your property listings and renter booking requests.</p>
      </div>

      {!isGranted && (
        <Alert variant="warning" className="mb-4">
          <strong>Pending Admin Approval:</strong> Your owner account has not been granted by an
          admin yet. You cannot add, edit, or manage properties until approved.
        </Alert>
      )}

      <Tabs
        activeKey={activeTab}
        onSelect={(k) => setActiveTab(k || 'properties')}
        className="mb-4"
      >
        <Tab eventKey="properties" title="All Properties">
          {propsLoading ? (
            <div className="text-center py-5">
              <Spinner animation="border" variant="info" />
            </div>
          ) : properties.length === 0 ? (
            <Alert variant="secondary" className="bg-dark text-light border-secondary">
              You have no properties listed yet.
            </Alert>
          ) : (
            <div className="table-responsive re-surface p-3">
              <Table variant="dark" hover responsive className="mb-0 align-middle">
                <thead>
                  <tr>
                    <th>Address</th>
                    <th>Type</th>
                    <th>Ad Type</th>
                    <th>Price</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {properties.map((p) => (
                    <tr key={p._id}>
                      <td>{p.propertyAddress}</td>
                      <td className="text-capitalize">{p.propertyType}</td>
                      <td className="text-uppercase">{p.propertyAdType}</td>
                      <td>{formatPrice(p.propertyAmt)}</td>
                      <td>
                        <Badge bg={p.isAvailable ? 'success' : 'danger'}>
                          {p.isAvailable ? 'Available' : 'Unavailable'}
                        </Badge>
                      </td>
                      <td>
                        <div className="d-flex flex-wrap gap-2">
                          <Button
                            size="sm"
                            variant="outline-info"
                            disabled={!isGranted}
                            onClick={() => openEditModal(p)}
                          >
                            Edit
                          </Button>
                          <Button
                            size="sm"
                            variant="outline-warning"
                            disabled={!isGranted}
                            onClick={() => handleToggleAvailability(p)}
                          >
                            {p.isAvailable ? 'Mark Unavailable' : 'Mark Available'}
                          </Button>
                          <Button
                            size="sm"
                            variant="outline-danger"
                            disabled={!isGranted}
                            onClick={() => setDeleteTarget(p)}
                          >
                            Delete
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          )}
        </Tab>

        <Tab eventKey="add" title="Add Property">
          <div className="re-surface p-4">
            <Form onSubmit={handleAddProperty}>
              <Row className="g-3">
                <Col xs={12} md={6}>
                  <Form.Group controlId="add-propertyType">
                    <Form.Label>Property Type</Form.Label>
                    <Form.Select
                      value={addForm.propertyType}
                      onChange={(e) => setAddForm((p) => ({ ...p, propertyType: e.target.value }))}
                      disabled={!isGranted}
                    >
                      <option value="residential">Residential</option>
                      <option value="commercial">Commercial</option>
                    </Form.Select>
                  </Form.Group>
                </Col>
                <Col xs={12} md={6}>
                  <Form.Group controlId="add-propertyAdType">
                    <Form.Label>Ad Type</Form.Label>
                    <Form.Select
                      value={addForm.propertyAdType}
                      onChange={(e) =>
                        setAddForm((p) => ({ ...p, propertyAdType: e.target.value }))
                      }
                      disabled={!isGranted}
                    >
                      <option value="rent">Rent</option>
                      <option value="sale">Sale</option>
                    </Form.Select>
                  </Form.Group>
                </Col>
                <Col xs={12}>
                  <Form.Group controlId="add-propertyAddress">
                    <Form.Label>Full Property Address</Form.Label>
                    <Form.Control
                      type="text"
                      placeholder="123 MG Road, Bengaluru"
                      value={addForm.propertyAddress}
                      onChange={(e) =>
                        setAddForm((p) => ({ ...p, propertyAddress: e.target.value }))
                      }
                      disabled={!isGranted}
                      required
                    />
                  </Form.Group>
                </Col>
                <Col xs={12} md={6}>
                  <Form.Group controlId="add-ownerContact">
                    <Form.Label>Owner Contact Number</Form.Label>
                    <Form.Control
                      type="text"
                      placeholder="+91 98765 43210"
                      value={addForm.ownerContact}
                      onChange={(e) =>
                        setAddForm((p) => ({ ...p, ownerContact: e.target.value }))
                      }
                      disabled={!isGranted}
                      required
                    />
                  </Form.Group>
                </Col>
                <Col xs={12} md={6}>
                  <Form.Group controlId="add-propertyAmt">
                    <Form.Label>Price / Monthly Rent</Form.Label>
                    <Form.Control
                      type="number"
                      min="0"
                      placeholder="15000"
                      value={addForm.propertyAmt}
                      onChange={(e) => setAddForm((p) => ({ ...p, propertyAmt: e.target.value }))}
                      disabled={!isGranted}
                      required
                    />
                  </Form.Group>
                </Col>
                <Col xs={12}>
                  <Form.Group controlId="add-propertyImages">
                    <Form.Label>Property Images (JPG/PNG/WEBP, max 2 MB each)</Form.Label>
                    <Form.Control
                      type="file"
                      multiple
                      accept="image/jpeg,image/png,image/webp"
                      onChange={(e) => setAddFiles(e.target.files)}
                      disabled={!isGranted}
                      required
                    />
                  </Form.Group>
                </Col>
                <Col xs={12}>
                  <Form.Group controlId="add-additionalInfo">
                    <Form.Label>Additional Information</Form.Label>
                    <Form.Control
                      as="textarea"
                      rows={3}
                      placeholder="2 BHK, semi-furnished, parking available..."
                      value={addForm.additionalInfo}
                      onChange={(e) =>
                        setAddForm((p) => ({ ...p, additionalInfo: e.target.value }))
                      }
                      disabled={!isGranted}
                    />
                  </Form.Group>
                </Col>
              </Row>
              <div className="mt-4 d-flex justify-content-end">
                <Button
                  type="submit"
                  variant="info"
                  className="text-dark fw-semibold"
                  disabled={!isGranted || addSubmitting}
                >
                  {addSubmitting ? 'Uploading...' : 'Add Property'}
                </Button>
              </div>
            </Form>
          </div>
        </Tab>

        <Tab eventKey="bookings" title="All Bookings">
          {bookingsLoading ? (
            <div className="text-center py-5">
              <Spinner animation="border" variant="info" />
            </div>
          ) : bookings.length === 0 ? (
            <Alert variant="secondary" className="bg-dark text-light border-secondary">
              No booking requests received yet.
            </Alert>
          ) : (
            <div className="table-responsive re-surface p-3">
              <Table variant="dark" hover responsive className="mb-0 align-middle">
                <thead>
                  <tr>
                    <th>Property</th>
                    <th>Renter</th>
                    <th>Phone</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.map((b) => (
                    <tr key={b._id}>
                      <td>{b.propertyId?.propertyAddress || 'Property removed'}</td>
                      <td>{b.userName}</td>
                      <td>{b.phone}</td>
                      <td>
                        <Badge
                          bg={
                            b.bookingStatus === 'booked'
                              ? 'success'
                              : b.bookingStatus === 'pending'
                                ? 'warning'
                                : 'secondary'
                          }
                          text={b.bookingStatus === 'pending' ? 'dark' : undefined}
                          className="text-uppercase"
                        >
                          {b.bookingStatus}
                        </Badge>
                      </td>
                      <td>
                        <div className="d-flex flex-wrap gap-2">
                          <Button
                            size="sm"
                            variant="outline-success"
                            disabled={!isGranted || b.bookingStatus === 'booked'}
                            onClick={() => handleBookingStatus(b._id, 'booked')}
                          >
                            Mark Booked
                          </Button>
                          <Button
                            size="sm"
                            variant="outline-warning"
                            disabled={!isGranted || b.bookingStatus === 'pending'}
                            onClick={() => handleBookingStatus(b._id, 'pending')}
                          >
                            Mark Pending
                          </Button>
                          <Button
                            size="sm"
                            variant="outline-danger"
                            disabled={!isGranted || b.bookingStatus === 'cancelled'}
                            onClick={() => handleBookingStatus(b._id, 'cancelled')}
                          >
                            Cancel
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          )}
        </Tab>
      </Tabs>

      <Modal show={Boolean(editTarget)} onHide={() => setEditTarget(null)} centered>
        <Modal.Header closeButton>
          <Modal.Title className="fs-5">Edit Property</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleUpdateProperty}>
            <Form.Group className="mb-2" controlId="edit-propertyType">
              <Form.Label>Property Type</Form.Label>
              <Form.Select
                value={editForm.propertyType}
                onChange={(e) => setEditForm((p) => ({ ...p, propertyType: e.target.value }))}
              >
                <option value="residential">Residential</option>
                <option value="commercial">Commercial</option>
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-2" controlId="edit-propertyAdType">
              <Form.Label>Ad Type</Form.Label>
              <Form.Select
                value={editForm.propertyAdType}
                onChange={(e) => setEditForm((p) => ({ ...p, propertyAdType: e.target.value }))}
              >
                <option value="rent">Rent</option>
                <option value="sale">Sale</option>
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-2" controlId="edit-propertyAddress">
              <Form.Label>Address</Form.Label>
              <Form.Control
                type="text"
                value={editForm.propertyAddress}
                onChange={(e) => setEditForm((p) => ({ ...p, propertyAddress: e.target.value }))}
                required
              />
            </Form.Group>
            <Form.Group className="mb-2" controlId="edit-ownerContact">
              <Form.Label>Owner Contact</Form.Label>
              <Form.Control
                type="text"
                value={editForm.ownerContact}
                onChange={(e) => setEditForm((p) => ({ ...p, ownerContact: e.target.value }))}
                required
              />
            </Form.Group>
            <Form.Group className="mb-2" controlId="edit-propertyAmt">
              <Form.Label>Price</Form.Label>
              <Form.Control
                type="number"
                min="0"
                value={editForm.propertyAmt}
                onChange={(e) => setEditForm((p) => ({ ...p, propertyAmt: e.target.value }))}
                required
              />
            </Form.Group>
            <Form.Group className="mb-2" controlId="edit-additionalInfo">
              <Form.Label>Additional Info</Form.Label>
              <Form.Control
                as="textarea"
                rows={2}
                value={editForm.additionalInfo}
                onChange={(e) => setEditForm((p) => ({ ...p, additionalInfo: e.target.value }))}
              />
            </Form.Group>
            <Form.Group className="mb-3" controlId="edit-images">
              <Form.Label>Replace Images (optional)</Form.Label>
              <Form.Control
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => setEditFiles(e.target.files)}
              />
            </Form.Group>
            <div className="d-flex justify-content-end gap-2">
              <Button variant="secondary" onClick={() => setEditTarget(null)}>
                Cancel
              </Button>
              <Button
                type="submit"
                variant="info"
                className="text-dark fw-semibold"
                disabled={editSubmitting}
              >
                {editSubmitting ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>

      <ConfirmDialog
        show={Boolean(deleteTarget)}
        title="Delete Property"
        message={`Are you sure you want to delete "${deleteTarget?.propertyAddress}"? Pending bookings for this property will be cancelled.`}
        confirmText="Delete"
        loading={deleteLoading}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </Container>
  );
};

export default OwnerHome;
