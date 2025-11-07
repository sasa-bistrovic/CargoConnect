import React, { useState, useMemo } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TextInput,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Calculator } from 'lucide-react-native';

type Country = 'HR' | 'SI' | 'RS' | 'BA' | 'ME' | 'MK';

interface CalculationResult {
  baseTransport: number;
  commission: number;
  transportVat: number;
  commissionVat: number;
  total: number;
}

function calcTotalCost({
  baseTransport,
  commissionRate = 0.10,
  vatRate = 0.25,
  carrierCountry,
  customerInVatSystem
}: {
  baseTransport: number;
  commissionRate: number;
  vatRate: number;
  carrierCountry: Country;
  customerInVatSystem: boolean;
}): CalculationResult {
  const commission = baseTransport * commissionRate;
  let transportVat = 0;
  let commissionVat = 0;

  switch (carrierCountry) {
    case 'HR':
    case 'SI':
      if (customerInVatSystem) {
        transportVat = 0;
      } else {
        transportVat = baseTransport * vatRate;
      }
      break;

    case 'RS':
    case 'BA':
    case 'ME':
    case 'MK':
      transportVat = 0;
      break;

    default:
      transportVat = 0;
  }

  if (customerInVatSystem) {
    commissionVat = 0;
  } else {
    commissionVat = commission * vatRate;
  }

  const total = baseTransport + transportVat + commission + commissionVat;

  return {
    baseTransport,
    commission,
    transportVat,
    commissionVat,
    total
  };
}

const COUNTRIES: { value: Country; label: string }[] = [
  { value: 'HR', label: 'Croatia (HR)' },
  { value: 'SI', label: 'Slovenia (SI)' },
  { value: 'RS', label: 'Serbia (RS)' },
  { value: 'BA', label: 'Bosnia and Herzegovina (BA)' },
  { value: 'ME', label: 'Montenegro (ME)' },
  { value: 'MK', label: 'North Macedonia (MK)' },
];

export default function TransportCalculator() {
  const insets = useSafeAreaInsets();
  const [baseTransport, setBaseTransport] = useState<string>('1000');
  const [commissionRate, setCommissionRate] = useState<string>('10');
  const [vatRate, setVatRate] = useState<string>('25');
  const [carrierCountry, setCarrierCountry] = useState<Country>('HR');
  const [customerInVatSystem, setCustomerInVatSystem] = useState<boolean>(true);

  const result = useMemo<CalculationResult>(() => {
    const base = parseFloat(baseTransport) || 0;
    const commission = parseFloat(commissionRate) / 100 || 0.10;
    const vat = parseFloat(vatRate) / 100 || 0.25;

    return calcTotalCost({
      baseTransport: base,
      commissionRate: commission,
      vatRate: vat,
      carrierCountry,
      customerInVatSystem
    });
  }, [baseTransport, commissionRate, vatRate, carrierCountry, customerInVatSystem]);

  const formatCurrency = (amount: number): string => {
    return `€${amount.toFixed(2)}`;
  };

  return (
    <View style={styles.container}>
      <View style={[styles.background, { paddingTop: insets.top }]}>
        <StatusBar barStyle="dark-content" />
        <ScrollView contentContainerStyle={[styles.contentContainer, { paddingBottom: insets.bottom + 40 }]}>
        <View style={styles.header}>
          <View style={styles.iconContainer}>
            <Calculator size={28} color="#1a1a1a" strokeWidth={2.5} />
          </View>
          <Text style={styles.title}>Transport Cost Calculator</Text>
          <Text style={styles.subtitle}>Calculate total cost with VAT and commission</Text>
        </View>

        <View style={styles.formSection}>
          <Text style={styles.sectionTitle}>Basic Information</Text>
          
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Base Transport Cost (€)</Text>
            <TextInput
              style={styles.input}
              value={baseTransport}
              onChangeText={setBaseTransport}
              keyboardType="decimal-pad"
              placeholder="Enter amount"
              placeholderTextColor="#999"
            />
          </View>

          <View style={styles.row}>
            <View style={[styles.inputGroup, styles.flex1]}>
              <Text style={styles.label}>Commission Rate (%)</Text>
              <TextInput
                style={styles.input}
                value={commissionRate}
                onChangeText={setCommissionRate}
                keyboardType="decimal-pad"
                placeholder="10"
                placeholderTextColor="#999"
              />
            </View>

            <View style={styles.spacing} />

            <View style={[styles.inputGroup, styles.flex1]}>
              <Text style={styles.label}>VAT Rate (%)</Text>
              <TextInput
                style={styles.input}
                value={vatRate}
                onChangeText={setVatRate}
                keyboardType="decimal-pad"
                placeholder="25"
                placeholderTextColor="#999"
              />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Carrier Country</Text>
            <View style={styles.countryGrid}>
              {COUNTRIES.map((country) => (
                <TouchableOpacity
                  key={country.value}
                  style={[
                    styles.countryButton,
                    carrierCountry === country.value && styles.countryButtonActive
                  ]}
                  onPress={() => setCarrierCountry(country.value)}
                  activeOpacity={0.7}
                >
                  <Text style={[
                    styles.countryButtonText,
                    carrierCountry === country.value && styles.countryButtonTextActive
                  ]}>
                    {country.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Customer Type</Text>
            <View style={styles.toggleContainer}>
              <TouchableOpacity
                style={[
                  styles.toggleButton,
                  styles.toggleButtonLeft,
                  customerInVatSystem && styles.toggleButtonActive
                ]}
                onPress={() => setCustomerInVatSystem(true)}
                activeOpacity={0.7}
              >
                <Text style={[
                  styles.toggleButtonText,
                  customerInVatSystem && styles.toggleButtonTextActive
                ]}>
                  B2B (In VAT System)
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.toggleButton,
                  styles.toggleButtonRight,
                  !customerInVatSystem && styles.toggleButtonActive
                ]}
                onPress={() => setCustomerInVatSystem(false)}
                activeOpacity={0.7}
              >
                <Text style={[
                  styles.toggleButtonText,
                  !customerInVatSystem && styles.toggleButtonTextActive
                ]}>
                  B2C (No VAT Deduction)
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <View style={styles.resultsSection}>
          <Text style={styles.sectionTitle}>Cost Breakdown</Text>
          
          <View style={styles.resultCard}>
            <View style={styles.resultRow}>
              <Text style={styles.resultLabel}>Base Transport</Text>
              <Text style={styles.resultValue}>{formatCurrency(result.baseTransport)}</Text>
            </View>
            
            <View style={styles.resultRow}>
              <Text style={styles.resultLabel}>Platform Commission</Text>
              <Text style={styles.resultValue}>{formatCurrency(result.commission)}</Text>
            </View>
            
            <View style={styles.divider} />
            
            <View style={styles.resultRow}>
              <Text style={styles.resultLabel}>Transport VAT</Text>
              <Text style={[styles.resultValue, result.transportVat === 0 && styles.zeroValue]}>
                {formatCurrency(result.transportVat)}
              </Text>
            </View>
            
            <View style={styles.resultRow}>
              <Text style={styles.resultLabel}>Commission VAT</Text>
              <Text style={[styles.resultValue, result.commissionVat === 0 && styles.zeroValue]}>
                {formatCurrency(result.commissionVat)}
              </Text>
            </View>
            
            <View style={styles.divider} />
            
            <View style={styles.resultRow}>
              <Text style={styles.totalLabel}>Total Amount</Text>
              <Text style={styles.totalValue}>{formatCurrency(result.total)}</Text>
            </View>
          </View>

          {(result.transportVat === 0 || result.commissionVat === 0) && (
            <View style={styles.infoBox}>
              <Text style={styles.infoText}>
                {customerInVatSystem 
                  ? '✓ Reverse charge applies - VAT handled by customer'
                  : '✓ Croatian VAT applies to commission'}
              </Text>
            </View>
          )}
        </View>
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  background: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  contentContainer: {
    padding: 20,
  },
  header: {
    marginBottom: 32,
    alignItems: 'center',
  },
  iconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  title: {
    fontSize: 28,
    fontWeight: '700' as const,
    color: '#1a1a1a',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 15,
    color: '#666',
    textAlign: 'center',
  },
  formSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: '#1a1a1a',
    marginBottom: 16,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '500' as const,
    color: '#444',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#1a1a1a',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  row: {
    flexDirection: 'row',
  },
  flex1: {
    flex: 1,
  },
  spacing: {
    width: 12,
  },
  countryGrid: {
    gap: 8,
  },
  countryButton: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    borderWidth: 2,
    borderColor: '#e0e0e0',
  },
  countryButtonActive: {
    borderColor: '#2563eb',
    backgroundColor: '#eff6ff',
  },
  countryButtonText: {
    fontSize: 15,
    color: '#666',
    fontWeight: '500' as const,
  },
  countryButtonTextActive: {
    color: '#2563eb',
    fontWeight: '600' as const,
  },
  toggleContainer: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 4,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  toggleButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 8,
    alignItems: 'center',
    borderRadius: 8,
  },
  toggleButtonLeft: {
    marginRight: 2,
  },
  toggleButtonRight: {
    marginLeft: 2,
  },
  toggleButtonActive: {
    backgroundColor: '#2563eb',
  },
  toggleButtonText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500' as const,
    textAlign: 'center',
  },
  toggleButtonTextActive: {
    color: '#fff',
    fontWeight: '600' as const,
  },
  resultsSection: {
    marginTop: 8,
  },
  resultCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  resultRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  resultLabel: {
    fontSize: 15,
    color: '#666',
    fontWeight: '500' as const,
  },
  resultValue: {
    fontSize: 16,
    color: '#1a1a1a',
    fontWeight: '600' as const,
  },
  zeroValue: {
    color: '#999',
  },
  divider: {
    height: 1,
    backgroundColor: '#f0f0f0',
    marginBottom: 16,
  },
  totalLabel: {
    fontSize: 18,
    color: '#1a1a1a',
    fontWeight: '700' as const,
  },
  totalValue: {
    fontSize: 24,
    color: '#2563eb',
    fontWeight: '700' as const,
  },
  infoBox: {
    backgroundColor: '#ecfdf5',
    borderRadius: 12,
    padding: 14,
    marginTop: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#10b981',
  },
  infoText: {
    fontSize: 14,
    color: '#047857',
    fontWeight: '500' as const,
  },
});
