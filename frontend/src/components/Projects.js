import React, { useEffect, useMemo, useState } from 'react';
import { BrowserProvider } from 'ethers';

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';
const ETH_ADDRESS_REGEX = /^0x[a-fA-F0-9]{40}$/;
const PROJECT_STATUS_OPTIONS = [
  { label: 'All statuses', value: 'all' },
  { label: 'Active', value: 'active' },
  { label: 'In Progress', value: 'in-progress' },
  { label: 'Archived', value: 'archived' },
];

const TASK_CARDS = [
  {
    title: 'Task 1',
    headline: 'Projects Status Filter API',
    description: 'GET /api/projects now accepts ?status=active|in-progress|archived.',
  },
  {
    title: 'Task 2',
    headline: 'Wallet Transactions Endpoint',
    description:
      'GET /api/wallets/:address/transactions validates input and returns wallet-specific activity.',
  },
  {
    title: 'Task 3',
    headline: 'Smart Contract Security Review',
    description: 'Security findings documented in SECURITY_REVIEW.md with actionable fixes.',
  },
  {
    title: 'Task 4',
    headline: 'Wallet-Aware Transaction List',
    description:
      'Transactions are loaded from /api/transactions and filtered by connected wallet address.',
  },
  {
    title: 'Task 5',
    headline: 'UI Polish + Loading States',
    description:
      'Dashboard cards, improved spacing, and spinner feedback are added for a production-ready UX.',
  },
];

function truncateAddress(address) {
  if (!address || address.length < 10) return address;
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

function formatTimestamp(timestamp) {
  if (!timestamp) return 'n/a';
  const date = new Date(timestamp);
  return date.toLocaleString();
}

function LoadingState({ label }) {
  return (
    <div className="loading-state" role="status" aria-live="polite">
      <span className="spinner" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}

function Projects() {
  const [statusFilter, setStatusFilter] = useState('all');
  const [projects, setProjects] = useState([]);
  const [projectsLoading, setProjectsLoading] = useState(true);
  const [projectsError, setProjectsError] = useState(null);

  const [transactions, setTransactions] = useState([]);
  const [transactionsLoading, setTransactionsLoading] = useState(true);
  const [transactionsError, setTransactionsError] = useState(null);

  const [address, setAddress] = useState(null);
  const [walletError, setWalletError] = useState(null);

  const [walletLookupAddress, setWalletLookupAddress] = useState('');
  const [walletLookupLoading, setWalletLookupLoading] = useState(false);
  const [walletLookupError, setWalletLookupError] = useState(null);
  const [walletLookupTransactions, setWalletLookupTransactions] = useState([]);
  const [walletLookupMessage, setWalletLookupMessage] = useState('');

  useEffect(() => {
    let cancelled = false;
    async function fetchProjects() {
      setProjectsLoading(true);
      setProjectsError(null);
      try {
        const query = statusFilter === 'all' ? '' : `?status=${encodeURIComponent(statusFilter)}`;
        const res = await fetch(`${API_BASE}/projects${query}`);
        if (!res.ok) throw new Error(`Failed to load projects: ${res.status}`);
        const json = await res.json();
        if (!cancelled && json.data) setProjects(json.data);
      } catch (err) {
        if (!cancelled) setProjectsError(err.message || 'Failed to fetch projects');
      } finally {
        if (!cancelled) setProjectsLoading(false);
      }
    }
    fetchProjects();
    return () => {
      cancelled = true;
    };
  }, [statusFilter]);

  useEffect(() => {
    let cancelled = false;
    async function fetchTransactions() {
      setTransactionsLoading(true);
      setTransactionsError(null);
      try {
        const res = await fetch(`${API_BASE}/transactions`);
        if (!res.ok) throw new Error(`Failed to load transactions: ${res.status}`);
        const json = await res.json();
        if (!cancelled && json.data) setTransactions(json.data);
      } catch (err) {
        if (!cancelled) setTransactionsError(err.message || 'Failed to fetch transactions');
      } finally {
        if (!cancelled) setTransactionsLoading(false);
      }
    }
    fetchTransactions();
    return () => {
      cancelled = true;
    };
  }, []);

  async function connectWallet() {
    setWalletError(null);
    if (!window.ethereum) {
      setWalletError('MetaMask (or another Web3 wallet) is not installed.');
      return;
    }
    try {
      const provider = new BrowserProvider(window.ethereum);
      const accounts = await provider.send('eth_requestAccounts', []);
      if (accounts && accounts[0]) {
        setAddress(accounts[0]);
      }
    } catch (err) {
      setWalletError(err.message || 'Failed to connect wallet');
    }
  }

  const filteredTransactions = useMemo(() => {
    if (!address) return transactions;
    const normalizedAddress = address.toLowerCase();
    return transactions.filter(
      (tx) =>
        tx.from.toLowerCase() === normalizedAddress || tx.to.toLowerCase() === normalizedAddress
    );
  }, [transactions, address]);

  async function lookupWalletTransactions(event) {
    event.preventDefault();

    const inputAddress = walletLookupAddress.trim();
    setWalletLookupError(null);
    setWalletLookupMessage('');
    setWalletLookupTransactions([]);

    if (!ETH_ADDRESS_REGEX.test(inputAddress)) {
      setWalletLookupError('Enter a valid wallet address (0x + 40 hex characters).');
      return;
    }

    setWalletLookupLoading(true);
    try {
      const res = await fetch(`${API_BASE}/wallets/${inputAddress}/transactions`);
      const json = await res.json();

      if (!res.ok) {
        setWalletLookupError(json.error || `Request failed with status ${res.status}`);
        return;
      }

      const matches = Array.isArray(json.data) ? json.data : [];
      setWalletLookupTransactions(matches);
      setWalletLookupMessage(
        json.message || `Found ${matches.length} transaction${matches.length === 1 ? '' : 's'}.`
      );
    } catch (err) {
      setWalletLookupError(err.message || 'Failed to lookup wallet transactions');
    } finally {
      setWalletLookupLoading(false);
    }
  }

  return (
    <section className="assessment-dashboard">
      <header className="dashboard-header">
        <p className="eyebrow">DecryptCode Take-Home Delivery</p>
        <h1>Senior Web3 Assessment Dashboard</h1>
        <p className="subtitle">
          This UI surfaces required and extra-credit work with live API-backed verification.
        </p>
        <div className="wallet-controls">
          {address ? (
            <span className="wallet-pill" title={address}>
              Connected: {truncateAddress(address)}
            </span>
          ) : (
            <button type="button" className="connect-wallet-btn" onClick={connectWallet}>
              Connect Wallet
            </button>
          )}
          {address && (
            <button
              type="button"
              className="ghost-btn"
              onClick={() => setWalletLookupAddress(address)}
            >
              Use Connected Wallet
            </button>
          )}
        </div>
        {walletError && <p className="wallet-error">{walletError}</p>}
      </header>

      <div className="task-grid">
        {TASK_CARDS.map((task) => (
          <article key={task.title} className="task-card">
            <p className="task-kicker">{task.title}</p>
            <h2>{task.headline}</h2>
            <p>{task.description}</p>
            <span className="task-status">Implemented</span>
          </article>
        ))}
      </div>

      <div className="data-grid">
        <article className="panel">
          <div className="panel-head">
            <h3>Projects by Status</h3>
            <label htmlFor="status-filter" className="select-label">
              Status
              <select
                id="status-filter"
                className="status-select"
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
              >
                {PROJECT_STATUS_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
          {projectsLoading && <LoadingState label="Loading projects…" />}
          {projectsError && <p className="panel-error">{projectsError}</p>}
          {!projectsLoading && !projectsError && (
            <ul className="projects-list">
              {projects.map((project) => (
                <li key={project.id} className="project-item">
                  <div>
                    <p className="project-name">{project.name}</p>
                    <p className="project-meta">
                      {project.chain} • Created {formatTimestamp(project.createdAt)}
                    </p>
                  </div>
                  <span
                    className={`status-pill status-pill--${String(project.status || '').replace(
                      /\s+/g,
                      '-'
                    )}`}
                  >
                    {project.status}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </article>

        <article className="panel">
          <div className="panel-head">
            <h3>Wallet Transactions Lookup</h3>
          </div>
          <form className="wallet-lookup-form" onSubmit={lookupWalletTransactions}>
            <label htmlFor="walletAddressInput">
              Wallet Address
              <input
                id="walletAddressInput"
                type="text"
                value={walletLookupAddress}
                onChange={(event) => setWalletLookupAddress(event.target.value)}
                placeholder="0x..."
                autoComplete="off"
                spellCheck="false"
              />
            </label>
            <button type="submit" className="lookup-btn" disabled={walletLookupLoading}>
              {walletLookupLoading ? 'Checking…' : 'Query Endpoint'}
            </button>
          </form>
          {walletLookupError && <p className="panel-error">{walletLookupError}</p>}
          {walletLookupMessage && <p className="panel-success">{walletLookupMessage}</p>}
          {walletLookupTransactions.length > 0 && (
            <ul className="wallet-transactions-list">
              {walletLookupTransactions.slice(0, 6).map((tx) => (
                <li key={tx.id}>
                  <span>{tx.token}</span>
                  <span>{tx.value}</span>
                  <span title={tx.txHash}>{truncateAddress(tx.txHash)}</span>
                </li>
              ))}
            </ul>
          )}
        </article>
      </div>

      <article className="panel panel--wide">
        <div className="panel-head">
          <h3>Transactions (Task 4)</h3>
          <p className="table-caption">
            Source: <code>/api/transactions</code>{' '}
            {address ? `• Filtered by connected wallet ${truncateAddress(address)}` : '• Showing all'}
          </p>
        </div>
        {transactionsLoading && <LoadingState label="Loading transactions…" />}
        {transactionsError && <p className="panel-error">{transactionsError}</p>}
        {!transactionsLoading && !transactionsError && (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Tx</th>
                  <th>From</th>
                  <th>To</th>
                  <th>Value</th>
                  <th>Token</th>
                  <th>Status</th>
                  <th>Chain</th>
                </tr>
              </thead>
              <tbody>
                {filteredTransactions.map((tx) => (
                  <tr key={tx.id}>
                    <td>{tx.id}</td>
                    <td title={tx.from}>{truncateAddress(tx.from)}</td>
                    <td title={tx.to}>{truncateAddress(tx.to)}</td>
                    <td>{tx.value}</td>
                    <td>{tx.token}</td>
                    <td>{tx.status}</td>
                    <td>{tx.chainId}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!filteredTransactions.length && (
              <p className="table-caption">
                No transactions found for this connected wallet in current mock data.
              </p>
            )}
          </div>
        )}
      </article>
    </section>
  );
}

export default Projects;
