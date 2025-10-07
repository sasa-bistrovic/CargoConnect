import createContextHook from '@nkzw/create-context-hook';
import { useState, useCallback, useMemo } from 'react';
import { Country, BusinessStructure } from '@/constants/countries';
import { calculateTaxes, CalculationResult } from '@/utils/taxCalculations';

export interface CalculationState {
  baseAmount: string;
  platformCommissionRate: string;
  transporterCountry: Country;
  transporterBusinessStructure: BusinessStructure;
  platformOwnerCountry: Country;
  platformOwnerBusinessStructure: BusinessStructure;
  shipperCountry: Country;
  result: CalculationResult | null;
}

export const [CalculationProvider, useCalculation] = createContextHook(() => {
  const [state, setState] = useState<CalculationState>({
    baseAmount: '10000',
    platformCommissionRate: '15',
    transporterCountry: 'Germany',
    transporterBusinessStructure: 'Limited Liability Company (LLC)',
    platformOwnerCountry: 'United States of America',
    platformOwnerBusinessStructure: 'Corporation',
    shipperCountry: 'France',
    result: null,
  });

  const updateField = useCallback(<K extends keyof CalculationState>(
    field: K,
    value: CalculationState[K]
  ) => {
    setState((prev) => ({ ...prev, [field]: value }));
  }, []);

  const calculate = useCallback(() => {
    const baseAmount = parseFloat(state.baseAmount) || 0;
    const platformCommissionRate = parseFloat(state.platformCommissionRate) || 0;

    if (baseAmount <= 0) {
      console.log('Invalid base amount');
      return;
    }

    const result = calculateTaxes({
      baseAmount,
      platformCommissionRate,
      transporter: {
        country: state.transporterCountry,
        businessStructure: state.transporterBusinessStructure,
      },
      platformOwner: {
        country: state.platformOwnerCountry,
        businessStructure: state.platformOwnerBusinessStructure,
      },
      shipper: {
        country: state.shipperCountry,
      },
    });

    setState((prev) => ({ ...prev, result }));
    console.log('Calculation completed:', result);
  }, [state]);

  return useMemo(() => ({
    state,
    updateField,
    calculate,
  }), [state, updateField, calculate]);
});
