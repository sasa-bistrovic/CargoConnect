import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Modal,
  FlatList,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Stack, useRouter } from 'expo-router';
import { ChevronDown, Calculator as CalcIcon } from 'lucide-react-native';
import { useCalculation } from '@/contexts/CalculationContext';
import { COUNTRIES, BUSINESS_STRUCTURES, Country, BusinessStructure } from '@/constants/countries';

type PickerType = 'transporterCountry' | 'transporterBusiness' | 'platformCountry' | 'platformBusiness' | 'shipperCountry';

export default function CalculatorScreen() {
  const { state, updateField, calculate } = useCalculation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [pickerVisible, setPickerVisible] = useState<boolean>(false);
  const [pickerType, setPickerType] = useState<PickerType | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');

  const openPicker = (type: PickerType) => {
    setPickerType(type);
    setPickerVisible(true);
    setSearchQuery('');
  };

  const closePicker = () => {
    setPickerVisible(false);
    setPickerType(null);
    setSearchQuery('');
  };

  const handleSelect = (value: string) => {
    if (!pickerType) return;

    switch (pickerType) {
      case 'transporterCountry':
        updateField('transporterCountry', value as Country);
        break;
      case 'transporterBusiness':
        updateField('transporterBusinessStructure', value as BusinessStructure);
        break;
      case 'platformCountry':
        updateField('platformOwnerCountry', value as Country);
        break;
      case 'platformBusiness':
        updateField('platformOwnerBusinessStructure', value as BusinessStructure);
        break;
      case 'shipperCountry':
        updateField('shipperCountry', value as Country);
        break;
    }
    closePicker();
  };

  const handleCalculate = () => {
    calculate();
    router.push('/(tabs)/results');
  };

  const getPickerData = (): readonly string[] => {
    if (!pickerType) return [];
    
    if (pickerType === 'transporterBusiness' || pickerType === 'platformBusiness') {
      return BUSINESS_STRUCTURES;
    }
    return COUNTRIES;
  };

  const getPickerValue = (): string => {
    if (!pickerType) return '';
    
    switch (pickerType) {
      case 'transporterCountry':
        return state.transporterCountry;
      case 'transporterBusiness':
        return state.transporterBusinessStructure;
      case 'platformCountry':
        return state.platformOwnerCountry;
      case 'platformBusiness':
        return state.platformOwnerBusinessStructure;
      case 'shipperCountry':
        return state.shipperCountry;
      default:
        return '';
    }
  };

  const filteredData = getPickerData().filter((item) =>
    item.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={[styles.header, { paddingTop: insets.top + 20 }]}>
        <Text style={styles.headerTitle}>Global Cargo Tax Calculator</Text>
        <Text style={styles.headerSubtitle}>Calculate taxes, duties & commissions</Text>
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.contentContainer}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Base Information</Text>
          <View style={styles.card}>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Base Amount (€)</Text>
              <TextInput
                style={styles.input}
                value={state.baseAmount}
                onChangeText={(text) => updateField('baseAmount', text)}
                keyboardType="numeric"
                placeholder="Enter amount"
                placeholderTextColor="#9ca3af"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Platform Commission (%)</Text>
              <TextInput
                style={styles.input}
                value={state.platformCommissionRate}
                onChangeText={(text) => updateField('platformCommissionRate', text)}
                keyboardType="numeric"
                placeholder="Enter commission rate"
                placeholderTextColor="#9ca3af"
              />
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Transporter</Text>
          <View style={[styles.card, styles.transporterCard]}>
            <TouchableOpacity
              style={styles.picker}
              onPress={() => openPicker('transporterCountry')}
            >
              <Text style={styles.pickerLabel}>Country</Text>
              <View style={styles.pickerValue}>
                <Text style={styles.pickerText}>{state.transporterCountry}</Text>
                <ChevronDown size={20} color="#6b7280" />
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.picker}
              onPress={() => openPicker('transporterBusiness')}
            >
              <Text style={styles.pickerLabel}>Business Structure</Text>
              <View style={styles.pickerValue}>
                <Text style={styles.pickerText}>{state.transporterBusinessStructure}</Text>
                <ChevronDown size={20} color="#6b7280" />
              </View>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Platform Owner</Text>
          <View style={[styles.card, styles.platformCard]}>
            <TouchableOpacity
              style={styles.picker}
              onPress={() => openPicker('platformCountry')}
            >
              <Text style={styles.pickerLabel}>Country</Text>
              <View style={styles.pickerValue}>
                <Text style={styles.pickerText}>{state.platformOwnerCountry}</Text>
                <ChevronDown size={20} color="#6b7280" />
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.picker}
              onPress={() => openPicker('platformBusiness')}
            >
              <Text style={styles.pickerLabel}>Business Structure</Text>
              <View style={styles.pickerValue}>
                <Text style={styles.pickerText}>{state.platformOwnerBusinessStructure}</Text>
                <ChevronDown size={20} color="#6b7280" />
              </View>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Shipper</Text>
          <View style={[styles.card, styles.shipperCard]}>
            <TouchableOpacity
              style={styles.picker}
              onPress={() => openPicker('shipperCountry')}
            >
              <Text style={styles.pickerLabel}>Country</Text>
              <View style={styles.pickerValue}>
                <Text style={styles.pickerText}>{state.shipperCountry}</Text>
                <ChevronDown size={20} color="#6b7280" />
              </View>
            </TouchableOpacity>
          </View>
        </View>

        <TouchableOpacity style={styles.calculateButton} onPress={handleCalculate}>
          <CalcIcon size={24} color="#ffffff" />
          <Text style={styles.calculateButtonText}>Calculate Taxes & Fees</Text>
        </TouchableOpacity>
      </ScrollView>

      <Modal visible={pickerVisible} animationType="slide" transparent>
        <View style={[styles.modalOverlay, { paddingBottom: insets.bottom }]}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                Select {pickerType?.includes('Business') ? 'Business Structure' : 'Country'}
              </Text>
              <TouchableOpacity onPress={closePicker}>
                <Text style={styles.modalClose}>Done</Text>
              </TouchableOpacity>
            </View>

            <TextInput
              style={styles.searchInput}
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search..."
              placeholderTextColor="#9ca3af"
            />

            <FlatList
              data={filteredData}
              keyExtractor={(item) => item}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.modalItem,
                    item === getPickerValue() && styles.modalItemSelected,
                  ]}
                  onPress={() => handleSelect(item)}
                >
                  <Text
                    style={[
                      styles.modalItemText,
                      item === getPickerValue() && styles.modalItemTextSelected,
                    ]}
                  >
                    {item}
                  </Text>
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>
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
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: '#111827',
    marginBottom: 12,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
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
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '500' as const,
    color: '#374151',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#f9fafb',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#111827',
  },
  picker: {
    marginBottom: 16,
  },
  pickerLabel: {
    fontSize: 14,
    fontWeight: '500' as const,
    color: '#374151',
    marginBottom: 8,
  },
  pickerValue: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#f9fafb',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  pickerText: {
    fontSize: 16,
    color: '#111827',
    flex: 1,
  },
  calculateButton: {
    backgroundColor: '#1e40af',
    borderRadius: 16,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    marginTop: 8,
    shadowColor: '#1e40af',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  calculateButtonText: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: '#ffffff',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '80%',
    paddingBottom: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: '#111827',
  },
  modalClose: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#1e40af',
  },
  searchInput: {
    backgroundColor: '#f9fafb',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#111827',
    margin: 20,
    marginBottom: 0,
  },
  modalItem: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  modalItemSelected: {
    backgroundColor: '#eff6ff',
  },
  modalItemText: {
    fontSize: 16,
    color: '#374151',
  },
  modalItemTextSelected: {
    color: '#1e40af',
    fontWeight: '600' as const,
  },
});
