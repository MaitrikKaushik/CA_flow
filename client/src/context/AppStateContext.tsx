import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  DEMO_BUSINESSES,
  DEMO_ROLE_PERSONAS,
  NANDA_DEMO_DATASET,
  SHARMA_DEMO_DATASET,
  type BusinessDemoDataset,
} from '@/mocks/sharmaDemoData';
import { computeHealthScore, syncKPIsWithAccounts } from '@/utils/financialSelectors';
import type {
  AuditTrailEvent,
  BankReconItem,
  BusinessProfile,
  ComplianceTask,
  ExceptionStatus,
  InvoiceItem,
  NotificationItem,
  RiskFinding,
  RolePersona,
  TransactionItem,
  UserRole,
} from '@/types/caflow';
import { AuthService } from '@/services/authService';
import { TransactionService } from '@/services/transactionService';
import { InvoiceService } from '@/services/invoiceService';

export type QuickActionModalType = 'add-transaction' | 'create-invoice' | 'import-csv' | null;

interface AppStateContextValue {
  businesses: BusinessProfile[];
  activeBusiness: BusinessProfile;
  setActiveBusinessId: (id: string) => void;
  updateActiveBusiness: (patch: Partial<BusinessProfile>) => void;
  financialYear: string;
  setFinancialYear: (fy: string) => void;
  role: UserRole;
  setRole: (role: UserRole) => void;
  persona: RolePersona;
  sidebarCollapsed: boolean;
  setSidebarCollapsed: React.Dispatch<React.SetStateAction<boolean>>;
  mobileNavOpen: boolean;
  setMobileNavOpen: React.Dispatch<React.SetStateAction<boolean>>;
  searchOpen: boolean;
  setSearchOpen: React.Dispatch<React.SetStateAction<boolean>>;
  notificationsOpen: boolean;
  setNotificationsOpen: React.Dispatch<React.SetStateAction<boolean>>;
  quickActionModal: QuickActionModalType;
  setQuickActionModal: React.Dispatch<React.SetStateAction<QuickActionModalType>>;
  dataset: BusinessDemoDataset;
  unreadNotificationsCount: number;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  addTransaction: (txn: Omit<TransactionItem, 'id'>) => void;
  addInvoice: (inv: Omit<InvoiceItem, 'id' | 'daysOverdue' | 'paidPaise' | 'status'>) => void;
  markInvoicePaid: (invoiceId: string) => void;
  updateExceptionStatus: (id: string, status: ExceptionStatus, evidenceNote?: string) => void;
  toggleBankReconStatus: (id: string) => void;
  toggleComplianceStatus: (id: string) => void;
  resetDemoState: () => void;
  backendConnected: boolean;
  loadingBackend: boolean;
}

const AppStateContext = createContext<AppStateContextValue | null>(null);

function cloneDataset(source: BusinessDemoDataset): BusinessDemoDataset {
  return JSON.parse(JSON.stringify(source)) as BusinessDemoDataset;
}

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const [businesses, setBusinesses] = useState<BusinessProfile[]>(() =>
    JSON.parse(JSON.stringify(DEMO_BUSINESSES)) as BusinessProfile[]
  );
  const [activeBusinessId, setActiveBusinessId] = useState<string>(DEMO_BUSINESSES[0].id);
  const [financialYear, setFinancialYear] = useState<string>('FY 2026–27');
  const [role, setRole] = useState<UserRole>('OWNER');
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false);
  const [mobileNavOpen, setMobileNavOpen] = useState<boolean>(false);
  const [searchOpen, setSearchOpen] = useState<boolean>(false);
  const [notificationsOpen, setNotificationsOpen] = useState<boolean>(false);
  const [quickActionModal, setQuickActionModal] = useState<QuickActionModalType>(null);
  const [backendConnected, setBackendConnected] = useState<boolean>(false);
  const [loadingBackend, setLoadingBackend] = useState<boolean>(false);

  const [datasetsByBiz, setDatasetsByBiz] = useState<Record<string, BusinessDemoDataset>>(() => ({
    'biz-sharma-mfg': cloneDataset(SHARMA_DEMO_DATASET),
    'biz-nanda-retail': cloneDataset(NANDA_DEMO_DATASET),
  }));

  // Automatic connection to backend on startup
  useEffect(() => {
    let isMounted = true;
    async function initBackend() {
      try {
        setLoadingBackend(true);
        // Attempt login with demo credentials
        const loginRes = await AuthService.login('rajesh@sharmamfg.com', 'Password123!');
        if (!isMounted) return;
        if (loginRes.token) {
          setBackendConnected(true);
          console.info('[CAFlow] Successfully connected to live backend server.');
        }
      } catch {
        if (!isMounted) return;
        setBackendConnected(false);
        console.warn('[CAFlow] Live backend unreachable, operating in resilient offline/demo mode.');
      } finally {
        if (isMounted) setLoadingBackend(false);
      }
    }
    initBackend();
    return () => {
      isMounted = false;
    };
  }, []);

  const activeBusiness = useMemo(
    () => businesses.find((b) => b.id === activeBusinessId) ?? businesses[0],
    [businesses, activeBusinessId]
  );

  const rawDataset = datasetsByBiz[activeBusiness.id] ?? datasetsByBiz['biz-sharma-mfg'];
  const dataset = useMemo<BusinessDemoDataset>(() => {
    const computedHealth = computeHealthScore(rawDataset);
    const syncedKpis = syncKPIsWithAccounts(rawDataset);
    return {
      ...rawDataset,
      healthScore: computedHealth,
      kpis: syncedKpis,
    };
  }, [rawDataset]);
  const persona = DEMO_ROLE_PERSONAS[role];

  const appendAuditEvent = (
    bizId: string,
    action: string,
    module: AuditTrailEvent['module'],
    relatedRecord: string,
    details: string
  ) => {
    const newEvent: AuditTrailEvent = {
      id: `log-${Date.now()}`,
      timestamp: new Date().toISOString(),
      user: DEMO_ROLE_PERSONAS[role].name,
      role,
      action,
      module,
      relatedRecord,
      details,
    };
    setDatasetsByBiz((prev) => ({
      ...prev,
      [bizId]: {
        ...prev[bizId],
        auditTrail: [newEvent, ...prev[bizId].auditTrail],
      },
    }));
  };

  const updateActiveBusiness = (patch: Partial<BusinessProfile>) => {
    setBusinesses((prev) =>
      prev.map((biz) => (biz.id === activeBusiness.id ? { ...biz, ...patch } : biz))
    );
    appendAuditEvent(
      activeBusiness.id,
      'Updated business profile metadata',
      'SYSTEM',
      activeBusiness.id,
      'Modified entity configuration in demo workspace.'
    );
  };

  const markNotificationRead = (id: string) => {
    setDatasetsByBiz((prev) => ({
      ...prev,
      [activeBusiness.id]: {
        ...prev[activeBusiness.id],
        notifications: prev[activeBusiness.id].notifications.map((n: NotificationItem) =>
          n.id === id ? { ...n, read: true } : n
        ),
      },
    }));
  };

  const markAllNotificationsRead = () => {
    setDatasetsByBiz((prev) => ({
      ...prev,
      [activeBusiness.id]: {
        ...prev[activeBusiness.id],
        notifications: prev[activeBusiness.id].notifications.map((n: NotificationItem) => ({
          ...n,
          read: true,
        })),
      },
    }));
  };

  const addTransaction = (txn: Omit<TransactionItem, 'id'>) => {
    const created: TransactionItem = {
      ...txn,
      id: `TXN-${Math.floor(9100 + Math.random() * 899)}`,
    };
    setDatasetsByBiz((prev) => ({
      ...prev,
      [activeBusiness.id]: {
        ...prev[activeBusiness.id],
        transactions: [created, ...prev[activeBusiness.id].transactions],
      },
    }));
    appendAuditEvent(
      activeBusiness.id,
      `Added ${txn.type.toLowerCase()} ${txn.reference}`,
      'ACCOUNTING',
      created.reference,
      `${txn.party} — ${txn.description}`
    );

    // If connected to backend, dispatch asynchronously to backend API
    if (backendConnected) {
      TransactionService.create(activeBusiness.id, {
        date: txn.date,
        reference: txn.reference,
        party: txn.party,
        description: txn.description,
        category: txn.category,
        type: txn.type,
        amountPaise: txn.amountPaise,
        status: txn.status,
      }).catch((err: unknown) => {
        const msg = err instanceof Error ? err.message : String(err);
        console.warn('[CAFlow Backend Sync] Transaction create sync deferred:', msg);
      });
    }
  };

  const addInvoice = (inv: Omit<InvoiceItem, 'id' | 'daysOverdue' | 'paidPaise' | 'status'>) => {
    const createdInvoice: InvoiceItem = {
      ...inv,
      id: `inv-${Date.now()}`,
      paidPaise: 0,
      status: 'UNPAID',
      daysOverdue: 0,
    };
    const linkedTxn: TransactionItem = {
      id: `TXN-${Math.floor(9100 + Math.random() * 899)}`,
      date: inv.issueDate,
      reference: inv.invoiceNumber,
      party: inv.customerName,
      description: `Sales invoice ${inv.invoiceNumber} (incl. GST)`,
      category: 'Sales Revenue',
      type: 'INVOICE',
      amountPaise: inv.totalPaise,
      status: 'POSTED',
    };
    setDatasetsByBiz((prev) => ({
      ...prev,
      [activeBusiness.id]: {
        ...prev[activeBusiness.id],
        invoices: [createdInvoice, ...prev[activeBusiness.id].invoices],
        transactions: [linkedTxn, ...prev[activeBusiness.id].transactions],
        accounts: prev[activeBusiness.id].accounts.map((acc) =>
          acc.code === '1100'
            ? { ...acc, balancePaise: acc.balancePaise + inv.totalPaise }
            : acc
        ),
      },
    }));
    appendAuditEvent(
      activeBusiness.id,
      `Created customer invoice ${inv.invoiceNumber}`,
      'ACCOUNTING',
      inv.invoiceNumber,
      `Billed ${inv.customerName}`
    );

    // If connected to backend, dispatch invoice creation
    if (backendConnected) {
      InvoiceService.create(activeBusiness.id, {
        invoiceNumber: inv.invoiceNumber,
        customerName: inv.customerName,
        issueDate: inv.issueDate,
        dueDate: inv.dueDate,
        taxablePaise: inv.taxablePaise,
        gstPaise: inv.gstPaise,
        totalPaise: inv.totalPaise,
      }).catch((err: unknown) => {
        const msg = err instanceof Error ? err.message : String(err);
        console.warn('[CAFlow Backend Sync] Invoice create sync deferred:', msg);
      });
    }
  };

  const markInvoicePaid = (invoiceId: string) => {
    const targetInv = rawDataset.invoices.find((i) => i.id === invoiceId);
    if (!targetInv || targetInv.status === 'PAID') return;
    const outstandingPaise = Math.max(0, targetInv.totalPaise - targetInv.paidPaise);

    const receiptTxn: TransactionItem = {
      id: `TXN-${Math.floor(9100 + Math.random() * 899)}`,
      date: new Date().toISOString().slice(0, 10),
      reference: `RCPT-${targetInv.invoiceNumber}`,
      party: targetInv.customerName,
      description: `Collection received against ${targetInv.invoiceNumber}`,
      category: 'Accounts Receivable',
      type: 'RECEIPT',
      amountPaise: outstandingPaise,
      status: 'PAID',
    };

    setDatasetsByBiz((prev) => ({
      ...prev,
      [activeBusiness.id]: {
        ...prev[activeBusiness.id],
        invoices: prev[activeBusiness.id].invoices.map((inv) =>
          inv.id === invoiceId
            ? { ...inv, paidPaise: inv.totalPaise, status: 'PAID', daysOverdue: 0 }
            : inv
        ),
        transactions: [receiptTxn, ...prev[activeBusiness.id].transactions],
        accounts: prev[activeBusiness.id].accounts.map((acc) => {
          if (acc.code === '1010') return { ...acc, balancePaise: acc.balancePaise + outstandingPaise };
          if (acc.code === '1100') return { ...acc, balancePaise: Math.max(0, acc.balancePaise - outstandingPaise) };
          return acc;
        }),
      },
    }));

    appendAuditEvent(
      activeBusiness.id,
      `Recorded receipt for ${targetInv.invoiceNumber}`,
      'ACCOUNTING',
      targetInv.invoiceNumber,
      `Collected from ${targetInv.customerName}`
    );

    // If connected to backend, dispatch payment record
    if (backendConnected) {
      InvoiceService.recordPayment(activeBusiness.id, invoiceId, {
        amountPaise: outstandingPaise,
      }).catch((err: unknown) => {
        const msg = err instanceof Error ? err.message : String(err);
        console.warn('[CAFlow Backend Sync] Record payment sync deferred:', msg);
      });
    }
  };

  const updateExceptionStatus = (
    id: string,
    status: ExceptionStatus,
    evidenceNote?: string
  ) => {
    setDatasetsByBiz((prev) => ({
      ...prev,
      [activeBusiness.id]: {
        ...prev[activeBusiness.id],
        riskFindings: prev[activeBusiness.id].riskFindings.map((item: RiskFinding) =>
          item.id === id
            ? {
                ...item,
                status,
                evidenceNote: evidenceNote ?? item.evidenceNote,
              }
            : item
        ),
      },
    }));
    appendAuditEvent(
      activeBusiness.id,
      `Changed exception status to ${status}`,
      'AUDIT',
      id,
      evidenceNote ? `Note: ${evidenceNote}` : 'Updated in Audit & Exceptions'
    );
  };

  const toggleBankReconStatus = (id: string) => {
    setDatasetsByBiz((prev) => ({
      ...prev,
      [activeBusiness.id]: {
        ...prev[activeBusiness.id],
        bankReconItems: prev[activeBusiness.id].bankReconItems.map((row: BankReconItem) =>
          row.id === id
            ? {
                ...row,
                status: row.status === 'MATCHED' ? 'UNMATCHED' : 'MATCHED',
              }
            : row
        ),
      },
    }));
    appendAuditEvent(
      activeBusiness.id,
      'Toggled bank reconciliation status (Demo)',
      'AUDIT',
      id,
      'Updated match status in Bank Reconciliation workspace.'
    );
  };

  const toggleComplianceStatus = (id: string) => {
    setDatasetsByBiz((prev) => ({
      ...prev,
      [activeBusiness.id]: {
        ...prev[activeBusiness.id],
        complianceTasks: prev[activeBusiness.id].complianceTasks.map((task: ComplianceTask) =>
          task.id === id
            ? {
                ...task,
                status: task.status === 'COMPLETED' ? 'DUE_SOON' : 'COMPLETED',
              }
            : task
        ),
      },
    }));
  };

  const resetDemoState = () => {
    setBusinesses(JSON.parse(JSON.stringify(DEMO_BUSINESSES)) as BusinessProfile[]);
    setDatasetsByBiz({
      'biz-sharma-mfg': cloneDataset(SHARMA_DEMO_DATASET),
      'biz-nanda-retail': cloneDataset(NANDA_DEMO_DATASET),
    });
    setFinancialYear('FY 2026–27');
  };

  const unreadNotificationsCount = useMemo(
    () => dataset.notifications.filter((n) => !n.read).length,
    [dataset.notifications]
  );

  return (
    <AppStateContext.Provider
      value={{
        businesses,
        activeBusiness,
        setActiveBusinessId,
        updateActiveBusiness,
        financialYear,
        setFinancialYear,
        role,
        setRole,
        persona,
        sidebarCollapsed,
        setSidebarCollapsed,
        mobileNavOpen,
        setMobileNavOpen,
        searchOpen,
        setSearchOpen,
        notificationsOpen,
        setNotificationsOpen,
        quickActionModal,
        setQuickActionModal,
        dataset,
        unreadNotificationsCount,
        markNotificationRead,
        markAllNotificationsRead,
        addTransaction,
        addInvoice,
        markInvoicePaid,
        updateExceptionStatus,
        toggleBankReconStatus,
        toggleComplianceStatus,
        resetDemoState,
        backendConnected,
        loadingBackend,
      }}
    >
      {children}
    </AppStateContext.Provider>
  );
}

export function useAppState(): AppStateContextValue {
  const ctx = useContext(AppStateContext);
  if (!ctx) {
    throw new Error('useAppState must be used within AppStateProvider');
  }
  return ctx;
}
