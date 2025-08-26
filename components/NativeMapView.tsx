import React from 'react';
import { Platform, StyleSheet, View, Text } from 'react-native';
import { MapPin } from 'lucide-react-native';
import MapView, { PROVIDER_GOOGLE } from 'react-native-maps';

interface MarkerData {
  id: string;
  coordinate: {
    latitude: number;
    longitude: number;
  };
  title: string;
  description: string;
}

interface NativeMapViewProps {
  region: {
    latitude: number;
    longitude: number;
    latitudeDelta: number;
    longitudeDelta: number;
  };
  markers: MarkerData[];
  onRegionChangeComplete: (region: any) => void;
  onMapPress: (event: any) => void;
  setMapRef: (ref: any) => void;
  style: any;
}

export default function NativeMapView({
  region,
  markers,
  onRegionChangeComplete,
  onMapPress,
  setMapRef,
  style,
}: NativeMapViewProps) {
  console.log('NativeMapView rendering on platform:', Platform.OS);
  console.log('Region:', region);
  
  try {
    return (
      <MapView
        ref={setMapRef}
        style={style}
        provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
        initialRegion={region}
        region={region}
        onRegionChangeComplete={onRegionChangeComplete}
        onPress={onMapPress}
        showsUserLocation={true}
        showsMyLocationButton={false}
        showsCompass={Platform.OS === 'ios'}
        showsScale={Platform.OS === 'ios'}
        mapType="standard"
        loadingEnabled={true}
        loadingIndicatorColor="#4ECDC4"
        loadingBackgroundColor="#f8f9fa"
      >

      </MapView>
    );
  } catch (error) {
    console.log('Maps not available:', error);
    return (
      <View style={[style, styles.webMapContainer]}>
        <View style={styles.webMapPlaceholder}>
          <MapPin size={48} color="#4ECDC4" />
          <Text style={styles.webMapTitle}>Maps Not Available</Text>
          <Text style={styles.webMapSubtitle}>
            Native maps are not available on this platform.
            Error: {error?.toString()}
          </Text>
          <Text style={styles.webMapSubtitle}>
            Platform: {Platform.OS}
          </Text>
        </View>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  webMapContainer: {
    backgroundColor: '#f8f9fa',
    justifyContent: 'center',
    alignItems: 'center',
  },
  webMapPlaceholder: {
    alignItems: 'center',
    padding: 40,
    maxWidth: 400,
  },
  webMapTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#333',
    marginTop: 16,
    marginBottom: 8,
  },
  webMapSubtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 24,
  },
});