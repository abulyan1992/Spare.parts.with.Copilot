import { supabase } from '@/lib/supabase';
import type { Database } from '@/lib/database.types';

type SparePart = Database['public']['Tables']['spare_parts']['Row'];

export type SparePartFilters = {
  search?: string;
  manufacturer?: string;
  criticality?: SparePart['criticality'];
  warehouse?: string;
};

export async function listSpareParts(filters: SparePartFilters = {}, page = 0, pageSize = 50): Promise<{ data: SparePart[]; count: number }> {
  const from = page * pageSize;
  const to = from + pageSize - 1;
  let query = supabase.from('spare_parts').select('*', { count: 'exact' }).order('part_name_en').range(from, to);

  if (filters.search?.trim()) {
    const value = filters.search.trim();
    query = query.or(`sap_material_number.ilike.%${value}%,part_number.ilike.%${value}%,part_name_en.ilike.%${value}%,machine_code.ilike.%${value}%,equipment_number.ilike.%${value}%`);
  }
  if (filters.manufacturer) query = query.eq('manufacturer', filters.manufacturer);
  if (filters.criticality) query = query.eq('criticality', filters.criticality);
  if (filters.warehouse) query = query.eq('warehouse', filters.warehouse);

  const { data, error, count } = await query;
  if (error) throw error;
  return { data: (data ?? []) as SparePart[], count: count ?? 0 };
}
