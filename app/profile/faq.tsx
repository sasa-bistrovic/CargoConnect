import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Stack } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronDown, ChevronRight, HelpCircle, Book, MessageCircle, Phone, Mail } from 'lucide-react-native';
import { colors } from '@/constants/colors';
import { TranslatedText } from '@/components/TranslatedText';

interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category: 'general' | 'orders' | 'tracking' | 'payments' | 'vehicles';
}

interface GuideItem {
  id: string;
  title: string;
  description: string;
  steps: string[];
  category: 'getting-started' | 'orders' | 'tracking' | 'vehicles';
}

const faqData: FAQItem[] = [
  {
    id: '1',
    question: 'How do I create a new transport order?',
    answer: 'To create a new transport order, go to the Orders tab and tap the "+" button. Fill in the pickup and delivery details, select your preferred vehicle type, and submit the order.',
    category: 'orders'
  },
  {
    id: '2',
    question: 'How can I track my shipment?',
    answer: 'You can track your shipment in real-time by going to the Tracking tab. All your active orders will be displayed with their current status and location.',
    category: 'tracking'
  },
  {
    id: '3',
    question: 'What payment methods are accepted?',
    answer: 'We accept various payment methods including credit cards, bank transfers, and digital wallets. Payment is processed securely after order completion.',
    category: 'payments'
  },
  {
    id: '4',
    question: 'How do I add a new vehicle to my fleet?',
    answer: 'As a transporter, you can add vehicles by going to Profile > Manage Vehicles > Add Vehicle. Provide vehicle details, registration, and upload required documents.',
    category: 'vehicles'
  },
  {
    id: '5',
    question: 'What should I do if there\'s an issue with my order?',
    answer: 'If you encounter any issues, you can contact support through the app or call our customer service. You can also report issues directly from the order details page.',
    category: 'general'
  },
  {
    id: '6',
    question: 'How do I change my account information?',
    answer: 'You can update your account information by going to Profile > Edit Profile. Make sure to save your changes after updating.',
    category: 'general'
  }
];

const guideData: GuideItem[] = [
  {
    id: '1',
    title: 'Getting Started with LogiTrack',
    description: 'Learn the basics of using LogiTrack for your logistics needs',
    steps: [
      'Complete your profile setup with accurate information',
      'Verify your email address and phone number',
      'Add your business details and preferences',
      'Explore the main features: Orders, Tracking, and Profile'
    ],
    category: 'getting-started'
  },
  {
    id: '2',
    title: 'Creating Your First Order',
    description: 'Step-by-step guide to placing your first transport order',
    steps: [
      'Tap the "+" button in the Orders tab',
      'Enter pickup location and contact details',
      'Enter delivery location and recipient information',
      'Select vehicle type and cargo details',
      'Review order summary and confirm',
      'Track your order in the Tracking tab'
    ],
    category: 'orders'
  },
  {
    id: '3',
    title: 'Real-time Tracking',
    description: 'How to monitor your shipments effectively',
    steps: [
      'Open the Tracking tab to see all active orders',
      'Tap on any order to see detailed tracking information',
      'View real-time location updates on the map',
      'Check status updates and estimated delivery times',
      'Receive notifications for important updates'
    ],
    category: 'tracking'
  },
  {
    id: '4',
    title: 'Managing Your Vehicle Fleet',
    description: 'For transporters: How to manage your vehicles',
    steps: [
      'Go to Profile > Manage Vehicles',
      'Tap "Add Vehicle" to register a new vehicle',
      'Upload required documents and photos',
      'Set vehicle availability and capacity',
      'Update vehicle status as needed',
      'Monitor vehicle performance and earnings'
    ],
    category: 'vehicles'
  }
];

export default function FAQScreen() {
  const [activeTab, setActiveTab] = useState<'faq' | 'guides'>('faq');
  const [expandedFAQ, setExpandedFAQ] = useState<string | null>(null);
  const [expandedGuide, setExpandedGuide] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const toggleFAQ = (id: string) => {
    setExpandedFAQ(expandedFAQ === id ? null : id);
  };

  const toggleGuide = (id: string) => {
    setExpandedGuide(expandedGuide === id ? null : id);
  };

  const filteredFAQs = selectedCategory === 'all' 
    ? faqData 
    : faqData.filter(item => item.category === selectedCategory);

  const filteredGuides = selectedCategory === 'all' 
    ? guideData 
    : guideData.filter(item => item.category === selectedCategory);

  const categories = [
    { id: 'all', label: 'All' },
    { id: 'general', label: 'General' },
    { id: 'orders', label: 'Orders' },
    { id: 'tracking', label: 'Tracking' },
    { id: 'vehicles', label: 'Vehicles' },
    { id: 'payments', label: 'Payments' },
    { id: 'getting-started', label: 'Getting Started' }
  ];

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <Stack.Screen 
        options={{ 
          title: 'FAQ & Guides',
          headerStyle: { backgroundColor: colors.white },
          headerTintColor: colors.text,
        }} 
      />
      
      <View style={styles.tabContainer}>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'faq' && styles.activeTab]}
          onPress={() => setActiveTab('faq')}
        >
          <HelpCircle size={20} color={activeTab === 'faq' ? colors.white : colors.primary} />
          <Text style={[styles.tabText, activeTab === 'faq' && styles.activeTabText]}>FAQ</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'guides' && styles.activeTab]}
          onPress={() => setActiveTab('guides')}
        >
          <Book size={20} color={activeTab === 'guides' ? colors.white : colors.primary} />
          <Text style={[styles.tabText, activeTab === 'guides' && styles.activeTabText]}>Guides</Text>
        </TouchableOpacity>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryContainer}>
        {categories.map((category) => (
          <TouchableOpacity
            key={category.id}
            style={[
              styles.categoryChip,
              selectedCategory === category.id && styles.activeCategoryChip
            ]}
            onPress={() => setSelectedCategory(category.id)}
          >
            <Text style={[
              styles.categoryChipText,
              selectedCategory === category.id && styles.activeCategoryChipText
            ]}>
              {category.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView style={styles.content}>
        {activeTab === 'faq' ? (
          <View>
            {filteredFAQs.map((item) => (
              <View key={item.id} style={styles.faqItem}>
                <TouchableOpacity 
                  style={styles.faqHeader}
                  onPress={() => toggleFAQ(item.id)}
                >
                  <Text style={styles.faqQuestion}>{item.question}</Text>
                  {expandedFAQ === item.id ? (
                    <ChevronDown size={20} color={colors.primary} />
                  ) : (
                    <ChevronRight size={20} color={colors.gray} />
                  )}
                </TouchableOpacity>
                
                {expandedFAQ === item.id && (
                  <View style={styles.faqAnswer}>
                    <Text style={styles.faqAnswerText}>{item.answer}</Text>
                  </View>
                )}
              </View>
            ))}
          </View>
        ) : (
          <View>
            {filteredGuides.map((item) => (
              <View key={item.id} style={styles.guideItem}>
                <TouchableOpacity 
                  style={styles.guideHeader}
                  onPress={() => toggleGuide(item.id)}
                >
                  <View style={styles.guideHeaderContent}>
                    <Text style={styles.guideTitle}>{item.title}</Text>
                    <Text style={styles.guideDescription}>{item.description}</Text>
                  </View>
                  {expandedGuide === item.id ? (
                    <ChevronDown size={20} color={colors.primary} />
                  ) : (
                    <ChevronRight size={20} color={colors.gray} />
                  )}
                </TouchableOpacity>
                
                {expandedGuide === item.id && (
                  <View style={styles.guideSteps}>
                    {item.steps.map((step, index) => (
                      <View key={index} style={styles.stepItem}>
                        <View style={styles.stepNumber}>
                          <Text style={styles.stepNumberText}>{index + 1}</Text>
                        </View>
                        <Text style={styles.stepText}>{step}</Text>
                      </View>
                    ))}
                  </View>
                )}
              </View>
            ))}
          </View>
        )}
        
        <View style={styles.contactSection}>
          <Text style={styles.contactTitle}>Need More Help?</Text>
          <Text style={styles.contactDescription}>
            Can't find what you're looking for? Contact our support team.
          </Text>
          
          <View style={styles.contactOptions}>
            <TouchableOpacity style={styles.contactOption}>
              <MessageCircle size={20} color={colors.primary} />
              <Text style={styles.contactOptionText}>Live Chat</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.contactOption}>
              <Phone size={20} color={colors.primary} />
              <Text style={styles.contactOptionText}>Call Support</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.contactOption}>
              <Mail size={20} color={colors.primary} />
              <Text style={styles.contactOptionText}>Email Us</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    margin: 16,
    borderRadius: 12,
    padding: 4,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 2,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 8,
    gap: 8,
  },
  activeTab: {
    backgroundColor: colors.primary,
  },
  tabText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.primary,
  },
  activeTabText: {
    color: colors.white,
  },
  categoryContainer: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  categoryChip: {
    backgroundColor: colors.white,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  activeCategoryChip: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  categoryChipText: {
    fontSize: 14,
    color: colors.text,
    fontWeight: '500',
  },
  activeCategoryChipText: {
    color: colors.white,
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
  },
  faqItem: {
    backgroundColor: colors.white,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 2,
  },
  faqHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  faqQuestion: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginRight: 12,
  },
  faqAnswer: {
    paddingHorizontal: 16,
    paddingBottom: 16,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  faqAnswerText: {
    fontSize: 14,
    color: colors.textLight,
    lineHeight: 20,
    marginTop: 12,
  },
  guideItem: {
    backgroundColor: colors.white,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 2,
  },
  guideHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  guideHeaderContent: {
    flex: 1,
    marginRight: 12,
  },
  guideTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 4,
  },
  guideDescription: {
    fontSize: 14,
    color: colors.textLight,
  },
  guideSteps: {
    paddingHorizontal: 16,
    paddingBottom: 16,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  stepItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: 12,
  },
  stepNumber: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    marginTop: 2,
  },
  stepNumberText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.white,
  },
  stepText: {
    flex: 1,
    fontSize: 14,
    color: colors.text,
    lineHeight: 20,
  },
  contactSection: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 20,
    marginTop: 20,
    marginBottom: 20,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 2,
  },
  contactTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 8,
  },
  contactDescription: {
    fontSize: 14,
    color: colors.textLight,
    marginBottom: 16,
  },
  contactOptions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  contactOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryLight,
    paddingVertical: 12,
    borderRadius: 8,
    marginHorizontal: 4,
    gap: 8,
  },
  contactOptionText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.primary,
  },
});