import { useEffect, useMemo, useState } from 'react';
import { AlertCircle, BadgeDollarSign, Boxes, Check, ChevronLeft, ChevronRight, MapPin, PackageSearch, RotateCcw, ScanBarcode, Search, SlidersHorizontal, Wrench, X } from 'lucide-react';
import { useI18n } from '@/i18n/useI18n';
import type { TranslationKey } from '@/i18n/translations';
import type { Database } from '@/lib/database.types';
import {
  SMART_SEARCH_PAGE_SIZE,
  emptySmartSearchFilters,
  smartSearch,
  type SmartSearchFilters,
  type SmartSearchResult,
} from './data/smartSearch';
import { useDebouncedValue } from './useDebouncedValue';

type SparePart = Database['public']['Tables']['spare_parts']['Row'];
type Criticality = SparePart['criticality'];
type Translate = ReturnType<typeof useI18n>['t'];

const criticalityValues: Criticality[] = ['low', 'normal', 'high', 'critical'];

const searchFieldKeys: Array<{ key: TranslationKey; hintKey: TranslationKey }> = [
  { key: 'partName', hintKey: 'fieldPartName' },
  { key: 'descriptionArabic', hintKey: 'fieldArabicDescription' },
  { key: 'sapNumber', hintKey: 'fieldSapNumber' },
  { key: 'partNumber', hintKey: 'fieldPartNumber' },
  { key: 'machineCode', hintKey: 'fieldMachineCode' },
  { key: 'equipmentNumber', hintKey: 'fieldEquipmentNumber' },
];

function criticalityLabel(value: Criticality, t: Translate): string {
  const keys: Record<Criticality, 'criticalityLow' | 'criticalityNormal' | 'criticalityHigh' | 'criticalityCritical'> = { low: 'criticalityLow', normal: 'criticalityNormal', high: 'criticalityHigh', critical: 'criticalityCritical' };
  return t(keys[value]);
}

export default function SmartSearchPage() {
  const { t, language } = useI18n();
  const [filters, setFilters] = useState<SmartSearchFilters>(emptySmartSearchFilters);
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [results, setResults] = useState<SmartSearchResult[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searched, setSearched] = useState(false);

  const debouncedSearch = useDebouncedValue(filters.search, 350);
  const debouncedWarehouse = useDebouncedValue(filters.warehouse, 350);
  const debouncedManufacturer = useDebouncedValue(filters.manufacturer, 350);

  const effectiveFilters = useMemo<SmartSearchFilters>(
    () => ({ ...filters, search: debouncedSearch, warehouse: debouncedWarehouse, manufacturer: debouncedManufacturer }),
    [filters, debouncedSearch, debouncedWarehouse, debouncedManufacturer],
  );
  const hasFilters = Boolean(
    effectiveFilters.search.trim() || effectiveFilters.criticality || effectiveFilters.warehouse.trim() || effectiveFilters.manufacturer.trim() || effectiveFilters.lowStockOnly,
  );

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    smartSearch(effectiveFilters, page, SMART_SEARCH_PAGE_SIZE)
      .then((result) => {
        if (!active) return;
        setResults(result.data);
        setTotal(result.count);
        setSearched(true);
      })
      .catch(() => {
        if (active) setError(t('unableToLoadParts'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [effectiveFilters, page, t]);

  const updateFilter = <K extends keyof SmartSearchFilters>(key: K, value: SmartSearchFilters[K]) => {
    setPage(0);
    setFilters((current) => ({ ...current, [key]: value }));
  };

  const clearFilters = () => {
    setPage(0);
    setFilters(emptySmartSearchFilters);
  };

  const activeFilterCount = Number(Boolean(filters.criticality)) + Number(Boolean(filters.warehouse.trim())) + Number(Boolean(filters.manufacturer.trim())) + Number(filters.lowStockOnly);
  const totalPages = Math.max(1, Math.ceil(total / SMART_SEARCH_PAGE_SIZE));
  const start = total === 0 ? 0 : page * SMART_SEARCH_PAGE_SIZE + 1;
  const end = Math.min((page + 1) * SMART_SEARCH_PAGE_SIZE, total);
  const locale = language === 'ar' ? 'ar' : 'en';

  return <section className="smart-search-page">
    <div className="smart-search-heading">
      <div>
        <span className="section-eyebrow">{t('smartSearchEyebrow')}</span>
        <h1>{t('smartSearch')}</h1>
        <p>{t('smartSearchDescription')}</p>
      </div>
    </div>

    <div className="smart-search-panel">
      <label className="smart-search-input">
        <Search size={19} />
        <input
          value={filters.search}
          onChange={(event) => updateFilter('search', event.target.value)}
          placeholder={t('smartSearchPlaceholder')}
          aria-label={t('smartSearchPlaceholder')}
        />
        {filters.search && <button type="button" onClick={() => updateFilter('search', '')} aria-label={t('clearFilters')}><X size={15} /></button>}
        {loading && <span className="smart-search-spinner" aria-hidden="true" />}
      </label>
      <div className="smart-search-panel-actions">
        <button type="button" className={`secondary-action ${advancedOpen ? 'is-open' : ''}`} onClick={() => setAdvancedOpen((open) => !open)} aria-expanded={advancedOpen}>
          <SlidersHorizontal size={15} /> {t('advancedFilters')}
          {activeFilterCount > 0 && <b>{activeFilterCount}</b>}
        </button>
        {hasFilters && <button type="button" className="clear-filters" onClick={clearFilters}><RotateCcw size={14} /> {t('clearFilters')}</button>}
      </div>
      {advancedOpen && <div className="smart-search-advanced">
        <label className="form-field">
          <span>{t('criticality')}</span>
          <select value={filters.criticality} onChange={(event) => updateFilter('criticality', event.target.value as Criticality | '')}>
            <option value="">{t('criticalityAll')}</option>
            {criticalityValues.map((value) => <option key={value} value={value}>{criticalityLabel(value, t)}</option>)}
          </select>
        </label>
        <label className="form-field">
          <span>{t('warehouse')}</span>
          <input value={filters.warehouse} onChange={(event) => updateFilter('warehouse', event.target.value)} placeholder={t('warehouseFilter')} />
        </label>
        <label className="form-field">
          <span>{t('manufacturerCode')}</span>
          <input value={filters.manufacturer} onChange={(event) => updateFilter('manufacturer', event.target.value)} placeholder={t('manufacturerCode')} />
        </label>
        <label className="smart-search-check">
          <input type="checkbox" checked={filters.lowStockOnly} onChange={(event) => updateFilter('lowStockOnly', event.target.checked)} />
          <span>{t('lowStockOnly')}</span>
        </label>
      </div>}
    </div>

    <div className="smart-search-fields">
      {searchFieldKeys.map(({ key, hintKey }) => <span key={key} className="smart-search-field"><Check size={12} /> {t(hintKey)}</span>)}
    </div>

    {error && <div className="inline-error"><AlertCircle size={17} /> <span>{error}</span><button onClick={() => updateFilter('search', filters.search)}>{t('tryAgain')}</button></div>}

    {loading ? (
      <div className="smart-search-results-card">
        <div className="smart-search-results-list">{Array.from({ length: 5 }, (_, index) => <div className="smart-search-skeleton" key={index} />)}</div>
      </div>
    ) : !hasFilters ? (
      <div className="smart-search-results-card">
        <div className="smart-search-empty"><PackageSearch size={30} /><strong>{t('smartSearchStartTitle')}</strong><span>{t('smartSearchStartDescription')}</span></div>
      </div>
    ) : results.length === 0 ? (
      <div className="smart-search-results-card">
        <div className="smart-search-empty"><Search size={30} /><strong>{t('noSpareParts')}</strong><span>{t('noSparePartsDescription')}</span></div>
      </div>
    ) : <div className="smart-search-results-card">
      <div className="parts-table-summary"><span>{start}–{end} {t('of')} {total.toLocaleString(locale)} {t('smartSearchMatches')}</span></div>
      <div className="smart-search-results-list">
        {results.map((part) => <ResultRow key={part.id} part={part} t={t} locale={locale} />)}
      </div>
      <div className="parts-pagination">
        <span>{t('showing')} {start}–{end} {t('of')} {total}</span>
        <div>
          <button disabled={page === 0 || loading} onClick={() => setPage((current) => current - 1)} aria-label={t('previousPage')}><ChevronLeft size={17} /></button>
          <strong>{page + 1} <small>/ {totalPages}</small></strong>
          <button disabled={page >= totalPages - 1 || loading} onClick={() => setPage((current) => current + 1)} aria-label={t('nextPage')}><ChevronRight size={17} /></button>
        </div>
      </div>
    </div>}
  </section>;
}

type ResultRowProps = { part: SmartSearchResult; t: Translate; locale: string };

function ResultRow({ part, t, locale }: ResultRowProps) {
  const isLow = part.quantity <= part.minimum_stock;
  return <article className="smart-result">
    <div className="smart-result-main">
      <div className="smart-result-title">
        <strong>{part.part_name_en}</strong>
        <span className={`criticality-pill criticality-${part.criticality}`}>{criticalityLabel(part.criticality, t)}</span>
      </div>
      {part.description_ar && <p className="smart-result-arabic" dir="rtl">{part.description_ar}</p>}
      <div className="smart-result-codes">
        <span className="code-cell"><ScanBarcode size={12} /> {t('sapNumber')}: {part.sap_material_number}</span>
        <span className="code-cell"><ScanBarcode size={12} /> {t('partNumber')}: {part.part_number}</span>
        {part.machine_code && <span className="code-cell"><Wrench size={12} /> {t('machineCode')}: {part.machine_code}</span>}
        {part.equipment_number && <span className="code-cell"><Wrench size={12} /> {t('equipmentNumber')}: {part.equipment_number}</span>}
      </div>
    </div>
    <div className="smart-result-side">
      <div className="smart-result-stock">
        <Boxes size={14} />
        <strong className={isLow ? 'quantity-cell is-low' : 'quantity-cell'}>{part.quantity}</strong>
        <span>{t('quantity')}</span>
      </div>
      <div className="smart-result-location"><MapPin size={14} /> {part.warehouse} / {part.rack} / {part.shelf} / {part.bin_location}</div>
      <div className="smart-result-prices">
        <span><BadgeDollarSign size={13} /> {t('unitPriceUsd')}: {Number(part.unit_price_usd).toLocaleString(locale, { maximumFractionDigits: 2 })}</span>
        <span>{t('unitPriceYer')}: {Number(part.unit_price_yer).toLocaleString(locale, { maximumFractionDigits: 0 })}</span>
      </div>
    </div>
  </article>;
}
