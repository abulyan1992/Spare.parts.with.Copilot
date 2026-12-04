import { useEffect, useMemo, useState } from 'react';
import { Bell, ChevronDown, ChevronRight, CircleHelp, Factory, Globe2, LayoutDashboard, LogOut, Menu, Moon, PackageSearch, PanelLeftClose, PanelLeftOpen, Search, Settings, ShoppingCart, Sun, Upload, Users, Zap } from 'lucide-react';
import SparePartsPage from '@/features/inventory/SparePartsPage';
import DashboardPage from '@/features/dashboard/DashboardPage';
import ImportExportPage from '@/features/importExport/ImportExportPage';
import SmartSearchPage from '@/features/smartSearch/SmartSearchPage';
import { useI18n } from '@/i18n/useI18n';
import type { TranslationKey } from '@/i18n/translations';
import { WorkspacePreview } from './WorkspacePreview';

type NavItem = { key: TranslationKey; icon: typeof LayoutDashboard; section: 'workspace' | 'operations' | 'administration' };
type Theme = 'light' | 'dark';

const navItems: NavItem[] = [
  { key: 'dashboard', icon: LayoutDashboard, section: 'workspace' },
  { key: 'spareParts', icon: Zap, section: 'workspace' },
  { key: 'smartSearch', icon: PackageSearch, section: 'workspace' },
  { key: 'purchaseTracking', icon: ShoppingCart, section: 'operations' },
  { key: 'sapIntegration', icon: Factory, section: 'operations' },
  { key: 'importExport', icon: Upload, section: 'operations' },
  { key: 'userManagement', icon: Users, section: 'administration' },
  { key: 'notifications', icon: Bell, section: 'administration' },
  { key: 'settings', icon: Settings, section: 'administration' },
];

export default function AppShell() {
  const { language, setLanguage, t } = useI18n();
  const [activeKey, setActiveKey] = useState<TranslationKey>('dashboard');
  const [theme, setTheme] = useState<Theme>('light');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);

  useEffect(() => { document.documentElement.classList.toggle('dark', theme === 'dark'); }, [theme]);

  const activeItem = useMemo(() => navItems.find((item) => item.key === activeKey) ?? navItems[0], [activeKey]);
  const groupedItems = (section: NavItem['section']) => navItems.filter((item) => item.section === section);
  const selectPage = (key: TranslationKey) => { setActiveKey(key); setMobileNavOpen(false); };
  const toggleLanguage = () => setLanguage(language === 'en' ? 'ar' : 'en');
  const currentThemeLabel = theme === 'light' ? t('darkMode') : t('lightMode');

  return <div className={`shell ${sidebarCollapsed ? 'sidebar-is-collapsed' : ''}`}>
    <aside className={`sidebar ${mobileNavOpen ? 'mobile-is-open' : ''}`}>
      <div className="sidebar-header"><button className="sidebar-brand" onClick={() => selectPage('dashboard')}><span className="sidebar-logo"><Zap size={21} /></span><span className="sidebar-brand-copy"><strong>{t('brand')}</strong><small>{t('brandSubtitle')}</small></span></button><button className="sidebar-collapse" onClick={() => setSidebarCollapsed((collapsed) => !collapsed)} aria-label={t('toggleSidebar')}>{sidebarCollapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}</button></div>
      <div className="sidebar-nav"><NavGroup label={t('workspace')} items={groupedItems('workspace')} activeKey={activeKey} collapsed={sidebarCollapsed} onSelect={selectPage} /><NavGroup label={t('operations')} items={groupedItems('operations')} activeKey={activeKey} collapsed={sidebarCollapsed} onSelect={selectPage} /><NavGroup label={t('administration')} items={groupedItems('administration')} activeKey={activeKey} collapsed={sidebarCollapsed} onSelect={selectPage} /></div>
      <div className="sidebar-footer"><button className="sidebar-support" onClick={() => selectPage('settings')}><CircleHelp size={18} /><span>{t('support')}</span><ChevronRight size={15} /></button><div className="sidebar-user"><span className="avatar">SA</span><span className="sidebar-user-copy"><strong>{t('administrator')}</strong><small><i /> {t('online')}</small></span><button className="sidebar-user-menu" aria-label={t('accountMenu')}><ChevronDown size={16} /></button></div></div>
    </aside>
    {mobileNavOpen && <button className="nav-backdrop" onClick={() => setMobileNavOpen(false)} aria-label={t('closeMenu')} />}
    <div className="main-shell"><header className="topbar"><div className="topbar-start"><button className="mobile-menu-button" onClick={() => setMobileNavOpen(true)} aria-label={t('openMenu')}><Menu size={22} /></button><div className="breadcrumb"><span>{t(activeItem.section)}</span><ChevronRight size={14} /><strong>{t(activeItem.key)}</strong></div></div><div className="topbar-actions"><label className="global-search"><Search size={17} /><input placeholder={t('searchPlaceholder')} aria-label={t('search')} /></label><button className="topbar-icon-button" onClick={toggleLanguage} aria-label={t('language')}><Globe2 size={18} /><span>{language === 'en' ? 'AR' : 'EN'}</span></button><button className="topbar-icon-button" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')} aria-label={currentThemeLabel}>{theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}</button><button className="notification-button" aria-label={t('notifications')}><Bell size={18} /><i /></button><button className="topbar-avatar" onClick={() => setAccountOpen((open) => !open)} aria-label={t('accountMenu')}>SA</button>{accountOpen && <div className="account-popover"><strong>{t('administrator')}</strong><span>{t('online')}</span><button onClick={() => setAccountOpen(false)}><LogOut size={15} /> {t('settings')}</button></div>}</div></header><main className="main-content">{activeKey === 'spareParts' ? <SparePartsPage /> : activeKey === 'dashboard' ? <DashboardPage /> : activeKey === 'smartSearch' ? <SmartSearchPage /> : activeKey === 'importExport' ? <ImportExportPage /> : <WorkspacePreview titleKey={activeKey} eyebrowKey="modulePreview" />}</main></div>
  </div>;
}

type NavGroupProps = { label: string; items: NavItem[]; activeKey: TranslationKey; collapsed: boolean; onSelect: (key: TranslationKey) => void };
function NavGroup({ label, items, activeKey, collapsed, onSelect }: NavGroupProps) { const { t } = useI18n(); return <div className="nav-group"><span className="nav-group-label">{label}</span>{items.map(({ key, icon: Icon }) => <button key={key} className={`nav-item ${activeKey === key ? 'is-active' : ''}`} onClick={() => onSelect(key)} title={collapsed ? t(key) : undefined}><Icon size={18} /><span>{t(key)}</span>{key === 'notifications' && <b>3</b>}</button>)}</div>; }
