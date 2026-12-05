import { useState, useEffect, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  getMyDocuments, 
  uploadDocument, 
  deleteDocument, 
  getMyInquiries, 
  updateDocument, 
  getClientConsultations, 
  bookConsultation, 
  getClientInvoices, 
  postClientComment,
  downloadPortalDocument,
  createPaymentOrder,
  verifyPaymentSignature
} from '../api';
import useSEO from '../hooks/useSEO';
import ThemeToggle from '../components/ThemeToggle';
import { subscribeSocketSync, upsertRecord, appendUniqueComment } from '../utils/realtimeSync';
import './Portal.css';

const Portal = () => {
  useSEO({ title: 'Client Portal Dashboard | Shree Chamunda Associates', description: 'Secure workspace for document management, tax filing tracking, and consultations.' });
  const navigate = useNavigate();
  const { user, loading: authLoading, logout } = useAuth();
  const [tab, setTab] = useState('overview');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  
  const [documents, setDocuments] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [consultations, setConsultations] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [loadingData, setLoadingData] = useState(false);
  const [uploadQueue, setUploadQueue] = useState([]);
  const [isDragging, setIsDragging] = useState(false);
  const [batchUploading, setBatchUploading] = useState(false);
  const [batchProgress, setBatchProgress] = useState({ current: 0, total: 0 });
  
  // Razorpay state handlers
  const [paymentProcessing, setPaymentProcessing] = useState(false);
  const [processingInvoiceId, setProcessingInvoiceId] = useState(null);
  const [serviceSlug, setServiceSlug] = useState('');
  const [message, setMessage] = useState({ type: '', text: '' });

  // Booking & Invoicing form states
  const [bookingForm, setBookingForm] = useState({ date: '', timeSlot: '10:00 AM - 11:00 AM', serviceType: 'GST Filing', notes: '' });
  const [bookingLoading, setBookingLoading] = useState(false);
  const [newCommentText, setNewCommentText] = useState({});

  // Custom Dialog/Modal States
  const [editingDoc, setEditingDoc] = useState(null);
  const [editName, setEditName] = useState('');
  const [editService, setEditService] = useState('');
  const [editFile, setEditFile] = useState(null);
  const [editLoading, setEditLoading] = useState(false);

  const [deletingDoc, setDeletingDoc] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) navigate('/login');
  }, [user, authLoading, navigate]);

  const fetchDocuments = useCallback(async () => {
    try {
      const res = await getMyDocuments();
      if (res.success) setDocuments(res.data);
    } catch { /* ignore */ }
  }, []);

  const fetchInquiries = useCallback(async () => {
    try {
      const res = await getMyInquiries();
      if (res.success) setInquiries(res.data);
    } catch { /* ignore */ }
  }, []);

  const fetchConsultations = useCallback(async () => {
    try {
      const res = await getClientConsultations();
      if (res.success) setConsultations(res.data);
    } catch { /* ignore */ }
  }, []);

  const fetchInvoices = useCallback(async () => {
    try {
      const res = await getClientInvoices();
      if (res.success) setInvoices(res.data);
    } catch { /* ignore */ }
  }, []);

  useEffect(() => {
    if (user) {
      setLoadingData(true);
      Promise.all([
        fetchDocuments(), 
        fetchInquiries(),
        fetchConsultations(),
        fetchInvoices()
      ]).finally(() => setLoadingData(false));
    }
  }, [user, fetchDocuments, fetchInquiries, fetchConsultations, fetchInvoices]);

  // Real-time workspace sync from shared App Socket.io connection
  useEffect(() => {
    if (!user) return;

    return subscribeSocketSync((event, payload) => {
      switch (event) {
        case 'inquiry_received': {
          const inq = payload?.inquiry || payload;
          setInquiries((prev) => upsertRecord(prev, inq, { prepend: true }));
          break;
        }
        case 'inquiry_updated':
        case 'inquiry_status_changed': {
          const inq = payload?.inquiry || payload;
          setInquiries((prev) => upsertRecord(prev, inq, { prepend: false }));
          break;
        }
        case 'inquiry_deleted': {
          if (payload?.inquiryId) {
            setInquiries((prev) => prev.filter((item) => String(item._id) !== String(payload.inquiryId)));
          }
          break;
        }
        case 'inquiry_comment_added': {
          setInquiries((prev) => appendUniqueComment(prev, payload?.inquiryId, payload?.comment));
          break;
        }
        case 'consultation_booked': {
          setConsultations((prev) => upsertRecord(prev, payload, { prepend: true }));
          break;
        }
        case 'consultation_updated':
        case 'consultation_status_changed': {
          setConsultations((prev) => upsertRecord(prev, payload, { prepend: false }));
          break;
        }
        case 'document_status_changed':
        case 'document_updated': {
          setDocuments((prev) => upsertRecord(prev, payload, { prepend: false }));
          break;
        }
        case 'document_deleted': {
          if (payload?.documentId) {
            setDocuments((prev) => prev.filter((d) => String(d._id) !== String(payload.documentId)));
          }
          break;
        }
        case 'invoice_created': {
          setInvoices((prev) => upsertRecord(prev, payload, { prepend: true }));
          break;
        }
        case 'invoice_paid': {
          setInvoices((prev) => upsertRecord(prev, payload, { prepend: false }));
          break;
        }
        case 'invoice_deleted': {
          if (payload?.invoiceId) {
            setInvoices((prev) => prev.filter((inv) => String(inv._id) !== String(payload.invoiceId)));
          }
          break;
        }
        default:
          break;
      }
    });
  }, [user]);

  const handleAddFiles = (newFiles) => {
    if (!newFiles || newFiles.length === 0) return;
    const fileArray = Array.from(newFiles);
    const validExtensions = ['pdf', 'jpg', 'jpeg', 'png', 'doc', 'docx', 'xls', 'xlsx'];
    const MAX_SIZE = 10 * 1024 * 1024; // 10MB

    const errors = [];
    const validQueueItems = [];

    fileArray.forEach((file) => {
      const ext = file.name.split('.').pop().toLowerCase();
      if (!validExtensions.includes(ext)) {
        errors.push(`"${file.name}" has an unsupported format (.${ext})`);
        return;
      }
      if (file.size > MAX_SIZE) {
        errors.push(`"${file.name}" exceeds 10MB limit (${(file.size / (1024 * 1024)).toFixed(1)}MB)`);
        return;
      }
      const isDuplicate = uploadQueue.some(q => q.name === file.name && q.size === file.size);
      if (isDuplicate) {
        errors.push(`"${file.name}" is already in the upload queue`);
        return;
      }

      validQueueItems.push({
        id: `${file.name}-${file.size}-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        file,
        name: file.name,
        size: file.size,
        formattedSize: file.size < 1024 * 1024 
          ? `${(file.size / 1024).toFixed(1)} KB` 
          : `${(file.size / (1024 * 1024)).toFixed(2)} MB`,
        category: serviceSlug || 'GST Filing',
        status: 'pending',
        errorMsg: null,
      });
    });

    if (errors.length > 0) {
      setMessage({ 
        type: 'error', 
        text: errors.length === 1 ? errors[0] : `${errors.length} files skipped: ${errors.slice(0, 2).join(', ')}${errors.length > 2 ? '...' : ''}` 
      });
    } else {
      setMessage({ type: '', text: '' });
    }

    if (validQueueItems.length > 0) {
      setUploadQueue(prev => [...prev, ...validQueueItems]);
    }
  };

  const handleFilePickerChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      handleAddFiles(e.target.files);
      e.target.value = '';
    }
  };

  const handleRemoveFromQueue = (id) => {
    setUploadQueue(prev => prev.filter(item => item.id !== id));
  };

  const handleUpdateItemCategory = (id, newCat) => {
    setUploadQueue(prev => prev.map(item => item.id === id ? { ...item, category: newCat } : item));
  };

  const handleApplyCategoryToAll = (newCat) => {
    setServiceSlug(newCat);
    setUploadQueue(prev => prev.map(item => ({ ...item, category: newCat })));
  };

  const handleClearQueue = () => {
    setUploadQueue([]);
    setMessage({ type: '', text: '' });
  };

  const handleDragEnter = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.currentTarget.contains(e.relatedTarget)) return;
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleAddFiles(e.dataTransfer.files);
    }
  };

  const handleBatchUpload = async () => {
    if (uploadQueue.length === 0 || batchUploading) return;
    
    setBatchUploading(true);
    setMessage({ type: '', text: '' });

    let successCount = 0;
    let failCount = 0;
    const total = uploadQueue.length;

    for (let i = 0; i < total; i++) {
      const item = uploadQueue[i];
      if (item.status === 'success') {
        successCount++;
        continue;
      }

      setBatchProgress({ current: i + 1, total });
      setUploadQueue(prev => prev.map(q => q.id === item.id ? { ...q, status: 'uploading' } : q));

      try {
        const fileData = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result);
          reader.onerror = reject;
          reader.readAsDataURL(item.file);
        });

        await uploadDocument({
          fileData,
          originalName: item.name,
          mimeType: item.file.type || 'application/pdf',
          serviceSlug: item.category || serviceSlug || 'General'
        });

        successCount++;
        setUploadQueue(prev => prev.map(q => q.id === item.id ? { ...q, status: 'success' } : q));
      } catch (err) {
        failCount++;
        const errMsg = err.response?.data?.message || 'Upload failed';
        setUploadQueue(prev => prev.map(q => q.id === item.id ? { ...q, status: 'error', errorMsg: errMsg } : q));
      }
    }

    setBatchUploading(false);
    fetchDocuments();

    if (failCount === 0) {
      setMessage({ 
        type: 'success', 
        text: `Successfully encrypted and uploaded all ${successCount} document${successCount > 1 ? 's' : ''} to your vault!` 
      });
      setTimeout(() => {
        setUploadQueue([]);
        setTab('documents');
      }, 1400);
    } else if (successCount > 0) {
      setMessage({ 
        type: 'error', 
        text: `${successCount} documents uploaded, ${failCount} failed. Please review the queue.` 
      });
    } else {
      setMessage({ 
        type: 'error', 
        text: 'Failed to upload documents. Please check your connection and try again.' 
      });
    }
  };

  const handleOpenEdit = (doc) => {
    setEditingDoc(doc);
    setEditName(doc.originalName);
    setEditService(doc.serviceSlug || '');
    setEditFile(null);
    setMessage({ type: '', text: '' });
  };

  const handleSaveEdit = async () => {
    if (!editName.trim()) {
      setMessage({ type: 'error', text: 'Document name is required' });
      return;
    }
    setEditLoading(true);
    setMessage({ type: '', text: '' });
    try {
      const payload = {
        originalName: editName.trim(),
        serviceSlug: editService.trim()
      };

      if (editFile) {
        const fileData = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result);
          reader.onerror = reject;
          reader.readAsDataURL(editFile);
        });
        payload.fileData = fileData;
        payload.mimeType = editFile.type;
      }

      const res = await updateDocument(editingDoc._id, payload);
      if (res.success) {
        setMessage({ type: 'success', text: 'Document updated successfully!' });
        setEditingDoc(null);
        fetchDocuments();
      }
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Update failed' });
    } finally {
      setEditLoading(false);
    }
  };

  const handleOpenDelete = (doc) => {
    setDeletingDoc(doc);
    setMessage({ type: '', text: '' });
  };

  const handleConfirmDelete = async () => {
    setDeleteLoading(true);
    try {
      await deleteDocument(deletingDoc._id);
      setDocuments((prev) => prev.filter((d) => d._id !== deletingDoc._id));
      setMessage({ type: 'success', text: 'Document deleted successfully from vault.' });
      setDeletingDoc(null);
    } catch {
      setMessage({ type: 'error', text: 'Failed to delete document' });
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleBookConsultation = async (e) => {
    e.preventDefault();
    if (!bookingForm.date || !bookingForm.notes.trim()) {
      setMessage({ type: 'error', text: 'Please fill in the appointment date and discussion objective.' });
      return;
    }
    setBookingLoading(true);
    setMessage({ type: '', text: '' });
    try {
      const res = await bookConsultation({
        name: user.name,
        email: user.email,
        phone: user.phone || '',
        date: bookingForm.date,
        timeSlot: bookingForm.timeSlot,
        serviceType: bookingForm.serviceType,
        notes: bookingForm.notes
      });
      if (res.success) {
        const confirmMsg = res.emailStatus?.clientSent
          ? `You have successfully sent your consultation request to Shree Chamunda Associates! A confirmation email has been sent to ${user.email}.`
          : 'You have successfully sent your consultation request to Shree Chamunda Associates! Our advisory coordinator will confirm shortly.';
        setMessage({ type: 'success', text: confirmMsg });
        if (res.data) {
          setConsultations(prev => upsertRecord(prev, res.data, { prepend: true }));
        } else {
          fetchConsultations();
        }
        setBookingForm({ date: '', timeSlot: '10:00 AM - 11:00 AM', serviceType: 'GST Filing', notes: '' });
      }
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Booking failed' });
    } finally {
      setBookingLoading(false);
    }
  };

  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      if (window.Razorpay) {
        resolve(true);
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handlePayInvoice = async (invoiceId) => {
    setPaymentProcessing(true);
    setProcessingInvoiceId(invoiceId);
    setMessage({ type: '', text: '' });
    try {
      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded) {
        setMessage({ type: 'error', text: 'Payment gateway failed to initialize. Please check your network connection.' });
        setPaymentProcessing(false);
        setProcessingInvoiceId(null);
        return;
      }

      const invoiceObj = invoices.find(inv => inv._id === invoiceId);
      const res = await createPaymentOrder(invoiceId);

      if (res.success) {
        const { orderId, amount, currency, keyId } = res;

        const options = {
          key: keyId,
          amount: amount,
          currency: currency,
          name: "Shree Chamunda Associates",
          description: `Invoice ${invoiceObj.invoiceNumber}`,
          image: window.location.origin + '/assets/logo_new.jpg',
          order_id: orderId,
          handler: async function (response) {
            try {
              setPaymentProcessing(true);
              setProcessingInvoiceId(invoiceObj._id);
              const verifyRes = await verifyPaymentSignature({
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_signature: response.razorpay_signature,
                invoiceId: invoiceObj._id
              });

              if (verifyRes.success) {
                setMessage({ type: 'success', text: 'Payment verified! Invoice marked as paid.' });
                fetchInvoices();
              } else {
                setMessage({ type: 'error', text: verifyRes.message || 'Signature verification failed.' });
              }
            } catch (err) {
              setMessage({ type: 'error', text: err.response?.data?.message || 'Verification failed.' });
            } finally {
              setPaymentProcessing(false);
              setProcessingInvoiceId(null);
            }
          },
          prefill: {
            name: user.name,
            email: user.email,
            contact: user.phone || ''
          },
          theme: {
            color: "#071324"
          },
          modal: {
            ondismiss: function () {
              setPaymentProcessing(false);
              setProcessingInvoiceId(null);
            }
          }
        };

        const rzp = new window.Razorpay(options);
        rzp.open();
      } else {
        setPaymentProcessing(false);
        setProcessingInvoiceId(null);
      }
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Failed to initialize payment gateway.' });
      setPaymentProcessing(false);
      setProcessingInvoiceId(null);
    }
  };

  const handlePostComment = async (inquiryId) => {
    const text = newCommentText[inquiryId];
    if (!text || !text.trim()) return;

    try {
      const res = await postClientComment(inquiryId, text.trim());
      if (res.success) {
        setNewCommentText(prev => ({ ...prev, [inquiryId]: '' }));
        setInquiries(prev => prev.map(inq => inq._id === inquiryId ? res.data : inq));
      }
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Failed to post comment' });
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const getFileIcon = (name) => {
    const ext = name.split('.').pop().toLowerCase();
    if (ext === 'pdf') return { icon: 'fa-file-pdf', class: 'pdf' };
    if (['jpg', 'jpeg', 'png', 'gif', 'svg', 'webp'].includes(ext)) return { icon: 'fa-file-image', class: 'image' };
    if (['doc', 'docx'].includes(ext)) return { icon: 'fa-file-word', class: 'word' };
    if (['xls', 'xlsx', 'csv'].includes(ext)) return { icon: 'fa-file-excel', class: 'excel' };
    return { icon: 'fa-file-alt', class: 'generic' };
  };

  const totalBatchSize = uploadQueue.reduce((acc, item) => acc + item.size, 0);
  const formattedTotalBatchSize = totalBatchSize < 1024 * 1024 
    ? `${(totalBatchSize / 1024).toFixed(1)} KB` 
    : `${(totalBatchSize / (1024 * 1024)).toFixed(2)} MB`;

  const totalDocs = documents.length;
  const activeInquiries = inquiries.filter(i => ['new', 'pending', 'in-progress'].includes(i.status)).length;
  const resolvedInquiries = inquiries.filter(i => ['resolved', 'approved', 'closed'].includes(i.status)).length;

  const getLatestDate = () => {
    const dates = [
      ...documents.map(d => new Date(d.uploadedAt)),
      ...inquiries.map(i => new Date(i.createdAt))
    ].filter(d => !isNaN(d.getTime()));
    
    if (dates.length === 0) return 'No actions yet';
    const latest = new Date(Math.max(...dates));
    return latest.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  if (authLoading || !user) {
    return (
      <div className="portal-loading-screen">
        <div className="portal-spinner"></div>
        <p>Verifying encrypted session...</p>
      </div>
    );
  }

  return (
    <div className="portal-app-container">
      {/* Mobile Drawer Backdrop */}
      {isSidebarOpen && (
        <div className="portal-drawer-backdrop" onClick={() => setIsSidebarOpen(false)}></div>
      )}

      {/* ========================================================
          SIDEBAR: Executive Midnight Command Center
          ======================================================== */}
      <aside className={`portal-sidebar-panel ${isSidebarOpen ? 'sidebar-open' : ''}`}>
        <div className="sidebar-brand-box">
          <Link to="/" className="portal-sidebar-logo-link" title="Return to Shree Chamunda Associates Home">
            <div className="portal-brand-crest">
              <img
                src="/assets/logo_circle_full.png?v=6"
                alt="Shree Chamunda Associates"
                className="portal-brand-logo-img"
              />
              <span className="portal-brand-halo"></span>
            </div>
            <div className="brand-meta-info">
              <span className="brand-eyebrow">SHREE CHAMUNDA ASSOCIATES</span>
              <h3 className="brand-workspace-title">Client Vault</h3>
              <span className="vault-live-badge">
                <span className="live-pulse-dot"></span> Secure Client Session
              </span>
            </div>
          </Link>
          <button 
            type="button" 
            className="portal-sidebar-mobile-close" 
            onClick={() => setIsSidebarOpen(false)}
            aria-label="Close navigation"
          >
            &times;
          </button>
        </div>

        {/* User Profile Card */}
        <div className="sidebar-user-card">
          <div className="user-avatar-circle">{user.name.charAt(0).toUpperCase()}</div>
          <div className="user-meta-details">
            <h4>{user.name}</h4>
            <span className="user-role-tag">Verified Client</span>
            <p className="user-email-text">{user.email}</p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="sidebar-menu-list">
          <button 
            className={`sidebar-tab-btn ${tab === 'overview' ? 'active' : ''}`} 
            onClick={() => { setTab('overview'); setIsSidebarOpen(false); }}
          >
            <div className="tab-icon-wrap"><i className="fas fa-chart-pie"></i></div>
            <span className="tab-label">Executive Overview</span>
          </button>

          <button 
            className={`sidebar-tab-btn ${tab === 'inquiries' ? 'active' : ''}`} 
            onClick={() => { setTab('inquiries'); setIsSidebarOpen(false); }}
          >
            <div className="tab-icon-wrap"><i className="fas fa-tasks"></i></div>
            <span className="tab-label">Tax Filings &amp; Status</span>
            {activeInquiries > 0 && <span className="tab-badge-counter active-count">{activeInquiries}</span>}
          </button>

          <button 
            className={`sidebar-tab-btn ${tab === 'documents' ? 'active' : ''}`} 
            onClick={() => { setTab('documents'); setIsSidebarOpen(false); }}
          >
            <div className="tab-icon-wrap"><i className="fas fa-folder-open"></i></div>
            <span className="tab-label">Document Vault</span>
            {totalDocs > 0 && <span className="tab-badge-counter docs-count">{totalDocs}</span>}
          </button>

          <button 
            className={`sidebar-tab-btn ${tab === 'bookings' ? 'active' : ''}`} 
            onClick={() => { setTab('bookings'); setIsSidebarOpen(false); }}
          >
            <div className="tab-icon-wrap"><i className="fas fa-calendar-check"></i></div>
            <span className="tab-label">Book Consultation</span>
          </button>

          <button 
            className={`sidebar-tab-btn ${tab === 'billing' ? 'active' : ''}`} 
            onClick={() => { setTab('billing'); setIsSidebarOpen(false); }}
          >
            <div className="tab-icon-wrap"><i className="fas fa-receipt"></i></div>
            <span className="tab-label">Invoices &amp; Billing</span>
          </button>

          <button 
            className={`sidebar-tab-btn ${tab === 'upload' ? 'active' : ''}`} 
            onClick={() => { setTab('upload'); setIsSidebarOpen(false); }}
          >
            <div className="tab-icon-wrap"><i className="fas fa-cloud-upload-alt"></i></div>
            <span className="tab-label">Fast Document Upload</span>
          </button>
        </nav>

        {/* Sidebar Footer */}
        <div className="sidebar-bottom-actions">
          <Link to="/" className="sidebar-website-btn">
            <i className="fas fa-arrow-left"></i> Back to Main Site
          </Link>
          <button className="sidebar-logout-pill" onClick={handleLogout}>
            <i className="fas fa-sign-out-alt"></i> Logout Session
          </button>
        </div>
      </aside>

      {/* ========================================================
          MAIN VIEWPORT: Dashboard Stage
          ======================================================== */}
      <div className="portal-content-stage">
        {/* Modern Top Header Bar */}
        <header className="portal-executive-topbar">
          <div className="topbar-left-zone">
            <button className="portal-mobile-toggle" onClick={() => setIsSidebarOpen(!isSidebarOpen)} aria-label="Toggle Navigation">
              <i className="fas fa-bars"></i>
            </button>
            <div className="topbar-tab-icon-badge">
              {tab === 'overview' && <i className="fas fa-chart-pie"></i>}
              {tab === 'inquiries' && <i className="fas fa-tasks"></i>}
              {tab === 'documents' && <i className="fas fa-folder-open"></i>}
              {tab === 'bookings' && <i className="fas fa-calendar-check"></i>}
              {tab === 'billing' && <i className="fas fa-receipt"></i>}
              {tab === 'upload' && <i className="fas fa-cloud-upload-alt"></i>}
            </div>
            <div className="topbar-title-block">
              <div className="topbar-breadcrumb">
                <span className="breadcrumb-root">Workspace</span>
                <i className="fas fa-chevron-right breadcrumb-separator"></i>
                <span className="breadcrumb-current">
                  {tab === 'overview' && 'Executive Overview'}
                  {tab === 'inquiries' && 'Tax Filings Tracker'}
                  {tab === 'documents' && 'Document Vault'}
                  {tab === 'bookings' && 'Advisory Consultations'}
                  {tab === 'billing' && 'Invoices & Billing'}
                  {tab === 'upload' && 'Document Upload'}
                </span>
              </div>
              <span className="topbar-sub-kicker">Shree Chamunda Associates &bull; Statutory Compliant Audit Session</span>
            </div>
          </div>

          <div className="topbar-right-zone">
            {tab !== 'upload' && (
              <button className="topbar-quick-upload-btn" onClick={() => setTab('upload')}>
                <i className="fas fa-plus"></i>
                <span>Upload File</span>
              </button>
            )}

            <a 
              href="https://wa.me/919510984735?text=Hello%20Advisory%20Team!%20I%20am%20logged%20into%20my%20SCA%20Client%20Portal%20and%20need%20assistance."
              target="_blank" 
              rel="noopener noreferrer" 
              className="topbar-wa-btn"
            >
              <i className="fab fa-whatsapp"></i>
              <span>WhatsApp Advisory Desk</span>
            </a>

            <div className="portal-topbar-theme-wrap">
              <ThemeToggle />
            </div>

            <div className="topbar-user-mini-chip">
              <div className="topbar-user-avatar">{user.name.charAt(0).toUpperCase()}</div>
              <div className="topbar-user-info">
                <strong>{user.name}</strong>
                <span className="topbar-user-badge">
                  <span className="live-status-dot"></span> Verified Client
                </span>
              </div>
            </div>
          </div>
        </header>

        {/* Alert Notifications */}
        {message && message.text && (
          <div className={`portal-alert-ribbon ${message.type}`}>
            <div className="alert-content-left">
              <i className={`fas ${message.type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}`}></i>
              <span>{message.text}</span>
            </div>
            <button onClick={() => setMessage({ type: '', text: '' })} className="alert-dismiss-btn">&times;</button>
          </div>
        )}

        {/* Body Viewport Area */}
        <div className="portal-body-stage">
          {loadingData ? (
            <div className="portal-content-loader">
              <div className="portal-spinner"></div>
              <p>Fetching encrypted client records...</p>
            </div>
          ) : tab === 'overview' ? (
            /* ========================================================
               TAB: OVERVIEW
               ======================================================== */
            <div className="overview-flow fade-in">
              {/* Executive Hero Banner */}
              <div className="portal-hero-card">
                <div className="hero-atmosphere-orb"></div>
                <div className="hero-text-content">
                  <span className="hero-kicker-badge">
                    <span className="hero-kicker-beacon"></span>
                    <i className="fas fa-shield-halved"></i>
                    <span>CLIENT COMPLIANCE VAULT &bull; DIRECT PARTNER OVERSIGHT</span>
                  </span>
                  <h1>Welcome to your tax command center, <span className="hero-user-name">{user.name}</span>!</h1>
                  <p>Track active GST &amp; direct tax filings, collaborate directly with your assigned Senior Tax Advisory Chambers, and manage confidential statutory filings with bank-grade encryption.</p>
                </div>
                <div className="hero-action-buttons">
                  <button className="btn-hero-primary" onClick={() => setTab('upload')}>
                    <i className="fas fa-cloud-upload-alt"></i> Upload Document
                  </button>
                  <button className="btn-hero-secondary" onClick={() => setTab('bookings')}>
                    <i className="fas fa-calendar-alt"></i> Book Advisory Slot
                  </button>
                </div>
              </div>

              {/* 4 Bento Metric KPI Cards */}
              <div className="portal-kpi-grid">
                <div className="kpi-bento-card" onClick={() => setTab('inquiries')}>
                  <div className="kpi-icon-wrap blue">
                    <i className="fas fa-file-signature"></i>
                  </div>
                  <div className="kpi-info-wrap">
                    <span className="kpi-number">{activeInquiries}</span>
                    <span className="kpi-label">Active Tax Filings</span>
                  </div>
                  <i className="fas fa-arrow-right kpi-corner-arrow"></i>
                </div>

                <div className="kpi-bento-card" onClick={() => setTab('documents')}>
                  <div className="kpi-icon-wrap gold">
                    <i className="fas fa-folder"></i>
                  </div>
                  <div className="kpi-info-wrap">
                    <span className="kpi-number">{totalDocs}</span>
                    <span className="kpi-label">Vault Documents</span>
                  </div>
                  <i className="fas fa-arrow-right kpi-corner-arrow"></i>
                </div>

                <div className="kpi-bento-card">
                  <div className="kpi-icon-wrap green">
                    <i className="fas fa-check-double"></i>
                  </div>
                  <div className="kpi-info-wrap">
                    <span className="kpi-number">{resolvedInquiries}</span>
                    <span className="kpi-label">Completed Filings</span>
                  </div>
                </div>

                <div className="kpi-bento-card">
                  <div className="kpi-icon-wrap slate">
                    <i className="fas fa-clock"></i>
                  </div>
                  <div className="kpi-info-wrap">
                    <span className="kpi-number text-date">{getLatestDate()}</span>
                    <span className="kpi-label">Latest Vault Activity</span>
                  </div>
                </div>
              </div>

              {/* Dual Intelligence Stage */}
              <div className="overview-dual-grid">
                {/* Recent Activities Timeline */}
                <div className="portal-bento-card activity-timeline-card">
                  <div className="bento-card-header">
                    <div className="bento-header-left">
                      <div className="bento-header-icon"><i className="fas fa-history"></i></div>
                      <div className="bento-header-title">
                        <span className="bento-kicker">AUDIT TRAIL</span>
                        <h3>Recent Vault Activity</h3>
                      </div>
                    </div>
                  </div>

                  <div className="bento-card-body">
                    <div className="timeline-flow-list">
                      {documents.slice(0, 3).map((doc) => (
                        <div key={doc._id} className="timeline-event-row">
                          <div className="event-icon-circle doc"><i className="fas fa-file-alt"></i></div>
                          <div className="event-details-box">
                            <p>Document uploaded: <strong>{doc.originalName}</strong></p>
                            <span>{new Date(doc.uploadedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })} &bull; {doc.serviceSlug || 'General'}</span>
                          </div>
                        </div>
                      ))}
                      {inquiries.slice(0, 2).map((inq) => (
                        <div key={inq._id} className="timeline-event-row">
                          <div className="event-icon-circle inq"><i className="fas fa-paper-plane"></i></div>
                          <div className="event-details-box">
                            <p>Inquiry created: <strong>{inq.service || 'General Advisory'}</strong></p>
                            <span>{new Date(inq.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })} &bull; Status: {inq.status}</span>
                          </div>
                        </div>
                      ))}
                      {documents.length === 0 && inquiries.length === 0 && (
                        <div className="empty-state-card">
                          <i className="fas fa-inbox"></i>
                          <p>No recent actions logged. Upload your first document to begin.</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Assigned Advisory Desk & Quick Actions */}
                <div className="portal-bento-card advisory-desk-card">
                  <div className="bento-card-header">
                    <div className="bento-header-left">
                      <div className="bento-header-icon"><i className="fas fa-user-tie"></i></div>
                      <div className="bento-header-title">
                        <span className="bento-kicker">ADVISORY TEAM</span>
                        <h3>Assigned Advisory Support Desk</h3>
                      </div>
                    </div>
                  </div>

                  <div className="bento-card-body">
                    <div className="advisor-profile-box">
                      <div className="advisor-avatar-ring">
                        <i className="fas fa-user-shield"></i>
                      </div>
                      <div className="advisor-info-text">
                        <h4>Senior Compliance Team</h4>
                        <span>Premier Tax &amp; Corporate Practice</span>
                        <p>Direct assistance available for notice handling, balance sheets, and ROC filings.</p>
                      </div>
                    </div>

                    <div className="desk-shortcuts-stack">
                      <button className="shortcut-tile-btn" onClick={() => setTab('upload')}>
                        <div className="shortcut-icon"><i className="fas fa-cloud-upload-alt"></i></div>
                        <div className="shortcut-text">
                          <strong>Fast Document Drop</strong>
                          <span>Upload Form 16, Bank Statements, or P&amp;L</span>
                        </div>
                        <i className="fas fa-chevron-right"></i>
                      </button>

                      <button className="shortcut-tile-btn" onClick={() => setTab('bookings')}>
                        <div className="shortcut-icon"><i className="fas fa-calendar-check"></i></div>
                        <div className="shortcut-text">
                          <strong>Schedule 1-on-1 Advisory Session</strong>
                          <span>Book direct audit call or meeting</span>
                        </div>
                        <i className="fas fa-chevron-right"></i>
                      </button>

                      <button className="shortcut-tile-btn" onClick={() => setTab('inquiries')}>
                        <div className="shortcut-icon"><i className="fas fa-comments"></i></div>
                        <div className="shortcut-text">
                          <strong>Active Filing Discussions</strong>
                          <span>Send inquiries and review filing drafts</span>
                        </div>
                        <i className="fas fa-chevron-right"></i>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : tab === 'inquiries' ? (
            /* ========================================================
               TAB: FILINGS & INQUIRIES
               ======================================================== */
            <div className="filings-flow fade-in">
              {/* Executive Hero Banner */}
              <div className="portal-hero-card">
                <div className="hero-atmosphere-orb"></div>
                <div className="hero-text-content">
                  <span className="hero-kicker-badge">
                    <span className="hero-kicker-beacon"></span>
                    <i className="fas fa-tasks"></i>
                    <span>STATUTORY MILESTONES &bull; REAL-TIME TRACKING</span>
                  </span>
                  <h1>Tax Filings &amp; Service Milestones</h1>
                  <p>Monitor progress stages for statutory filings, GST registrations, direct tax inquiries, and collaborate directly with your assigned practice advisor.</p>
                </div>
                <div className="hero-action-buttons">
                  <button className="btn-hero-primary" onClick={() => navigate('/services')}>
                    <i className="fas fa-search-dollar"></i> Catalog Services
                  </button>
                  <button className="btn-hero-secondary" onClick={() => setTab('upload')}>
                    <i className="fas fa-cloud-upload-alt"></i> Upload Files
                  </button>
                </div>
              </div>

              {inquiries.length === 0 ? (
                <div className="portal-bento-card empty-vault-box">
                  <div className="empty-icon-wrap"><i className="fas fa-inbox"></i></div>
                  <h3>No Active Service Filings Found</h3>
                  <p>Submit an inquiry through our services catalog or contact desk to start tracking milestones here.</p>
                  <button className="btn-hero-primary" onClick={() => navigate('/services')}>
                    Browse Service Catalog &rarr;
                  </button>
                </div>
              ) : (
                <div className="filings-cards-stack">
                  {inquiries.map((inq) => {
                    const step1 = true;
                    const step2 = ['pending', 'in-progress', 'resolved', 'approved', 'closed'].includes(inq.status);
                    const step3 = ['in-progress', 'resolved', 'approved', 'closed'].includes(inq.status);
                    const step4 = ['resolved', 'approved', 'closed'].includes(inq.status);

                    return (
                      <div key={inq._id} className="portal-bento-card filing-tracker-card">
                        <div className="filing-card-top">
                          <div className="filing-header-left">
                            <span className="filing-badge-icon"><i className="fas fa-file-invoice"></i></span>
                            <div className="filing-title-group">
                              <div className="filing-title-flex">
                                <h3>{inq.service || 'General Tax Consultation'}</h3>
                                <span className={`status-pill ${inq.status}`}>{inq.status}</span>
                              </div>
                              <span className="filing-date-text">
                                <i className="far fa-calendar-alt"></i> Initiated on {new Date(inq.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="filing-client-quote">
                          <i className="fas fa-quote-left"></i>
                          <p>{inq.message}</p>
                        </div>

                        {/* Interactive 4-Stage Milestone Tracker */}
                        <div className="portal-milestone-rail">
                          <div className={`milestone-node-wrap ${step1 ? 'completed' : ''}`}>
                            <div className="milestone-circle"><i className="fas fa-paper-plane"></i></div>
                            <span className="milestone-name">Request Logged</span>
                          </div>
                          <div className={`milestone-line ${step2 ? 'completed' : ''}`}></div>

                          <div className={`milestone-node-wrap ${step2 ? 'completed' : ''}`}>
                            <div className="milestone-circle"><i className="fas fa-search"></i></div>
                            <span className="milestone-name">Partner Verification</span>
                          </div>
                          <div className={`milestone-line ${step3 ? 'completed' : ''}`}></div>

                          <div className={`milestone-node-wrap ${step3 ? 'completed' : ''}`}>
                            <div className="milestone-circle"><i className="fas fa-cogs"></i></div>
                            <span className="milestone-name">Filing &amp; Computation</span>
                          </div>
                          <div className={`milestone-line ${step4 ? 'completed' : ''}`}></div>

                          <div className={`milestone-node-wrap ${step4 ? 'completed' : ''}`}>
                            <div className="milestone-circle"><i className="fas fa-check-circle"></i></div>
                            <span className="milestone-name">Filing Approved</span>
                          </div>
                        </div>

                        {/* Live Advisor-Client Discussion Thread */}
                        <div className="filing-chat-thread">
                          <div className="chat-thread-header">
                            <i className="fas fa-comments"></i>
                            <h4>Advisor-Client Discussion</h4>
                          </div>

                          <div className="chat-messages-container">
                            {(inq.comments || []).map((comm, idx) => (
                              <div key={idx} className={`chat-bubble-row ${comm.senderRole === 'admin' ? 'advisor' : 'client'}`}>
                                <div className="chat-bubble">
                                  <div className="bubble-header">
                                    <strong>{comm.senderName}</strong>
                                    <span>{new Date(comm.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</span>
                                  </div>
                                  <p>{comm.text}</p>
                                </div>
                              </div>
                            ))}
                            {(inq.comments || []).length === 0 && (
                              <p className="no-chat-prompt">No messages posted yet. Use the box below to ask questions or post document clarifications.</p>
                            )}
                          </div>

                          <div className="chat-input-bar">
                            <input 
                              type="text" 
                              value={newCommentText[inq._id] || ''} 
                              onChange={(e) => {
                                const val = e.target.value;
                                setNewCommentText(prev => ({ ...prev, [inq._id]: val }));
                              }} 
                              placeholder="Write a message to your tax advisor..." 
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') handlePostComment(inq._id);
                              }}
                            />
                            <button className="chat-send-btn" onClick={() => handlePostComment(inq._id)}>
                              <span>Send</span> <i className="fas fa-paper-plane"></i>
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ) : tab === 'documents' ? (
            /* ========================================================
               TAB: DOCUMENT VAULT
               ======================================================== */
            <div className="vault-flow fade-in">
              {/* Executive Hero Banner */}
              <div className="portal-hero-card">
                <div className="hero-atmosphere-orb"></div>
                <div className="hero-text-content">
                  <span className="hero-kicker-badge">
                    <span className="hero-kicker-beacon"></span>
                    <i className="fas fa-shield-halved"></i>
                    <span>CONFIDENTIAL CLIENT ARCHIVES &bull; STATUTORY PRIVILEGE</span>
                  </span>
                  <h1>Confidential Document Vault</h1>
                  <p>Access audit files, salary slips, P&amp;L balance sheets, and tax acknowledgments stored in encrypted cloud storage with instant download.</p>
                </div>
                <div className="hero-action-buttons">
                  <button className="btn-hero-primary" onClick={() => setTab('upload')}>
                    <i className="fas fa-cloud-upload-alt"></i> Upload New File
                  </button>
                  <button className="btn-hero-secondary" onClick={() => setTab('bookings')}>
                    <i className="fas fa-calendar-alt"></i> Book Advisory Slot
                  </button>
                </div>
              </div>

              {documents.length === 0 ? (
                <div className="portal-bento-card empty-vault-box">
                  <div className="empty-icon-wrap"><i className="fas fa-folder-open"></i></div>
                  <h3>Your Document Vault is Empty</h3>
                  <p>Upload your tax receipts, PAN/Aadhaar copies, or GST invoices to start secure compliance auditing.</p>
                  <button className="btn-hero-primary" onClick={() => setTab('upload')}>
                    Upload Document Now &rarr;
                  </button>
                </div>
              ) : (
                <div className="portal-bento-card vault-table-card">
                  <div className="table-responsive-box">
                    <table className="portal-data-table">
                      <thead>
                        <tr>
                          <th>Document Title</th>
                          <th>Category &amp; Date</th>
                          <th>Advisor Review Note</th>
                          <th style={{ textAlign: 'right' }}>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {documents.map((doc) => {
                          const fileInfo = getFileIcon(doc.originalName);
                          return (
                            <tr key={doc._id}>
                              <td>
                                <div className="table-card-head">
                                  <div className="vault-file-cell">
                                    <span className={`file-badge ${fileInfo.class}`}>
                                      <i className={`fas ${fileInfo.icon}`}></i>
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => downloadPortalDocument(doc._id, doc.originalName)}
                                      className="filename-download-trigger"
                                      title={`Download ${doc.originalName}`}
                                    >
                                      {doc.originalName}
                                    </button>
                                  </div>
                                  <span className="table-size">{(doc.fileSize / 1024).toFixed(1)} KB</span>
                                </div>
                              </td>
                              <td>
                                <span className="vault-tag-pill">{doc.serviceSlug || 'General'}</span> &bull; <span className="table-date">{new Date(doc.uploadedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                              </td>
                              <td>
                                {doc.adminNote ? (
                                  <span className="advisor-note-chip" title={doc.adminNote}>
                                    <i className="fas fa-comment-dots"></i> {doc.adminNote}
                                  </span>
                                ) : (
                                  <span className="empty-dash">-</span>
                                )}
                              </td>
                              <td style={{ textAlign: 'right' }}>
                                <div className="table-action-btns">
                                  <button 
                                    className="btn-table-action edit" 
                                    onClick={() => handleOpenEdit(doc)} 
                                    title="Edit Document"
                                  >
                                    <i className="fas fa-edit"></i> <span>Edit</span>
                                  </button>
                                  <button 
                                    className="btn-table-action delete" 
                                    onClick={() => handleOpenDelete(doc)} 
                                    title="Delete Document"
                                  >
                                    <i className="fas fa-trash-alt"></i> <span>Delete</span>
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          ) : tab === 'upload' ? (
            /* ========================================================
               TAB: UPLOAD FILE (DRAG & DROP MULTI-DOCUMENT BATCH)
               ======================================================== */
            <div className="upload-flow fade-in">
              {/* Executive Hero Banner */}
              <div className="portal-hero-card">
                <div className="hero-atmosphere-orb"></div>
                <div className="hero-text-content">
                  <span className="hero-kicker-badge">
                    <span className="hero-kicker-beacon"></span>
                    <i className="fas fa-shield-halved"></i>
                    <span>ENCRYPTED CLIENT VAULT &bull; ZERO-KNOWLEDGE ENCRYPTION</span>
                  </span>
                  <h1>Fast &amp; Secure Document Vault</h1>
                  <p>Batch upload financial statements, ITR computations, Form-16, and GST ledgers with instant anti-virus triage and bank-grade encryption.</p>
                </div>
                <div className="hero-action-buttons">
                  <button className="btn-hero-primary" onClick={() => setTab('documents')}>
                    <i className="fas fa-folder-open"></i> View Vault ({documents.length})
                  </button>
                  <button className="btn-hero-secondary" onClick={() => setTab('inquiries')}>
                    <i className="fas fa-tasks"></i> Active Filings
                  </button>
                </div>
              </div>

              {/* Status Message Banner if any */}
              {message.text && (
                <div className={`portal-status-alert ${message.type} fade-in`}>
                  <i className={`fas ${message.type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}`}></i>
                  <span>{message.text}</span>
                </div>
              )}

              <div className="portal-bento-card upload-center-card">
                {/* Global File Input (Hidden) */}
                <input 
                  type="file" 
                  id="portal-file-picker" 
                  multiple
                  accept=".pdf,.jpg,.jpeg,.png,.doc,.docx,.xls,.xlsx" 
                  onChange={handleFilePickerChange} 
                />

                {/* Drag-and-Drop Zone */}
                <div 
                  className={`dropzone-core-box ${isDragging ? 'dragging' : ''} ${uploadQueue.length > 0 ? 'has-queue' : ''}`}
                  onDragEnter={handleDragEnter}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                >
                  {isDragging ? (
                    <div className="dropzone-drag-overlay">
                      <div className="drag-pulse-icon">
                        <i className="fas fa-cloud-arrow-up"></i>
                      </div>
                      <h3>Release to Add Files to Vault Batch</h3>
                      <p>Multi-document batch upload in progress...</p>
                    </div>
                  ) : uploadQueue.length === 0 ? (
                    <label htmlFor="portal-file-picker" className="mobile-upload-tapzone">
                      <div className="dropzone-icon-ring">
                        <i className="fas fa-cloud-upload-alt"></i>
                      </div>
                      <h3>Drag &amp; Drop Documents Here</h3>
                      <p className="dropzone-subtext">or click to browse from your device &bull; Batch upload multiple files simultaneously</p>
                      <p className="dropzone-formats">
                        <span className="format-tag">PDF</span>
                        <span className="format-tag">JPG/PNG</span>
                        <span className="format-tag">DOCX</span>
                        <span className="format-tag">XLSX</span>
                        <span className="format-limit">&bull; Up to 10MB per file</span>
                      </p>
                      <span className="btn-file-select">
                        <i className="fas fa-plus-circle"></i> Browse Files to Upload
                      </span>
                      <div className="dropzone-security-trust">
                        <span><i className="fas fa-lock"></i> SSL Encrypted</span>
                        <span className="trust-dot">&bull;</span>
                        <span><i className="fas fa-shield-virus"></i> Automated Anti-Virus Scan</span>
                        <span className="trust-dot">&bull;</span>
                        <span><i className="fas fa-user-shield"></i> Client Privilege Protected</span>
                      </div>
                    </label>
                  ) : (
                    /* When Queue has files: Compact Add-More Drop Bar */
                    <div className="dropzone-compact-dropbar">
                      <label htmlFor="portal-file-picker" className="compact-drop-label">
                        <i className="fas fa-cloud-arrow-up"></i>
                        <span>Drag &amp; drop more files here, or <strong>click to browse</strong></span>
                      </label>
                    </div>
                  )}
                </div>

                {/* Batch Upload Queue List (When files are queued) */}
                {uploadQueue.length > 0 && (
                  <div className="batch-upload-workspace fade-in">
                    <div className="batch-queue-header">
                      <div className="batch-header-title">
                        <h4>Selected Document Queue</h4>
                        <span className="batch-count-pill">
                          {uploadQueue.length} {uploadQueue.length === 1 ? 'File' : 'Files'} &bull; {formattedTotalBatchSize}
                        </span>
                      </div>
                      <div className="batch-header-actions">
                        <label htmlFor="portal-file-picker" className="btn-batch-add-more">
                          <i className="fas fa-plus"></i> Add Files
                        </label>
                        <button 
                          type="button" 
                          className="btn-batch-clear-all" 
                          onClick={handleClearQueue}
                          disabled={batchUploading}
                        >
                          <i className="fas fa-trash-can"></i> Clear All
                        </button>
                      </div>
                    </div>

                    {/* Batch Items List */}
                    <div className="batch-items-list">
                      {uploadQueue.map((item, idx) => {
                        const fileInfo = getFileIcon(item.name);
                        return (
                          <div key={item.id} className={`batch-item-row ${item.status}`}>
                            <div className="batch-item-left">
                              <span className="batch-item-index">{idx + 1}</span>
                              <div className={`batch-file-avatar ${fileInfo.class}`}>
                                <i className={`fas ${fileInfo.icon}`}></i>
                              </div>
                              <div className="batch-file-meta">
                                <strong className="batch-file-name" title={item.name}>{item.name}</strong>
                                <span className="batch-file-size">{item.formattedSize}</span>
                              </div>
                            </div>

                            <div className="batch-item-middle">
                              {/* Inline Category Quick Selector */}
                              <div className="batch-category-selector">
                                <span className="category-label"><i className="fas fa-tag"></i> Category:</span>
                                <select 
                                  value={item.category} 
                                  onChange={(e) => handleUpdateItemCategory(item.id, e.target.value)}
                                  disabled={batchUploading}
                                  className="batch-category-select"
                                >
                                  {['GST Filing', 'ITR Return', 'Bank Statement', 'Form 16', 'KYC / PAN', 'Balance Sheet', 'Audit Report', 'General'].map(cat => (
                                    <option key={cat} value={cat}>{cat}</option>
                                  ))}
                                </select>
                              </div>
                            </div>

                            <div className="batch-item-right">
                              {/* Status indicator */}
                              {item.status === 'pending' && (
                                <span className="item-status-pill pending">
                                  <span className="status-dot"></span> Ready
                                </span>
                              )}
                              {item.status === 'uploading' && (
                                <span className="item-status-pill uploading">
                                  <i className="fas fa-spinner fa-spin"></i> Encrypting...
                                </span>
                              )}
                              {item.status === 'success' && (
                                <span className="item-status-pill success">
                                  <i className="fas fa-circle-check"></i> Uploaded
                                </span>
                              )}
                              {item.status === 'error' && (
                                <span className="item-status-pill error" title={item.errorMsg || 'Failed'}>
                                  <i className="fas fa-exclamation-triangle"></i> Failed
                                </span>
                              )}

                              <button 
                                type="button" 
                                className="btn-remove-queue-item"
                                onClick={() => handleRemoveFromQueue(item.id)}
                                disabled={batchUploading}
                                title="Remove document from batch"
                              >
                                <i className="fas fa-times"></i>
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Batch Category Quick Apply Strip */}
                    <div className="batch-quick-tags-strip">
                      <div className="quick-tags-label">
                        <i className="fas fa-wand-magic-sparkles"></i>
                        <span>Apply Category to All Files:</span>
                      </div>
                      <div className="quick-tags-list">
                        {['GST Filing', 'ITR Return', 'Bank Statement', 'Form 16', 'KYC / PAN', 'Balance Sheet'].map(cat => (
                          <button
                            type="button"
                            key={cat}
                            className={`quick-tag-chip ${serviceSlug === cat ? 'active' : ''}`}
                            onClick={() => handleApplyCategoryToAll(cat)}
                            disabled={batchUploading}
                          >
                            {cat}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Progress Bar (during upload) */}
                    {batchUploading && (
                      <div className="batch-progress-wrapper fade-in">
                        <div className="batch-progress-header">
                          <span>Transmitting {batchProgress.current} of {batchProgress.total} documents...</span>
                          <strong>{Math.round((batchProgress.current / batchProgress.total) * 100)}%</strong>
                        </div>
                        <div className="batch-progress-track">
                          <div 
                            className="batch-progress-fill" 
                            style={{ width: `${(batchProgress.current / batchProgress.total) * 100}%` }}
                          ></div>
                        </div>
                      </div>
                    )}

                    {/* Submit Batch Button */}
                    <button 
                      className="btn-submit-batch-upload" 
                      disabled={batchUploading || uploadQueue.length === 0}
                      onClick={handleBatchUpload}
                    >
                      {batchUploading ? (
                        <span><i className="fas fa-spinner fa-spin"></i> Encrypting &amp; Uploading Batch ({batchProgress.current}/{batchProgress.total})...</span>
                      ) : (
                        <span><i className="fas fa-lock"></i> Encrypt &amp; Upload Batch ({uploadQueue.length} {uploadQueue.length === 1 ? 'Document' : 'Documents'} &bull; {formattedTotalBatchSize})</span>
                      )}
                    </button>
                  </div>
                )}
              </div>
            </div>
          ) : tab === 'bookings' ? (
            /* ========================================================
               TAB: BOOK CONSULTATIONS
               ======================================================== */
            <div className="bookings-flow fade-in">
              {/* Executive Hero Banner */}
              <div className="portal-hero-card">
                <div className="hero-atmosphere-orb"></div>
                <div className="hero-text-content">
                  <span className="hero-kicker-badge">
                    <span className="hero-kicker-beacon"></span>
                    <i className="fas fa-calendar-check"></i>
                    <span>EXECUTIVE COUNSEL &bull; STRATEGY CHAMBERS</span>
                  </span>
                  <h1>Consultations &amp; Advisory Scheduler</h1>
                  <p>Book live strategy sessions with our senior tax advisors for tax minimization, notice defense, and corporate structuring.</p>
                </div>
                <div className="hero-action-buttons">
                  <a 
                    href="https://wa.me/919510984735?text=Hello%20Advisory%20Team!%20I%20would%20like%20to%20schedule%20an%20urgent%20consultation." 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="btn-hero-primary"
                  >
                    <i className="fab fa-whatsapp"></i> Instant WhatsApp Desk
                  </a>
                </div>
              </div>

              <div className="bookings-dual-grid">
                {/* Appointment Form */}
                <div className="portal-bento-card booking-form-bento">
                  <div className="bento-card-header">
                    <div className="bento-header-left">
                      <div className="bento-header-icon"><i className="fas fa-calendar-plus"></i></div>
                      <div className="bento-header-title">
                        <span className="bento-kicker">APPOINTMENT REQUEST</span>
                        <h3>Schedule Advisory Strategy Session</h3>
                      </div>
                    </div>
                  </div>

                  <div className="bento-card-body">
                    <form onSubmit={handleBookConsultation} className="portal-form-stack">
                      <div className="form-group-custom">
                        <label>Select Practice Field</label>
                        <select 
                          value={bookingForm.serviceType} 
                          onChange={(e) => setBookingForm(prev => ({ ...prev, serviceType: e.target.value }))}
                        >
                          <option value="GST Filing">GST Registration &amp; Monthly Filing</option>
                          <option value="Income Tax Return">Income Tax Audits &amp; Returns (ITR)</option>
                          <option value="Business Startup Advisory">Company / LLP Incorporation</option>
                          <option value="Bookkeeping Consultancy">Bookkeeping &amp; Accounting Retainer</option>
                          <option value="Virtual CFO Leadership">Virtual CFO Strategic Advisory</option>
                        </select>
                      </div>

                      <div className="form-row-custom">
                        <div className="form-group-custom">
                          <label>Desired Date</label>
                          <input 
                            type="date" 
                            value={bookingForm.date} 
                            onChange={(e) => setBookingForm(prev => ({ ...prev, date: e.target.value }))}
                            required 
                          />
                        </div>
                        <div className="form-group-custom">
                          <label>Time Slot (IST)</label>
                          <select 
                            value={bookingForm.timeSlot} 
                            onChange={(e) => setBookingForm(prev => ({ ...prev, timeSlot: e.target.value }))}
                          >
                            <option value="10:00 AM - 11:00 AM">10:00 AM - 11:00 AM</option>
                            <option value="11:30 AM - 12:30 PM">11:30 AM - 12:30 PM</option>
                            <option value="02:00 PM - 03:00 PM">02:00 PM - 03:00 PM</option>
                            <option value="03:30 PM - 04:30 PM">03:30 PM - 04:30 PM</option>
                            <option value="05:00 PM - 06:00 PM">05:00 PM - 06:00 PM</option>
                          </select>
                        </div>
                      </div>

                      <div className="form-group-custom">
                        <label>Consultation Agenda / Notes</label>
                        <textarea 
                          value={bookingForm.notes} 
                          onChange={(e) => setBookingForm(prev => ({ ...prev, notes: e.target.value }))} 
                          placeholder="Describe the tax query or notice requirement you want to discuss..." 
                          rows="4"
                          required
                        ></textarea>
                      </div>

                      <button type="submit" className="btn-hero-primary full-width" disabled={bookingLoading}>
                        {bookingLoading ? (
                          <span><i className="fas fa-spinner fa-spin"></i> Submitting Request...</span>
                        ) : (
                          <span><i className="fas fa-calendar-check"></i> Request Consultation Slot</span>
                        )}
                      </button>
                    </form>
                  </div>
                </div>

                {/* Scheduled Bookings History */}
                <div className="portal-bento-card bookings-list-bento">
                  <div className="bento-card-header">
                    <div className="bento-header-left">
                      <div className="bento-header-icon"><i className="fas fa-history"></i></div>
                      <div className="bento-header-title">
                        <span className="bento-kicker">APPOINTMENT LOG</span>
                        <h3>My Scheduled Sessions</h3>
                      </div>
                    </div>
                  </div>

                  <div className="bento-card-body">
                    {consultations.length === 0 ? (
                      <div className="empty-state-card">
                        <i className="far fa-calendar-times"></i>
                        <p>No booked consultations found. Fill out the scheduler form to reserve your slot.</p>
                      </div>
                    ) : (
                      <div className="appointment-items-stack">
                        {consultations.map(booking => (
                          <div key={booking._id} className="appointment-card">
                            <div className="appointment-card-top">
                              <span className="appointment-service-tag">{booking.serviceType}</span>
                              <span className={`status-pill ${booking.status}`}>{booking.status}</span>
                            </div>
                            <p className="appointment-notes">"{booking.notes}"</p>
                            <div className="appointment-meta-row">
                              <span><i className="far fa-calendar-alt"></i> {new Date(booking.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                              <span><i className="far fa-clock"></i> {booking.timeSlot}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* ========================================================
               TAB: BILLING & INVOICES
               ======================================================== */
            <div className="billing-flow fade-in">
              {/* Executive Hero Banner */}
              <div className="portal-hero-card">
                <div className="hero-atmosphere-orb"></div>
                <div className="hero-text-content">
                  <span className="hero-kicker-badge">
                    <span className="hero-kicker-beacon"></span>
                    <i className="fas fa-receipt"></i>
                    <span>SCOPE-LOCKED RETAINERS &bull; ZERO BILLING SURPRISES</span>
                  </span>
                  <h1>Invoices &amp; Retainer Clearances</h1>
                  <p>Review statutory advisory retainers and clear fees online via UPI, Credit/Debit Cards, or Net Banking powered by Razorpay with 18% GST Input Tax Credit eligibility.</p>
                </div>
                <div className="hero-action-buttons">
                  <button className="btn-hero-primary" onClick={() => setTab('overview')}>
                    <i className="fas fa-chart-pie"></i> View Overview
                  </button>
                </div>
              </div>

              {invoices.length === 0 ? (
                <div className="portal-bento-card empty-vault-box">
                  <div className="empty-icon-wrap"><i className="fas fa-receipt"></i></div>
                  <h3>No Billing Invoices Pending</h3>
                  <p>Invoices generated for audits and retainers will appear here for one-click settlement.</p>
                </div>
              ) : (
                <div className="portal-bento-card vault-table-card">
                  <div className="table-responsive-box">
                    <table className="portal-data-table">
                      <thead>
                        <tr>
                          <th>Invoice &amp; Status</th>
                          <th>Service Description</th>
                          <th>Fee &amp; Due Date</th>
                          <th style={{ textAlign: 'right' }}>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {invoices.map(inv => (
                          <tr key={inv._id}>
                            <td>
                              <div className="table-card-head">
                                <span className="monospace-code">{inv.invoiceNumber}</span>
                                <span className={`status-pill ${inv.status}`}>{inv.status}</span>
                              </div>
                            </td>
                            <td><strong>{inv.serviceName}</strong></td>
                            <td>
                              <span className="table-meta-item">
                                <span className="meta-key">Amount:</span> <strong className="invoice-amount-text">₹{Number(inv.amount).toLocaleString('en-IN')}</strong>
                              </span>
                              &bull; <span className="table-date">Due: {new Date(inv.dueDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                            </td>
                            <td style={{ textAlign: 'right' }}>
                              {inv.status === 'unpaid' ? (
                                <button 
                                  className="btn-pay-razorpay" 
                                  onClick={() => handlePayInvoice(inv._id)}
                                  disabled={paymentProcessing}
                                >
                                  {paymentProcessing && processingInvoiceId === inv._id ? (
                                    <span><i className="fas fa-spinner fa-spin"></i> Processing...</span>
                                  ) : (
                                    <span><i className="fas fa-credit-card"></i> Pay Online</span>
                                  )}
                                </button>
                              ) : (
                                <span className="paid-success-pill"><i className="fas fa-check-circle"></i> Settled</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* ========================================================
          MODAL: EDIT DOCUMENT METADATA
          ======================================================== */}
      {editingDoc && (
        <div className="portal-modal-overlay">
          <div className="portal-modal-window">
            <div className="modal-top-bar">
              <div className="modal-title-wrap">
                <i className="fas fa-edit"></i>
                <h3>Edit Document Details</h3>
              </div>
              <button className="btn-modal-close" onClick={() => setEditingDoc(null)}>&times;</button>
            </div>
            <div className="modal-body-content">
              <div className="form-group-custom">
                <label>Document Name</label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  placeholder="Enter filename"
                />
              </div>
              <div className="form-group-custom">
                <label>Associated Service</label>
                <input
                  type="text"
                  value={editService}
                  onChange={(e) => setEditService(e.target.value)}
                  placeholder="e.g. gst-filing"
                />
              </div>
              <div className="form-group-custom">
                <label><i className="fas fa-sync-alt"></i> Replace File (Optional)</label>
                <input
                  type="file"
                  id="modal-replace-file"
                  accept=".pdf,.jpg,.jpeg,.png,.doc,.docx,.xls,.xlsx"
                  onChange={(e) => setEditFile(e.target.files[0])}
                />
                <label htmlFor="modal-replace-file" className="file-picker-trigger">
                  <i className="fas fa-paperclip"></i> {editFile ? editFile.name : 'Select Replacement File'}
                </label>
              </div>
            </div>
            <div className="modal-bottom-bar">
              <button className="btn-modal-cancel" onClick={() => setEditingDoc(null)}>Cancel</button>
              <button className="btn-hero-primary" disabled={editLoading} onClick={handleSaveEdit}>
                {editLoading ? <><i className="fas fa-spinner fa-spin"></i> Saving...</> : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          MODAL: DELETE CONFIRMATION
          ======================================================== */}
      {deletingDoc && (
        <div className="portal-modal-overlay">
          <div className="portal-modal-window delete-warning-window">
            <div className="modal-top-bar">
              <div className="modal-title-wrap text-danger">
                <i className="fas fa-exclamation-triangle"></i>
                <h3>Delete Document Permanently?</h3>
              </div>
              <button className="btn-modal-close" onClick={() => setDeletingDoc(null)}>&times;</button>
            </div>
            <div className="modal-body-content">
              <p>Are you sure you want to delete <strong>{deletingDoc.originalName}</strong>?</p>
              <span className="warning-sub">This action cannot be undone. The document will be permanently expunged from the audit repository.</span>
            </div>
            <div className="modal-bottom-bar">
              <button className="btn-modal-cancel" onClick={() => setDeletingDoc(null)}>Cancel</button>
              <button className="btn-delete-confirm" disabled={deleteLoading} onClick={handleConfirmDelete}>
                {deleteLoading ? <><i className="fas fa-spinner fa-spin"></i> Deleting...</> : 'Delete Document'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Portal;
