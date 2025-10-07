import { Country, BusinessStructure } from '@/constants/countries';
import { TAX_DATA } from '@/constants/taxData';

export interface ParticipantData {
  country: Country;
  businessStructure?: BusinessStructure;
}

export interface CalculationInput {
  baseAmount: number;
  transporter: ParticipantData;
  platformOwner: ParticipantData;
  shipper: ParticipantData;
  platformCommissionRate: number;
}

export interface TaxBreakdown {
  vat: number;
  incomeTax: number;
  socialSecurity: number;
  withholdingTax: number;
  customsDuty: number;
  platformCommission: number;
  subtotal: number;
  total: number;
}

export interface CalculationResult {
  transporter: TaxBreakdown;
  platformOwner: TaxBreakdown;
  shipper: TaxBreakdown;
  grandTotal: number;
}

function getIncomeTaxRate(country: Country, businessStructure?: BusinessStructure): number {
  const rates = TAX_DATA[country];
  
  if (!businessStructure) {
    return rates.corporateIncomeTax;
  }
  
  switch (businessStructure) {
    case "Sole Proprietor":
    case "Partnership":
      return rates.personalIncomeTax;
    case "Limited Liability Company (LLC)":
    case "Corporation":
    case "Cooperative":
      return rates.corporateIncomeTax;
    case "Non-Profit":
      return 0;
    default:
      return rates.corporateIncomeTax;
  }
}

function getSocialSecurityRate(country: Country, businessStructure?: BusinessStructure): number {
  const rates = TAX_DATA[country];
  
  if (!businessStructure) {
    return rates.socialSecurity;
  }
  
  switch (businessStructure) {
    case "Sole Proprietor":
    case "Partnership":
      return rates.socialSecurity;
    case "Limited Liability Company (LLC)":
    case "Corporation":
    case "Cooperative":
      return rates.socialSecurity * 0.5;
    case "Non-Profit":
      return rates.socialSecurity * 0.3;
    default:
      return rates.socialSecurity;
  }
}

function calculateCustomsDuty(
  amount: number,
  fromCountry: Country,
  toCountry: Country
): number {
  if (fromCountry === toCountry) {
    return 0;
  }
  
  const toRates = TAX_DATA[toCountry];
  return (amount * toRates.customsDuty) / 100;
}

export function calculateTaxes(input: CalculationInput): CalculationResult {
  const { baseAmount, transporter, platformOwner, shipper, platformCommissionRate } = input;
  
  const platformCommission = (baseAmount * platformCommissionRate) / 100;
  const transporterRevenue = baseAmount - platformCommission;
  
  const transporterRates = TAX_DATA[transporter.country];
  const platformRates = TAX_DATA[platformOwner.country];
  const shipperRates = TAX_DATA[shipper.country];
  
  const transporterIncomeTaxRate = getIncomeTaxRate(transporter.country, transporter.businessStructure);
  const transporterSocialSecurityRate = getSocialSecurityRate(transporter.country, transporter.businessStructure);
  
  const transporterVAT = (transporterRevenue * transporterRates.vat) / 100;
  const transporterIncomeTax = (transporterRevenue * transporterIncomeTaxRate) / 100;
  const transporterSocialSecurity = (transporterRevenue * transporterSocialSecurityRate) / 100;
  const transporterWithholding = transporter.country !== platformOwner.country
    ? (transporterRevenue * transporterRates.withholdingTax) / 100
    : 0;
  const transporterCustoms = calculateCustomsDuty(transporterRevenue, transporter.country, shipper.country);
  
  const transporterSubtotal = transporterVAT + transporterIncomeTax + transporterSocialSecurity + transporterWithholding + transporterCustoms;
  const transporterTotal = transporterRevenue + transporterSubtotal;
  
  const platformIncomeTaxRate = getIncomeTaxRate(platformOwner.country, platformOwner.businessStructure);
  const platformSocialSecurityRate = getSocialSecurityRate(platformOwner.country, platformOwner.businessStructure);
  
  const platformVAT = (platformCommission * platformRates.vat) / 100;
  const platformIncomeTax = (platformCommission * platformIncomeTaxRate) / 100;
  const platformSocialSecurity = (platformCommission * platformSocialSecurityRate) / 100;
  const platformWithholding = platformOwner.country !== shipper.country
    ? (platformCommission * platformRates.withholdingTax) / 100
    : 0;
  const platformCustoms = calculateCustomsDuty(platformCommission, platformOwner.country, shipper.country);
  
  const platformSubtotal = platformVAT + platformIncomeTax + platformSocialSecurity + platformWithholding + platformCustoms;
  const platformTotal = platformCommission + platformSubtotal;
  
  const shipperVAT = (baseAmount * shipperRates.vat) / 100;
  const shipperWithholding = shipper.country !== transporter.country
    ? (baseAmount * shipperRates.withholdingTax) / 100
    : 0;
  const shipperCustoms = calculateCustomsDuty(baseAmount, shipper.country, transporter.country);
  
  const shipperSubtotal = shipperVAT + shipperWithholding + shipperCustoms;
  const shipperTotal = baseAmount + shipperSubtotal;
  
  const grandTotal = transporterTotal + platformTotal + shipperTotal;
  
  return {
    transporter: {
      vat: transporterVAT,
      incomeTax: transporterIncomeTax,
      socialSecurity: transporterSocialSecurity,
      withholdingTax: transporterWithholding,
      customsDuty: transporterCustoms,
      platformCommission: 0,
      subtotal: transporterSubtotal,
      total: transporterTotal
    },
    platformOwner: {
      vat: platformVAT,
      incomeTax: platformIncomeTax,
      socialSecurity: platformSocialSecurity,
      withholdingTax: platformWithholding,
      customsDuty: platformCustoms,
      platformCommission: platformCommission,
      subtotal: platformSubtotal,
      total: platformTotal
    },
    shipper: {
      vat: shipperVAT,
      incomeTax: 0,
      socialSecurity: 0,
      withholdingTax: shipperWithholding,
      customsDuty: shipperCustoms,
      platformCommission: 0,
      subtotal: shipperSubtotal,
      total: shipperTotal
    },
    grandTotal
  };
}
