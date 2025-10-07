import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Stack } from 'expo-router';
import { TrendingUp, Building2, Package } from 'lucide-react-native';
import { useCalculation } from '@/contexts/CalculationContext';

export default function ResultsScreen() {
  const { state } = useCalculation();
  const insets = useSafeAreaInsets();
  const { result } = state;

  const formatCurrency = (amount: number): string => {
    return `€${amount.toFixed(2)}`;
  };

  if (!result) {
    return (
      <View style={styles.container}>
        <Stack.Screen options={{ headerShown: false }} />
        <View style={[styles.header, { paddingTop: insets.top + 20 }]}>
          <Text style={styles.headerTitle}>Calculation Results</Text>
          <Text style={styles.headerSubtitle}>Detailed breakdown of all charges</Text>
        </View>
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No calculation results yet</Text>
          <Text style={styles.emptySubtext}>Go to Calculator tab to start</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={[styles.header, { paddingTop: insets.top + 20 }]}>
        <Text style={styles.headerTitle}>Calculation Results</Text>
        <Text style={styles.headerSubtitle}>Detailed breakdown of all charges</Text>
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.contentContainer}>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>Grand Total</Text>
          <Text style={styles.summaryAmount}>{formatCurrency(result.grandTotal)}</Text>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <TrendingUp size={24} color="#10b981" />
            <Text style={styles.sectionTitle}>Transporter</Text>
          </View>
          <View style={[styles.card, styles.transporterCard]}>
            <Text style={styles.countryText}>{state.transporterCountry}</Text>
            <Text style={styles.businessText}>{state.transporterBusinessStructure}</Text>

            <View style={styles.divider} />

            <View style={styles.row}>
              <Text style={styles.rowLabel}>Revenue (after commission)</Text>
              <Text style={styles.rowValue}>
                {formatCurrency(parseFloat(state.baseAmount) - result.platformOwner.platformCommission)}
              </Text>
            </View>

            {result.transporter.vat > 0 && (
              <View style={styles.row}>
                <Text style={styles.rowLabel}>VAT</Text>
                <Text style={styles.rowValue}>{formatCurrency(result.transporter.vat)}</Text>
              </View>
            )}

            {result.transporter.incomeTax > 0 && (
              <View style={styles.row}>
                <Text style={styles.rowLabel}>Income Tax</Text>
                <Text style={styles.rowValue}>{formatCurrency(result.transporter.incomeTax)}</Text>
              </View>
            )}

            {result.transporter.socialSecurity > 0 && (
              <View style={styles.row}>
                <Text style={styles.rowLabel}>Social Security</Text>
                <Text style={styles.rowValue}>{formatCurrency(result.transporter.socialSecurity)}</Text>
              </View>
            )}

            {result.transporter.withholdingTax > 0 && (
              <View style={styles.row}>
                <Text style={styles.rowLabel}>Withholding Tax</Text>
                <Text style={styles.rowValue}>{formatCurrency(result.transporter.withholdingTax)}</Text>
              </View>
            )}

            {result.transporter.customsDuty > 0 && (
              <View style={styles.row}>
                <Text style={styles.rowLabel}>Customs Duty</Text>
                <Text style={styles.rowValue}>{formatCurrency(result.transporter.customsDuty)}</Text>
              </View>
            )}

            <View style={styles.divider} />

            <View style={styles.row}>
              <Text style={styles.totalLabel}>Total Charges</Text>
              <Text style={styles.totalValue}>{formatCurrency(result.transporter.subtotal)}</Text>
            </View>

            <View style={styles.row}>
              <Text style={styles.grandTotalLabel}>Total Cost</Text>
              <Text style={styles.grandTotalValue}>{formatCurrency(result.transporter.total)}</Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Building2 size={24} color="#3b82f6" />
            <Text style={styles.sectionTitle}>Platform Owner</Text>
          </View>
          <View style={[styles.card, styles.platformCard]}>
            <Text style={styles.countryText}>{state.platformOwnerCountry}</Text>
            <Text style={styles.businessText}>{state.platformOwnerBusinessStructure}</Text>

            <View style={styles.divider} />

            <View style={styles.row}>
              <Text style={styles.rowLabel}>Commission Revenue</Text>
              <Text style={styles.rowValue}>{formatCurrency(result.platformOwner.platformCommission)}</Text>
            </View>

            {result.platformOwner.vat > 0 && (
              <View style={styles.row}>
                <Text style={styles.rowLabel}>VAT</Text>
                <Text style={styles.rowValue}>{formatCurrency(result.platformOwner.vat)}</Text>
              </View>
            )}

            {result.platformOwner.incomeTax > 0 && (
              <View style={styles.row}>
                <Text style={styles.rowLabel}>Income Tax</Text>
                <Text style={styles.rowValue}>{formatCurrency(result.platformOwner.incomeTax)}</Text>
              </View>
            )}

            {result.platformOwner.socialSecurity > 0 && (
              <View style={styles.row}>
                <Text style={styles.rowLabel}>Social Security</Text>
                <Text style={styles.rowValue}>{formatCurrency(result.platformOwner.socialSecurity)}</Text>
              </View>
            )}

            {result.platformOwner.withholdingTax > 0 && (
              <View style={styles.row}>
                <Text style={styles.rowLabel}>Withholding Tax</Text>
                <Text style={styles.rowValue}>{formatCurrency(result.platformOwner.withholdingTax)}</Text>
              </View>
            )}

            {result.platformOwner.customsDuty > 0 && (
              <View style={styles.row}>
                <Text style={styles.rowLabel}>Customs Duty</Text>
                <Text style={styles.rowValue}>{formatCurrency(result.platformOwner.customsDuty)}</Text>
              </View>
            )}

            <View style={styles.divider} />

            <View style={styles.row}>
              <Text style={styles.totalLabel}>Total Charges</Text>
              <Text style={styles.totalValue}>{formatCurrency(result.platformOwner.subtotal)}</Text>
            </View>

            <View style={styles.row}>
              <Text style={styles.grandTotalLabel}>Total Cost</Text>
              <Text style={styles.grandTotalValue}>{formatCurrency(result.platformOwner.total)}</Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Package size={24} color="#f59e0b" />
            <Text style={styles.sectionTitle}>Shipper</Text>
          </View>
          <View style={[styles.card, styles.shipperCard]}>
            <Text style={styles.countryText}>{state.shipperCountry}</Text>

            <View style={styles.divider} />

            <View style={styles.row}>
              <Text style={styles.rowLabel}>Base Amount</Text>
              <Text style={styles.rowValue}>{formatCurrency(parseFloat(state.baseAmount))}</Text>
            </View>

            {result.shipper.vat > 0 && (
              <View style={styles.row}>
                <Text style={styles.rowLabel}>VAT</Text>
                <Text style={styles.rowValue}>{formatCurrency(result.shipper.vat)}</Text>
              </View>
            )}

            {result.shipper.withholdingTax > 0 && (
              <View style={styles.row}>
                <Text style={styles.rowLabel}>Withholding Tax</Text>
                <Text style={styles.rowValue}>{formatCurrency(result.shipper.withholdingTax)}</Text>
              </View>
            )}

            {result.shipper.customsDuty > 0 && (
              <View style={styles.row}>
                <Text style={styles.rowLabel}>Customs Duty</Text>
                <Text style={styles.rowValue}>{formatCurrency(result.shipper.customsDuty)}</Text>
              </View>
            )}

            <View style={styles.divider} />

            <View style={styles.row}>
              <Text style={styles.totalLabel}>Total Charges</Text>
              <Text style={styles.totalValue}>{formatCurrency(result.shipper.subtotal)}</Text>
            </View>

            <View style={styles.row}>
              <Text style={styles.grandTotalLabel}>Total Cost</Text>
              <Text style={styles.grandTotalValue}>{formatCurrency(result.shipper.total)}</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  header: {
    backgroundColor: '#1e40af',
    paddingHorizontal: 20,
    paddingVertical: 24,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700' as const,
    color: '#ffffff',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#bfdbfe',
  },
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    padding: 20,
    paddingBottom: 40,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: '600' as const,
    color: '#6b7280',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 16,
    color: '#9ca3af',
  },
  summaryCard: {
    backgroundColor: '#1e40af',
    borderRadius: 20,
    padding: 24,
    marginBottom: 24,
    alignItems: 'center',
    shadowColor: '#1e40af',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  summaryLabel: {
    fontSize: 16,
    color: '#bfdbfe',
    marginBottom: 8,
  },
  summaryAmount: {
    fontSize: 36,
    fontWeight: '700' as const,
    color: '#ffffff',
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600' as const,
    color: '#111827',
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  transporterCard: {
    borderLeftWidth: 4,
    borderLeftColor: '#10b981',
  },
  platformCard: {
    borderLeftWidth: 4,
    borderLeftColor: '#3b82f6',
  },
  shipperCard: {
    borderLeftWidth: 4,
    borderLeftColor: '#f59e0b',
  },
  countryText: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: '#111827',
    marginBottom: 4,
  },
  businessText: {
    fontSize: 14,
    color: '#6b7280',
  },
  divider: {
    height: 1,
    backgroundColor: '#e5e7eb',
    marginVertical: 16,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  rowLabel: {
    fontSize: 15,
    color: '#6b7280',
  },
  rowValue: {
    fontSize: 15,
    fontWeight: '500' as const,
    color: '#111827',
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#374151',
  },
  totalValue: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#374151',
  },
  grandTotalLabel: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: '#111827',
  },
  grandTotalValue: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: '#1e40af',
  },
});
