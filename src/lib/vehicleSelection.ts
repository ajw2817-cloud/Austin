import { useState } from 'react';
import { getSize, VEHICLE_SIZES } from '@/data/catalog';
import { useSizePreference } from '@/lib/booking';
import { useLocation } from '@/lib/router';

export function useVehicleSelection(): [string, (id: string) => void] {
  const { search } = useLocation();
  const [preferred, setPreferred] = useSizePreference();
  const [selection, setSelection] = useState<{ search: string; id: string } | null>(null);
  const requested = new URLSearchParams(search).get('size');
  const size = selection?.search === search ? selection.id : VEHICLE_SIZES.find((vehicle) => vehicle.id === requested)?.id ?? getSize(preferred).id;
  const choose = (id: string) => {
    const normalized = getSize(id).id;
    setSelection({ search, id: normalized });
    setPreferred(normalized);
  };
  return [size, choose];
}
