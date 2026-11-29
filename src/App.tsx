/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { AuthScreen } from './components/AuthScreen';
import { Layout } from './components/Layout';
import { DashboardView } from './components/DashboardView';
import { MarketAnalysisView } from './components/MarketAnalysisView';
import { RiskDetectionView } from './components/RiskDetectionView';
import { CsvAnalysisView } from './components/CsvAnalysisView';
import { PaperTradingView } from './components/PaperTradingView';
import { HistoryView } from './components/HistoryView';
import { ReportsView } from './components/ReportsView';
import { SettingsView } from './components/SettingsView';
import { apiRequest, setAuthToken } from './utils/api';
import type {
  ActiveTab,
  CsvAnalysisReport,
  MarketAnalysisReport,
  PublicUser,
  RiskAssessmentReport,
} from './types';

const VALID_TABS: ActiveTab[] = ['dashboard', 'market', 'risk', 'csv', 'paper', 'history', 'reports', 'settings'];

function getTabFromHash(): ActiveTab {
  const hash = window.location.hash.replace(/^#\/?/, '').toLowerCase();
  if (VALID_TABS.includes(hash as ActiveTab)) {
    return hash as ActiveTab;
  }
  return 'dashboard';
}

export default function App() {
  const [user, setUser] = useState<PublicUser | null>(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

  // Cross-view saved report loading & Market -> Risk bridge
  const [openedMarketReport, setOpenedMarketReport] = useState<MarketAnalysisReport | null>(null);
  const [openedRiskReport, setOpenedRiskReport] = useState<RiskAssessmentReport | null>(null);
  const [openedCsvReport, setOpenedCsvReport] = useState<CsvAnalysisReport | null>(null);
  const [riskPresetFromMarket, setRiskPresetFromMarket] = useState<{
    symbol: string;
    direction: 'BUY' | 'SELL';
    entryPrice: number;
    stopLoss: number;
    takeProfit: number;
  } | null>(null);

  // Sync Tailwind dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  // Restore HttpOnly Remember-Me session if valid on load
  useEffect(() => {
    let active = true;
    apiRequest<{ user: PublicUser; token?: string }>('/api/auth/me')
      .then((res) => {
        if (!active) return;
        if (res.token) setAuthToken(res.token);
        setUser(res.user);
        setTheme(res.user.theme || 'dark');
        setActiveTab(getTabFromHash());
      })
      .catch(() => {
        if (!active) return;
        setUser(null);
        // Protect dashboard routes: redirect unauthenticated hash URLs cleanly back to login
        if (window.location.hash && window.location.hash !== '#/login') {
          window.history.replaceState(null, '', '#/login');
        }
      })
      .finally(() => {
        if (active) setCheckingSession(false);
      });

    return () => {
      active = false;
    };
  }, []);

  // Listen to browser hash changes while authenticated
  useEffect(() => {
    const onHashChange = () => {
      if (!user) {
        if (window.location.hash && window.location.hash !== '#/login') {
          window.history.replaceState(null, '', '#/login');
        }
        return;
      }
      setActiveTab(getTabFromHash());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [user]);

  const navigateTo = (tab: ActiveTab) => {
    setActiveTab(tab);
    window.history.replaceState(null, '', `#/${tab}`);
  };

  const handleAuthenticated = (loggedInUser: PublicUser) => {
    setUser(loggedInUser);
    setTheme(loggedInUser.theme || 'dark');
    navigateTo('dashboard');
  };

  const handleLogout = async () => {
    try {
      await apiRequest('/api/auth/logout', { method: 'POST' });
    } catch {
      // Clear client state regardless
    }
    setAuthToken(null);
    setUser(null);
    setOpenedMarketReport(null);
    setOpenedRiskReport(null);
    setOpenedCsvReport(null);
    window.history.replaceState(null, '', '#/login');
  };

  const handleToggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    if (user) {
      apiRequest<{ user: PublicUser }>('/api/settings/profile', {
        method: 'PUT',
        body: {
          fullName: user.fullName,
          baseCurrency: user.baseCurrency,
          theme: next,
          notifications: user.notifications,
        },
      })
        .then((res) => setUser(res.user))
        .catch(() => {});
    }
  };

  const handleOpenSavedReport = async (type: 'market' | 'risk' | 'csv', id: number) => {
    try {
      const res = await apiRequest<{ type: string; report: unknown }>(`/api/history/${type}/${id}`);
      if (type === 'market') {
        setOpenedMarketReport(res.report as MarketAnalysisReport);
        navigateTo('market');
      } else if (type === 'risk') {
        setOpenedRiskReport(res.report as RiskAssessmentReport);
        navigateTo('risk');
      } else if (type === 'csv') {
        setOpenedCsvReport(res.report as CsvAnalysisReport);
        navigateTo('csv');
      }
    } catch {
      // Ignore if deleted
    }
  };

  if (checkingSession) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-[#0A0E17] text-slate-600 dark:text-slate-400">
        <div className="flex flex-col items-center gap-3">
          <div className="w-6 h-6 border-2 border-sky-500 border-t-transparent rounded-full animate-spin" />
          <div className="text-xs font-medium">Verifying secure session...</div>
        </div>
      </div>
    );
  }

  if (!user) {
    return <AuthScreen onAuthenticated={handleAuthenticated} />;
  }

  return (
    <Layout
      user={user}
      activeTab={activeTab}
      onNavigate={navigateTo}
      onLogout={handleLogout}
      theme={theme}
      onToggleTheme={handleToggleTheme}
    >
      {activeTab === 'dashboard' && (
        <DashboardView
          user={user}
          onNavigate={navigateTo}
          onOpenSavedReport={handleOpenSavedReport}
        />
      )}

      {activeTab === 'market' && (
        <MarketAnalysisView
          initialReport={openedMarketReport}
          onSendToRiskChecker={(preset) => {
            setRiskPresetFromMarket(preset);
            setOpenedRiskReport(null);
            navigateTo('risk');
          }}
        />
      )}

      {activeTab === 'risk' && (
        <RiskDetectionView
          user={user}
          initialReport={openedRiskReport}
          presetTrade={riskPresetFromMarket}
          onOpenSavedRisk={(id) => handleOpenSavedReport('risk', id)}
        />
      )}

      {activeTab === 'csv' && <CsvAnalysisView initialReport={openedCsvReport} />}

      {activeTab === 'paper' && <PaperTradingView user={user} />}

      {activeTab === 'history' && <HistoryView onOpenReport={handleOpenSavedReport} />}

      {activeTab === 'reports' && (
        <ReportsView onOpenSavedReport={handleOpenSavedReport} onNavigate={navigateTo} />
      )}

      {activeTab === 'settings' && (
        <SettingsView
          user={user}
          theme={theme}
          onUserUpdated={setUser}
          onSetTheme={setTheme}
          onLogout={handleLogout}
        />
      )}
    </Layout>
  );
}
