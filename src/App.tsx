
import { useEffect, useState } from 'react';
import './App.css';

type Status = 'Pending' | 'Processing' | 'Approved';

type Document = {
  trackingId: string;
  userName: string;
  documentName: string;
  submittedDate: string;
  status: Status;
  remarks: string;
};

const remarksByStatus: Record<Status, string> = {
  Pending: 'Your document request is waiting for review.',
  Processing: 'Your document is currently being processed. Please wait for further updates.',
  Approved: 'Your document request has been approved. You may now claim your document.',
};

const initialDocuments: Document[] = [
  {
    trackingId: 'DOC-2026-001',
    userName: 'Jane Doe',
    documentName: 'Certificate of Enrollment',
    submittedDate: 'October 20, 2026',
    status: 'Processing',
    remarks: remarksByStatus.Processing,
  },
  {
    trackingId: 'DOC-2026-002',
    userName: 'John Smith',
    documentName: 'Transcript of Records',
    submittedDate: 'October 22, 2026',
    status: 'Approved',
    remarks: remarksByStatus.Approved,
  },
  {
    trackingId: 'DOC-2026-003',
    userName: 'Alice Johnson',
    documentName: 'Certificate of Good Moral',
    submittedDate: 'October 25, 2026',
    status: 'Pending',
    remarks: remarksByStatus.Pending,
  },
];

const STORAGE_KEY = 'document-tracking-records';

const formatDate = (isoDate: string) => {
  if (!isoDate) return '';

  const [year, month, day] = isoDate.split('-').map(Number);
  const date = new Date(year, month - 1, day);

  return date.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
};

const todayISO = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
};

function App() {
  const [documents, setDocuments] = useState<Document[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : initialDocuments;
    } catch {
      return initialDocuments;
    }
  });

  const [trackingId, setTrackingId] = useState('');
  const [result, setResult] = useState<Document | null>(null);
  const [message, setMessage] = useState('');
  const [editStatus, setEditStatus] = useState<Status>('Pending');
  const [savedNote, setSavedNote] = useState('');

  const [newUserName, setNewUserName] = useState('');
  const [newDocName, setNewDocName] = useState('');
  const [newDate, setNewDate] = useState('');
  const [newStatus, setNewStatus] = useState<Status>('Pending');
  const [createMessage, setCreateMessage] = useState('');
  const [lastCreatedId, setLastCreatedId] = useState('');

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeModal, setActiveModal] = useState<'none' | 'create' | 'all'>('none');

  // Save records locally whenever they change.
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(documents));
  }, [documents]);

  const generateTrackingId = () => {
    const year = new Date().getFullYear();

    const numbers = documents
      .map((doc) => {
        const match = doc.trackingId.match(/^DOC-\d{4}-(\d+)$/);
        return match ? Number(match[1]) : 0;
      });

    const nextNumber = String(
      (numbers.length ? Math.max(...numbers) : 0) + 1
    ).padStart(3, '0');

    return `DOC-${year}-${nextNumber}`;
  };

  const checkStatus = () => {
    setSavedNote('');

    if (!trackingId.trim()) {
      setResult(null);
      setMessage('Please enter your tracking ID first.');
      return;
    }

    const found = documents.find(
      (doc) =>
        doc.trackingId.toLowerCase() === trackingId.trim().toLowerCase()
    );

    if (found) {
      setResult(found);
      setEditStatus(found.status);
      setMessage('');
    } else {
      setResult(null);
      setMessage(
        'Oops! We could not find your document. Please check your tracking ID.'
      );
    }
  };

  const clearForm = () => {
    setTrackingId('');
    setResult(null);
    setMessage('');
    setSavedNote('');
  };

  const saveStatus = () => {
    if (!result) return;

    const updated: Document = {
      ...result,
      status: editStatus,
      remarks: remarksByStatus[editStatus],
    };

    setDocuments((prev) =>
      prev.map((doc) =>
        doc.trackingId === updated.trackingId ? updated : doc
      )
    );

    setResult(updated);
    setSavedNote(`Status successfully updated to "${editStatus}".`);
  };

  const handleAllDocsStatusChange = (
    id: string,
    status: Status
  ) => {
    setDocuments((prev) =>
      prev.map((doc) =>
        doc.trackingId === id
          ? {
              ...doc,
              status,
              remarks: remarksByStatus[status],
            }
          : doc
      )
    );

    if (result?.trackingId === id) {
      setResult({
        ...result,
        status,
        remarks: remarksByStatus[status],
      });
      setEditStatus(status);
    }
  };

  const createRequest = () => {
    setCreateMessage('');
    setLastCreatedId('');

    if (
      !newUserName.trim() ||
      !newDocName.trim() ||
      !newDate
    ) {
      setCreateMessage(
        'Please fill in your name, document name, and date.'
      );
      return;
    }

    if (newDate > todayISO()) {
      setCreateMessage('Submission date cannot be in the future.');
      return;
    }

    const newId = generateTrackingId();

    const newDoc: Document = {
      trackingId: newId,
      userName: newUserName.trim(),
      documentName: newDocName.trim(),
      submittedDate: formatDate(newDate),
      status: newStatus,
      remarks: remarksByStatus[newStatus],
    };

    setDocuments((prev) => [...prev, newDoc]);

    setLastCreatedId(newId);
    setCreateMessage(`Request created successfully! Tracking ID: ${newId}`);

    setNewUserName('');
    setNewDocName('');
    setNewDate('');
    setNewStatus('Pending');
  };

  const openModal = (type: 'create' | 'all') => {
    setIsMenuOpen(false);
    setActiveModal(type);

    if (type === 'create') {
      setNewUserName('');
      setNewDocName('');
      setNewDate('');
      setNewStatus('Pending');
      setCreateMessage('');
      setLastCreatedId('');
    }
  };

  const closeModal = () => setActiveModal('none');

  return (
    <div className="app">
      {/* NAVBAR */}
      <nav className="navbar">
        <div className="brand">
          <div className="brand-icon">✿</div>
          <div>
            <h2>Document Portal</h2>
            <p>DOCUMENT TRACKING SYSTEM</p>
          </div>
        </div>

        <span className="nav-label">TRACK YOUR REQUEST</span>
      </nav>

      <main className="main-container">
        {/* INTRO */}
        <section className="intro">
          <span className="eyebrow">WELCOME TO OUR DOCUMENT PORTAL</span>
          <h1>
            Check My <span>Document</span> Status
          </h1>
          <p>
            Stay updated with your document requests.
            Enter your tracking ID to see the latest status of your document.
          </p>
        </section>

        {/* SEARCH */}
        <section className="search-card">
          <div className="card-heading">
            <div>
              <span className="small-label">DOCUMENT TRACKING</span>
              <h2>Find your request</h2>
            </div>
            <div className="flower">✿</div>
          </div>

          <label htmlFor="tracking">Your tracking ID</label>

          <div className="input-wrapper">
            <span>♡</span>
            <input
              id="tracking"
              type="text"
              placeholder="e.g. DOC-2026-001"
              value={trackingId}
              onChange={(e) => setTrackingId(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') checkStatus();
              }}
            />
          </div>

          <div className="button-group">
            <button className="search-button" onClick={checkStatus}>
              Check My Status <span>→</span>
            </button>

            <button className="reset-button" onClick={clearForm}>
              Clear
            </button>
          </div>

          {message && <div className="message">♡ {message}</div>}

          <p className="privacy-note">
            ♡ Your tracking information is important to us.
          </p>
        </section>

        {/* RESULT */}
        {result && (
          <section className="result-card">
            <div className="result-top">
              <div>
                <span className="small-label">REQUEST DETAILS</span>
                <h2>Your document update</h2>
              </div>

              <span className={`status-badge ${result.status.toLowerCase()}`}>
                {result.status}
              </span>
            </div>

            <div className="document-details">
              <div className="detail-row">
                <span>♡ Name</span>
                <strong>{result.userName}</strong>
              </div>

              <div className="detail-row">
                <span>♡ Tracking ID</span>
                <strong>{result.trackingId}</strong>
              </div>

              <div className="detail-row">
                <span>♡ Document Name</span>
                <strong>{result.documentName}</strong>
              </div>

              <div className="detail-row">
                <span>♡ Date Submitted</span>
                <strong>{result.submittedDate}</strong>
              </div>

              <div className="detail-row">
                <span>♡ Current Status</span>
                <strong>{result.status}</strong>
              </div>
            </div>

            <div className="remarks">
              <span>✿ A little update</span>
              <p>{result.remarks}</p>
            </div>

            {/* STATUS EDITOR */}
            <div className="status-editor">
              <div className="status-editor-heading">
                <span className="small-label">UPDATE STATUS</span>
                <span className="editor-flower">✿</span>
              </div>

              <p className="editor-hint">
                ♡ Choose a new status for this request.
              </p>

              <div className="status-options">
                {(['Pending', 'Processing', 'Approved'] as Status[]).map(
                  (option) => (
                    <button
                      key={option}
                      type="button"
                      className={`status-option ${option.toLowerCase()} ${
                        editStatus === option ? 'selected' : ''
                      }`}
                      onClick={() => {
                        setEditStatus(option);
                        setSavedNote('');
                      }}
                    >
                      <span className="option-icon">
                        {option === 'Pending' && '◷'}
                        {option === 'Processing' && '↻'}
                        {option === 'Approved' && '✓'}
                      </span>
                      {option}
                    </button>
                  )
                )}
              </div>

              <button className="save-button" onClick={saveStatus}>
                Save Status <span>✿</span>
              </button>

              {savedNote && (
                <p className="saved-note">♡ {savedNote}</p>
              )}
            </div>
          </section>
        )}

        {/* STATUS GUIDE */}
        <section className="status-guide">
          <div className="guide-heading">
            <div>
              <span className="small-label">STATUS EXPLAINED</span>
              <h2>Know Your Status</h2>
            </div>
            <span className="guide-flower">♡</span>
          </div>

          <div className="guide-row">
            <span className="guide-icon pending-icon">◷</span>
            <div>
              <strong>Pending</strong>
              <p>Your document is waiting for review.</p>
            </div>
          </div>

          <div className="guide-row">
            <span className="guide-icon processing-icon">↻</span>
            <div>
              <strong>Processing</strong>
              <p>Your document is currently being processed.</p>
            </div>
          </div>

          <div className="guide-row">
            <span className="guide-icon approved-icon">✓</span>
            <div>
              <strong>Approved</strong>
              <p>Your document request has been approved.</p>
            </div>
          </div>
        </section>

        <div className="bottom-note">
          <span>✿</span>
          <p>Making document tracking simple and convenient.</p>
        </div>
      </main>

      {/* FOOTER */}
      <footer>
        <p>© {new Date().getFullYear()} Document Tracking System | All Rights Reserved</p>
      </footer>

      {/* FLOATING MENU */}
      {isMenuOpen && (
        <div
          className="menu-overlay"
          onClick={() => setIsMenuOpen(false)}
        />
      )}

      <div className="fab-container">
        {isMenuOpen && (
          <div className="fab-menu">
            <button className="fab-item" onClick={() => openModal('create')}>
              <span className="fab-icon">✿</span>
              Create Request
            </button>

            <button className="fab-item" onClick={() => openModal('all')}>
              <span className="fab-icon">♡</span>
              Show All Documents
            </button>
          </div>
        )}

        <button
          className={`fab-button ${isMenuOpen ? 'active' : ''}`}
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          aria-label="Open menu"
        >
          <span className="fab-dots">⋮</span>
        </button>
      </div>

      {/* CREATE REQUEST MODAL */}
      {activeModal === 'create' && (
        <div className="modal-backdrop" onClick={closeModal}>
          <div
            className="modal-content create-modal-content"
            onClick={(e) => e.stopPropagation()}
          >
            <button className="modal-close" onClick={closeModal}>
              ✕
            </button>

            <section className="create-card">
              <div className="card-heading">
                <div>
                  <span className="small-label">NEW REQUEST</span>
                  <h2>Create a request</h2>
                </div>
                <div className="flower">✿</div>
              </div>

              <div className="create-form">
                <div className="create-heading">
                  <span className="small-label">DOCUMENT DETAILS</span>
                </div>

                <div className="auto-id-display">
                  <span className="small-label">
                    AUTO-GENERATED TRACKING ID
                  </span>
                  <strong>{generateTrackingId()}</strong>
                </div>

                <label htmlFor="userName">Full Name</label>
                <div className="input-wrapper">
                  <span>♡</span>
                  <input
                    id="userName"
                    type="text"
                    placeholder="e.g. Maria Clara"
                    value={newUserName}
                    onChange={(e) => setNewUserName(e.target.value)}
                  />
                </div>

                <label htmlFor="docName">Document Name</label>
                <div className="input-wrapper">
                  <span>✿</span>
                  <input
                    id="docName"
                    type="text"
                    placeholder="e.g. Certificate of Enrollment"
                    value={newDocName}
                    onChange={(e) => setNewDocName(e.target.value)}
                  />
                </div>

                <label htmlFor="docDate">Date Submitted</label>
                <div className="input-wrapper">
                  <span>♡</span>
                  <input
                    id="docDate"
                    type="date"
                    value={newDate}
                    max={todayISO()}
                    onChange={(e) => setNewDate(e.target.value)}
                  />
                </div>

                <label htmlFor="docStatus">Current Status</label>
                <div className="input-wrapper select-wrapper">
                  <span>◷</span>
                  <select
                    id="docStatus"
                    value={newStatus}
                    onChange={(e) =>
                      setNewStatus(e.target.value as Status)
                    }
                  >
                    <option value="Pending">Pending</option>
                    <option value="Processing">Processing</option>
                    <option value="Approved">Approved</option>
                  </select>
                </div>

                <button
                  className="search-button create-submit"
                  onClick={createRequest}
                >
                  Submit Request <span>→</span>
                </button>

                {createMessage && (
                  <div className="message">
                    ♡ {createMessage}

                    {lastCreatedId && (
                      <button
                        className="use-id-button"
                        onClick={() => {
                          setTrackingId(lastCreatedId);
                          closeModal();
                          setResult(null);
                          setMessage('');
                        }}
                      >
                        Use {lastCreatedId}
                      </button>
                    )}
                  </div>
                )}
              </div>
            </section>
          </div>
        </div>
      )}

      {/* ALL DOCUMENTS MODAL */}
      {activeModal === 'all' && (
        <div className="modal-backdrop" onClick={closeModal}>
          <div
            className="modal-content all-docs-modal-content"
            onClick={(e) => e.stopPropagation()}
          >
            <button className="modal-close" onClick={closeModal}>
              ✕
            </button>

            <div className="all-docs-header">
              <span className="small-label">ALL RECORDS</span>
              <h2>User Documents</h2>
              <p>
                Viewing all submitted requests in the system.
              </p>
              <span className="total-records">
                Total Documents: {documents.length}
              </span>
            </div>

            <div className="all-docs-list">
              {documents.length === 0 ? (
                <p className="empty-docs">No documents found.</p>
              ) : (
                documents.map((doc) => (
                  <div key={doc.trackingId} className="doc-list-item">
                    <div className="doc-list-info">
                      <h4>{doc.documentName}</h4>
                      <p>
                        <strong>{doc.userName}</strong> • {doc.trackingId}
                      </p>
                      <p className="submitted-text">
                        Submitted: {doc.submittedDate}
                      </p>
                    </div>

                    <div className="all-docs-status-wrapper">
                      <select
                        className={`all-docs-status-select ${doc.status.toLowerCase()}`}
                        value={doc.status}
                        onChange={(e) =>
                          handleAllDocsStatusChange(
                            doc.trackingId,
                            e.target.value as Status
                          )
                        }
                        aria-label={`Status for ${doc.trackingId}`}
                      >
                        <option value="Pending">Pending</option>
                        <option value="Processing">Processing</option>
                        <option value="Approved">Approved</option>
                      </select>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
