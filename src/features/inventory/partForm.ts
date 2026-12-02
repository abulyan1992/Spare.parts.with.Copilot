import type { Database } from '@/lib/database.types';
import type { SparePartInsert, SparePartUpdate } from './data/spareParts';

type SparePart = Database['public']['Tables']['spare_parts']['Row'];
type Criticality = SparePart['criticality'];

export type PartFormValues = {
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

export const criticalityValues: Criticality[] = ['low', 'normal', 'high', 'critical'];

export const emptyPartForm: PartFormValues = {
  sap_material_number: '',
  part_number: '',
  part_name_en: '',
  description_ar: '',
  manufacturer: '',
  quantity: '0',
  minimum_stock: '0',
  criticality: 'normal',
  warehouse: '',
  rack: '',
  shelf: '',
  bin_location: '',
  unit_price_usd: '0',
  unit_price_yer: '0',
  image_url: '',
  machine_code: '',
  equipment_number: '',
  three_year_average_consumption: '0',
};

export function partToForm(part: SparePart): PartFormValues {
  return {
    sap_material_number: part.sap_material_number,
    part_number: part.part_number,
    part_name_en: part.part_name_en,
    description_ar: part.description_ar ?? '',
    manufacturer: part.manufacturer,
    quantity: String(part.quantity),
    minimum_stock: String(part.minimum_stock),
    criticality: part.criticality,
    warehouse: part.warehouse,
    rack: part.rack,
    shelf: part.shelf,
    bin_location: part.bin_location,
    unit_price_usd: String(part.unit_price_usd),
    unit_price_yer: String(part.unit_price_yer),
    image_url: part.image_url ?? '',
    machine_code: part.machine_code ?? '',
    equipment_number: part.equipment_number ?? '',
    three_year_average_consumption: String(part.three_year_average_consumption),
  };
}

export type PartFieldErrors = Partial<Record<keyof PartFormValues, string>>;

export function validatePartForm(
  form: PartFormValues,
  messages: { required: string; nonNegative: string },
): PartFieldErrors {
  const errors: PartFieldErrors = {};

  const required: Array<keyof PartFormValues> = [
    'sap_material_number',
    'part_number',
    'part_name_en',
    'manufacturer',
    'warehouse',
    'rack',
    'shelf',
    'bin_location',
  ];
  for (const key of required) {
    if (!form[key].trim()) errors[key] = messages.required;
  }

  const nonNegative: Array<keyof PartFormValues> = [
    'quantity',
    'minimum_stock',
    'unit_price_usd',
    'unit_price_yer',
    'three_year_average_consumption',
  ];
  for (const key of nonNegative) {
    const value = form[key].trim();
    if (value === '' || !Number.isFinite(Number(value)) || Number(value) < 0) {
      errors[key] = messages.nonNegative;
    }
  }

  return errors;
}

export function partFormToPayload(form: PartFormValues): SparePartInsert {
  const trim = (value: string) => value.trim();
  const numberOr = (value: string, fallback = 0) => (value.trim() === '' || Number.isNaN(Number(value)) ? fallback : Number(value));
  const nullIfEmpty = (value: string) => trim(value) || null;

  return {
    sap_material_number: trim(form.sap_material_number),
    part_number: trim(form.part_number),
    part_name_en: trim(form.part_name_en),
    description_ar: nullIfEmpty(form.description_ar),
    manufacturer: trim(form.manufacturer),
    quantity: numberOr(form.quantity),
    minimum_stock: numberOr(form.minimum_stock),
    criticality: form.criticality,
    warehouse: trim(form.warehouse),
    rack: trim(form.rack),
    shelf: trim(form.shelf),
    bin_location: trim(form.bin_location),
    unit_price_usd: numberOr(form.unit_price_usd),
    unit_price_yer: numberOr(form.unit_price_yer),
    image_url: nullIfEmpty(form.image_url),
    machine_code: nullIfEmpty(form.machine_code),
    equipment_number: nullIfEmpty(form.equipment_number),
    three_year_average_consumption: numberOr(form.three_year_average_consumption),
  };
}

export function isUniqueViolation(error: unknown): boolean {
  return Boolean(error && typeof error === 'object' && 'code' in error && (error as { code?: string }).code === '23505');
}

export type PartWritePayload = SparePartInsert | SparePartUpdate;
