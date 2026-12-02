import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { AlertCircle, ArrowDownAZ, ArrowUpAZ, ChevronLeft, ChevronRight, ChevronsUpDown, Eye, ImageOff, Package, Pencil, Plus, Search, SlidersHorizontal, Trash2, X } from 'lucide-react';
import { useI18n } from '@/i18n/useI18n';
import type { Database } from '@/lib/database.types';
import PartFormPage from './PartFormPage';
import { createSparePart, deleteSparePart, listSpareParts, SPARE_PARTS_PAGE_SIZE, updateSparePart, type SparePartInsert, type SparePartOrder, type SparePartUpdate } from './data/spareParts';

type SparePart = Database['public']['Tables']['spare_parts']['Row'];
type Criticality = SparePart['criticality'];
type ModalMode = 'create' | 'edit' | 'details' | 'delete' | null;
type PageMode = { kind: 'list' } | { kind: 'create' } | { kind: 'edit'; partId: string };
type FormValues = {
  sap_material_number: string;
  part_number: string;
  part_name_en: string;
  description_ar: string;
  manufacturer: string;
  quantity: string;
  minimum_stock: string;
  criticality: Criticality;
  warehouse: string;
  rack: string;
  shelf: string;
  bin_location: string;
  unit_price_usd: string;
  unit_price_yer: string;
  image_url: string;
  machine_code: string;
  equipment_number: string;
  three_year_average_consumption: string;
};

const emptyForm: FormValues = {
  sap_material_number: '', part_number: '', part_name_en: '', description_ar: '', manufacturer: '', quantity: '0', minimum_stock: '0', criticality: 'normal', warehouse: '', rack: '', shelf: '', bin_location: '', unit_price_usd: '0', unit_price_yer: '0', image_url: '', machine_code: '', equipment_number: '', three_year_average_consumption: '0',
};

const criticalityValues: Criticality[] = ['low', 'normal', 'high', 'critical'];

export default function SparePartsPage() {
  const { t } = useI18n();
  const [parts, setParts] = useState<SparePart[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [filters, setFilters] = useState({ search: '', criticality: '' as Criticality | '', warehouse: '' });
  const [order, setOrder] = useState<SparePartOrder>({ column: 'part_name_en', ascending: true });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [modal, setModal] = useState<ModalMode>(null);
  const [pageMode, setPageMode] = useState<PageMode>({ kind: 'list' });
  const [selectedPart, setSelectedPart] = useState<SparePart | null>(null);
  const [form, setForm] = useState<FormValues>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const loadParts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result = await listSpareParts({ ...filters, criticality: filters.criticality || undefined }, page, SPARE_PARTS_PAGE_SIZE, order);
      setParts(result.data);
      setTotal(result.count);
    } catch {
      setError(t('unableToLoadParts'));
    } finally {
      setLoading(false);
    }
  }, [filters, order, page, t]);

  useEffect(() => { void loadParts(); }, [loadParts]);

  const totalPages = Math.max(1, Math.ceil(total / SPARE_PARTS_PAGE_SIZE));
  const hasFilters = Boolean(filters.search || filters.criticality || filters.warehouse);
  const start = total === 0 ? 0 : page * SPARE_PARTS_PAGE_SIZE + 1;
  const end = Math.min((page + 1) * SPARE_PARTS_PAGE_SIZE, total);

  const updateFilter = (key: keyof typeof filters, value: string) => {
    setPage(0);
    setStatusMessage('');
    setFilters((current) => ({ ...current, [key]: value }));
  };

  const clearFilters = () => { setPage(0); setFilters({ search: '', criticality: '', warehouse: '' }); };
  const sortBy = (column: SparePartOrder['column']) => { setPage(0); setOrder((current) => current.column === column ? { column, ascending: !current.ascending } : { column, ascending: true }); };

  const openCreate = () => { setSelectedPart(null); setForm(emptyForm); setError(''); setStatusMessage(''); setModal('create'); };
  const openEdit = (part: SparePart) => { setSelectedPart(part); setForm(partToForm(part)); setError(''); setStatusMessage(''); setModal('edit'); };
  const openDetails = (part: SparePart) => { setSelectedPart(part); setModal('details'); };
  const openDelete = (part: SparePart) => { setSelectedPart(part); setError(''); setModal('delete'); };
  const closeModal = () => { if (!saving && !deleting) setModal(null); };

  const updateForm = (key: keyof FormValues, value: string) => setForm((current) => ({ ...current, [key]: value }));

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = formToPayload(form);
      if (modal === 'edit' && selectedPart) await updateSparePart(selectedPart.id, payload as SparePartUpdate);
      else await createSparePart(payload as SparePartInsert);
      setModal(null);
      setStatusMessage(t('partSaved'));
      await loadParts();
    } catch {
      setError(t('operationFailed'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedPart) return;
    setDeleting(true);
    setError('');
    try {
      await deleteSparePart(selectedPart.id);
      setModal(null);
      setStatusMessage(t('partDeleted'));
      if (parts.length === 1 && page > 0) setPage((current) => current - 1);
      else await loadParts();
    } catch {
      setError(t('operationFailed'));
    } finally {
      setDeleting(false);
    }
  };

  return <section className="spare-parts-page">
    <div className="spare-parts-heading"><div><span className="section-eyebrow">{t('partsCatalog')}</span><h1>{t('partsCatalog')}</h1><p>{t('partsCatalogDescription')}</p></div><button className="primary-action" onClick={openCreate}><Plus size={17} /> {t('addNewPart')}</button></div>
    <div className="parts-toolbar"><label className="parts-search"><Search size={17} /><input value={filters.search} onChange={(event) => updateFilter('search', event.target.value)} placeholder={t('searchParts')} aria-label={t('searchParts')} /></label><div className="filter-control"><SlidersHorizontal size={16} /><span>{t('filter')}</span></div><select className="parts-select" value={filters.criticality} onChange={(event) => updateFilter('criticality', event.target.value)} aria-label={t('criticality')}><option value="">{t('criticalityAll')}</option>{criticalityValues.map((value) => <option key={value} value={value}>{criticalityLabel(value, t)}</option>)}</select><input className="warehouse-input" value={filters.warehouse} onChange={(event) => updateFilter('warehouse', event.target.value)} placeholder={t('warehouseFilter')} aria-label={t('warehouseFilter')} />{hasFilters && <button className="clear-filters" onClick={clearFilters}><X size={15} /> {t('clearFilters')}</button>}</div>
    {statusMessage && <div className="inline-status">{statusMessage}</div>}
    {error && !modal && <div className="inline-error"><AlertCircle size={17} /> <span>{error}</span><button onClick={() => void loadParts()}>{t('tryAgain')}</button></div>}
    <div className="parts-table-card"><div className="parts-table-summary"><span>{total.toLocaleString()} {t('totalParts')}</span><span>{hasFilters ? t('filter') : ''}</span></div><div className="parts-table-scroll"><table className="parts-table"><thead><tr><th>{t('tableImage')}</th><SortHeader label={t('partName')} column="part_name_en" order={order} onSort={sortBy} /><SortHeader label={t('sapNumber')} column="sap_material_number" order={order} onSort={sortBy} /><SortHeader label={t('partNumber')} column="part_number" order={order} onSort={sortBy} /><SortHeader label={t('quantity')} column="quantity" order={order} onSort={sortBy} /><SortHeader label={t('criticality')} column="criticality" order={order} onSort={sortBy} /><SortHeader label={t('location')} column="warehouse" order={order} onSort={sortBy} /><th>{t('actions')}</th></tr></thead><tbody>{loading ? <LoadingRows /> : parts.length ? parts.map((part) => <PartRow key={part.id} part={part} t={t} onView={openDetails} onEdit={openEdit} onDelete={openDelete} />) : <tr><td colSpan={8}><div className="table-empty"><Package size={31} /><strong>{t('noSpareParts')}</strong><span>{t('noSparePartsDescription')}</span>{hasFilters && <button onClick={clearFilters}>{t('clearFilters')}</button>}</div></td></tr>}</tbody></table></div><div className="parts-pagination"><span>{t('showing')} {start}–{end} {t('of')} {total}</span><div><button disabled={page === 0 || loading} onClick={() => setPage((current) => current - 1)} aria-label={t('previousPage')}><ChevronLeft size={17} /></button><strong>{page + 1} <small>/ {totalPages}</small></strong><button disabled={page >= totalPages - 1 || loading} onClick={() => setPage((current) => current + 1)} aria-label={t('nextPage')}><ChevronRight size={17} /></button></div></div></div>
    {modal === 'create' || modal === 'edit' ? <PartFormModal mode={modal} form={form} saving={saving} error={error} t={t} onChange={updateForm} onSubmit={handleSave} onClose={closeModal} /> : null}
    {modal === 'details' && selectedPart ? <DetailsModal part={selectedPart} t={t} onClose={closeModal} /> : null}
    {modal === 'delete' && selectedPart ? <DeleteModal part={selectedPart} deleting={deleting} error={error} t={t} onConfirm={() => void handleDelete()} onClose={closeModal} /> : null}
  </section>;
}

type SortHeaderProps = { label: string; column: SparePartOrder['column']; order: SparePartOrder; onSort: (column: SparePartOrder['column']) => void };
function SortHeader({ label, column, order, onSort }: SortHeaderProps) { const active = order.column === column; return <th><button className="sort-button" onClick={() => onSort(column)}>{label}{active ? order.ascending ? <ArrowUpAZ size={14} /> : <ArrowDownAZ size={14} /> : <ChevronsUpDown size={14} />}</button></th>; }

type PartRowProps = { part: SparePart; t: ReturnType<typeof useI18n>['t']; onView: (part: SparePart) => void; onEdit: (part: SparePart) => void; onDelete: (part: SparePart) => void };
function PartRow({ part, t, onView, onEdit, onDelete }: PartRowProps) { return <tr><td><div className="part-image">{part.image_url ? <img src={part.image_url} alt={part.part_name_en} /> : <ImageOff size={19} />}</div></td><td><div className="table-part-name"><strong>{part.part_name_en}</strong><span>{part.manufacturer}</span></div></td><td><span className="code-cell">{part.sap_material_number}</span></td><td><span className="code-cell">{part.part_number}</span></td><td><strong className={part.quantity <= part.minimum_stock ? 'quantity-cell is-low' : 'quantity-cell'}>{part.quantity}</strong></td><td><span className={`criticality-pill criticality-${part.criticality}`}>{criticalityLabel(part.criticality, t)}</span></td><td><div className="location-cell"><strong>{part.warehouse}</strong><span>{part.rack} / {part.shelf} / {part.bin_location}</span></div></td><td><div className="row-actions"><button onClick={() => onView(part)} aria-label={t('viewDetails')} title={t('viewDetails')}><Eye size={16} /></button><button onClick={() => onEdit(part)} aria-label={t('editPart')} title={t('editPart')}><Pencil size={16} /></button><button className="danger-action" onClick={() => onDelete(part)} aria-label={t('deletePart')} title={t('deletePart')}><Trash2 size={16} /></button></div></td></tr>; }

function LoadingRows() { return <>{Array.from({ length: 6 }, (_, index) => <tr className="loading-row" key={index}>{Array.from({ length: 8 }, (_, cell) => <td key={cell}><span /></td>)}</tr>)}</>; }

function criticalityLabel(value: Criticality, t: ReturnType<typeof useI18n>['t']) { const keys: Record<Criticality, 'criticalityLow' | 'criticalityNormal' | 'criticalityHigh' | 'criticalityCritical'> = { low: 'criticalityLow', normal: 'criticalityNormal', high: 'criticalityHigh', critical: 'criticalityCritical' }; return t(keys[value]); }
function partToForm(part: SparePart): FormValues { return { sap_material_number: part.sap_material_number, part_number: part.part_number, part_name_en: part.part_name_en, description_ar: part.description_ar ?? '', manufacturer: part.manufacturer, quantity: String(part.quantity), minimum_stock: String(part.minimum_stock), criticality: part.criticality, warehouse: part.warehouse, rack: part.rack, shelf: part.shelf, bin_location: part.bin_location, unit_price_usd: String(part.unit_price_usd), unit_price_yer: String(part.unit_price_yer), image_url: part.image_url ?? '', machine_code: part.machine_code ?? '', equipment_number: part.equipment_number ?? '', three_year_average_consumption: String(part.three_year_average_consumption) }; }
function formToPayload(form: FormValues): SparePartInsert { return { sap_material_number: form.sap_material_number.trim(), part_number: form.part_number.trim(), part_name_en: form.part_name_en.trim(), description_ar: form.description_ar.trim() || null, manufacturer: form.manufacturer.trim(), quantity: Number(form.quantity) || 0, minimum_stock: Number(form.minimum_stock) || 0, criticality: form.criticality, warehouse: form.warehouse.trim(), rack: form.rack.trim(), shelf: form.shelf.trim(), bin_location: form.bin_location.trim(), unit_price_usd: Number(form.unit_price_usd) || 0, unit_price_yer: Number(form.unit_price_yer) || 0, image_url: form.image_url.trim() || null, machine_code: form.machine_code.trim() || null, equipment_number: form.equipment_number.trim() || null, three_year_average_consumption: Number(form.three_year_average_consumption) || 0 }; }

type ModalBaseProps = { t: ReturnType<typeof useI18n>['t']; onClose: () => void };
type PartFormModalProps = ModalBaseProps & { mode: 'create' | 'edit'; form: FormValues; saving: boolean; error: string; onChange: (key: keyof FormValues, value: string) => void; onSubmit: (event: FormEvent<HTMLFormElement>) => void };
function PartFormModal({ mode, form, saving, error, t, onChange, onSubmit, onClose }: PartFormModalProps) { return <Modal title={mode === 'create' ? t('newPart') : t('editPartTitle')} t={t} onClose={onClose}><form className="part-form" onSubmit={onSubmit}><div className="form-grid"><InputField label={t('sapNumber')} value={form.sap_material_number} required onChange={(value) => onChange('sap_material_number', value)} /><InputField label={t('partNumber')} value={form.part_number} required onChange={(value) => onChange('part_number', value)} /><InputField label={t('partName')} value={form.part_name_en} required onChange={(value) => onChange('part_name_en', value)} /><InputField label={t('manufacturerCode')} value={form.manufacturer} required onChange={(value) => onChange('manufacturer', value)} /><InputField label={t('quantity')} type="number" min="0" value={form.quantity} onChange={(value) => onChange('quantity', value)} /><InputField label={t('minimumStock')} type="number" min="0" value={form.minimum_stock} onChange={(value) => onChange('minimum_stock', value)} /><SelectField label={t('criticality')} value={form.criticality} options={criticalityValues.map((value) => ({ value, label: criticalityLabel(value, t) }))} onChange={(value) => onChange('criticality', value)} /><InputField label={t('warehouse')} value={form.warehouse} required onChange={(value) => onChange('warehouse', value)} /><InputField label={t('rack')} value={form.rack} required onChange={(value) => onChange('rack', value)} /><InputField label={t('shelf')} value={form.shelf} required onChange={(value) => onChange('shelf', value)} /><InputField label={t('binLocation')} value={form.bin_location} required onChange={(value) => onChange('bin_location', value)} /><InputField label={t('unitPriceUsd')} type="number" min="0" step="0.01" value={form.unit_price_usd} onChange={(value) => onChange('unit_price_usd', value)} /><InputField label={t('unitPriceYer')} type="number" min="0" step="0.01" value={form.unit_price_yer} onChange={(value) => onChange('unit_price_yer', value)} /><InputField label={t('machineCode')} value={form.machine_code} onChange={(value) => onChange('machine_code', value)} /><InputField label={t('equipmentNumber')} value={form.equipment_number} onChange={(value) => onChange('equipment_number', value)} /><InputField label={t('averageConsumption')} type="number" min="0" step="0.01" value={form.three_year_average_consumption} onChange={(value) => onChange('three_year_average_consumption', value)} /><InputField label={t('imageUrl')} value={form.image_url} onChange={(value) => onChange('image_url', value)} /><label className="form-field form-field-wide"><span>{t('descriptionArabic')}</span><textarea value={form.description_ar} onChange={(event) => onChange('description_ar', event.target.value)} rows={3} /></label></div>{error && <div className="modal-error"><AlertCircle size={16} /> {error}</div>}<div className="modal-actions"><button type="button" className="secondary-action" onClick={onClose}>{t('cancel')}</button><button type="submit" className="primary-action" disabled={saving}>{saving ? t('saving') : mode === 'create' ? t('createPart') : t('savePart')}</button></div></form></Modal>; }

type InputFieldProps = { label: string; value: string; type?: string; min?: string; step?: string; required?: boolean; onChange: (value: string) => void };
function InputField({ label, value, type = 'text', min, step, required, onChange }: InputFieldProps) { return <label className="form-field"><span>{label}</span><input type={type} min={min} step={step} required={required} value={value} onChange={(event) => onChange(event.target.value)} /></label>; }
type SelectFieldProps = { label: string; value: string; options: { value: string; label: string }[]; onChange: (value: string) => void };
function SelectField({ label, value, options, onChange }: SelectFieldProps) { return <label className="form-field"><span>{label}</span><select value={value} onChange={(event) => onChange(event.target.value)}>{options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select></label>; }

type ModalProps = ModalBaseProps & { title: string; children: ReactNode };
function Modal({ title, t, children, onClose }: ModalProps) { return <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}><div className="modal-card" role="dialog" aria-modal="true" aria-label={title}><div className="modal-header"><h2>{title}</h2><button onClick={onClose} aria-label={t('cancel')}><X size={18} /></button></div>{children}</div></div>; }

type DetailsModalProps = ModalBaseProps & { part: SparePart };
function DetailsModal({ part, t, onClose }: DetailsModalProps) { return <Modal title={t('partDetails')} t={t} onClose={onClose}><div className="details-content"><div className="details-hero"><div className="details-image">{part.image_url ? <img src={part.image_url} alt={part.part_name_en} /> : <ImageOff size={28} />}</div><div><span className="section-eyebrow">{part.manufacturer}</span><h3>{part.part_name_en}</h3><span className={`criticality-pill criticality-${part.criticality}`}>{criticalityLabel(part.criticality, t)}</span></div></div><div className="details-grid"><DetailItem label={t('sapNumber')} value={part.sap_material_number} /><DetailItem label={t('partNumber')} value={part.part_number} /><DetailItem label={t('quantity')} value={String(part.quantity)} /><DetailItem label={t('minimumStock')} value={String(part.minimum_stock)} /><DetailItem label={t('location')} value={`${part.warehouse} / ${part.rack} / ${part.shelf} / ${part.bin_location}`} /><DetailItem label={t('machineCode')} value={part.machine_code ?? '—'} /><DetailItem label={t('equipmentNumber')} value={part.equipment_number ?? '—'} /><DetailItem label={t('averageConsumption')} value={String(part.three_year_average_consumption)} /></div>{part.description_ar && <p className="details-description" dir="rtl">{part.description_ar}</p>}</div><div className="modal-actions"><button className="secondary-action" onClick={onClose}>{t('cancel')}</button></div></Modal>; }
function DetailItem({ label, value }: { label: string; value: string }) { return <div className="detail-item"><span>{label}</span><strong>{value}</strong></div>; }

type DeleteModalProps = ModalBaseProps & { part: SparePart; deleting: boolean; error: string; onConfirm: () => void };
function DeleteModal({ part, deleting, error, t, onConfirm, onClose }: DeleteModalProps) { return <Modal title={t('deletePartTitle')} t={t} onClose={onClose}><div className="delete-content"><div className="delete-icon"><Trash2 size={21} /></div><p>{t('deletePartDescription')}</p><strong>{part.part_name_en}</strong></div>{error && <div className="modal-error"><AlertCircle size={16} /> {error}</div>}<div className="modal-actions"><button className="secondary-action" onClick={onClose}>{t('cancel')}</button><button className="danger-button" onClick={onConfirm} disabled={deleting}><Trash2 size={15} /> {deleting ? t('deleting') : t('confirmDelete')}</button></div></Modal>; }
