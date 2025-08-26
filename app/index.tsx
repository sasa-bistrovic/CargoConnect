import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  Alert,
  Platform,
  Dimensions,
} from 'react-native';
import * as Location from 'expo-location';
import { MapPin, Navigation, Plus, Minus, Search, Menu } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import NativeMapView from '@/components/NativeMapView';

const { width, height } = Dimensions.get('window');

export default function MapsScreen() {
  const insets = useSafeAreaInsets();
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  
  const [mapRef, setMapRef] = useState<any>(null);
  const [region, setRegion] = useState({
    latitude: 37.78825,
    longitude: -122.4324,
    latitudeDelta: 0.0922,
    longitudeDelta: 0.0421,
  });
  const [showInfoPanel, setShowInfoPanel] = useState(true);

  useEffect(() => {
    (async () => {
      if (Platform.OS === 'web') {
        console.log('Running on web - using default location');
        return;
      }

      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setErrorMsg('Permission to access location was denied');
        return;
      }

      try {
        let location = await Location.getCurrentPositionAsync({});
        setLocation(location);
        const newRegion = {
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
          latitudeDelta: 0.0922,
          longitudeDelta: 0.0421,
        };
        setRegion(newRegion);
      } catch (error) {
        console.log('Error getting location:', error);
        setErrorMsg('Could not get current location');
      }
    })();
  }, []);

  const goToCurrentLocation = async () => {
    if (Platform.OS === 'web') {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            const newRegion = {
              latitude: position.coords.latitude,
              longitude: position.coords.longitude,
              latitudeDelta: 0.01,
              longitudeDelta: 0.01,
            };
            setRegion(newRegion);
            if (mapRef && mapRef.setCenter) {
              mapRef.setCenter({ lat: position.coords.latitude, lng: position.coords.longitude });
              mapRef.setZoom(15);
            }
          },
          (error) => {
            Alert.alert('Error', 'Could not get current location: ' + error.message);
          }
        );
      } else {
        Alert.alert('Error', 'Geolocation is not supported by this browser');
      }
      return;
    }

    if (location && mapRef) {
      mapRef.animateToRegion({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      }, 1000);
    } else {
      try {
        let newLocation = await Location.getCurrentPositionAsync({});
        setLocation(newLocation);
        if (mapRef) {
          mapRef.animateToRegion({
            latitude: newLocation.coords.latitude,
            longitude: newLocation.coords.longitude,
            latitudeDelta: 0.01,
            longitudeDelta: 0.01,
          }, 1000);
        }
      } catch {
        Alert.alert('Error', 'Could not get current location');
      }
    }
  };

  const zoomIn = () => {
    if (Platform.OS === 'web') {
      if (mapRef && mapRef.setZoom) {
        const currentZoom = mapRef.getZoom();
        mapRef.setZoom(currentZoom + 1);
      }
      return;
    }
    
    if (mapRef) {
      mapRef.animateToRegion({
        ...region,
        latitudeDelta: region.latitudeDelta * 0.5,
        longitudeDelta: region.longitudeDelta * 0.5,
      }, 500);
    }
  };

  const zoomOut = () => {
    if (Platform.OS === 'web') {
      if (mapRef && mapRef.setZoom) {
        const currentZoom = mapRef.getZoom();
        mapRef.setZoom(currentZoom - 1);
      }
      return;
    }
    
    if (mapRef) {
      mapRef.animateToRegion({
        ...region,
        latitudeDelta: region.latitudeDelta * 2,
        longitudeDelta: region.longitudeDelta * 2,
      }, 500);
    }
  };

  const onRegionChange = (newRegion: any) => {
    // Only update region state if there's a significant change to prevent infinite loops
    const hasSignificantChange = 
      Math.abs(region.latitude - newRegion.latitude) > 0.001 ||
      Math.abs(region.longitude - newRegion.longitude) > 0.001 ||
      Math.abs(region.latitudeDelta - newRegion.latitudeDelta) > 0.01 ||
      Math.abs(region.longitudeDelta - newRegion.longitudeDelta) > 0.01;
    
    if (hasSignificantChange) {
      setRegion(newRegion);
    }
  };

  const onMapPress = (event: any) => {
    // Map press handler - no markers added
    console.log('Map pressed at:', event.nativeEvent.coordinate);
  };

  const renderMap = () => {
    return (
      <NativeMapView
        region={region}
        markers={[]}
        onRegionChangeComplete={onRegionChange}
        onMapPress={onMapPress}
        setMapRef={setMapRef}
        style={styles.map}
      />
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: '#1a1a1a' }]}>
      {renderMap()}

      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <TouchableOpacity style={styles.headerButton}>
          <Menu size={24} color="#333" />
        </TouchableOpacity>
        <View style={styles.searchContainer}>
          <Search size={20} color="#666" />
          <Text style={styles.searchPlaceholder}>Search places...</Text>
        </View>
      </View>

      {/* Floating Action Buttons */}
      <View style={[styles.fabContainer, { bottom: showInfoPanel ? 140 : 40 }]}>
        <TouchableOpacity style={styles.fab} onPress={goToCurrentLocation}>
          <Navigation size={24} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      {/* Zoom Controls */}
      <View style={[styles.zoomControls, { top: insets.top + 80 }]}>
        <TouchableOpacity style={styles.zoomButton} onPress={zoomIn}>
          <Plus size={20} color="#333" />
        </TouchableOpacity>
        <TouchableOpacity style={[styles.zoomButton, styles.zoomButtonBottom]} onPress={zoomOut}>
          <Minus size={20} color="#333" />
        </TouchableOpacity>
      </View>

      {/* Info Panel */}
      {showInfoPanel && (
        <View style={[styles.infoPanel, { paddingBottom: insets.bottom + 16 }]}>
          <TouchableOpacity 
            style={styles.infoPanelToggle}
            onPress={() => setShowInfoPanel(false)}
          >
            <View style={styles.infoPanelHandle} />
          </TouchableOpacity>
          <View style={styles.infoPanelHeader}>
            <MapPin size={20} color="#4ECDC4" />
            <Text style={styles.infoPanelTitle}>Explore Maps</Text>
          </View>
          <Text style={styles.infoPanelText}>
            Platform: {Platform.OS}
          </Text>
          <Text style={styles.infoPanelSubtext}>
            Explore the map and navigate to different locations
          </Text>
          {errorMsg && (
            <Text style={styles.errorText}>{errorMsg}</Text>
          )}
        </View>
      )}

      {/* Show panel button when hidden */}
      {!showInfoPanel && (
        <TouchableOpacity 
          style={[styles.showPanelButton, { bottom: insets.bottom + 20 }]}
          onPress={() => setShowInfoPanel(true)}
        >
          <MapPin size={20} color="#FFFFFF" />
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    width: width,
    height: height,
  },
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    backdropFilter: 'blur(10px)',
  },
  headerButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  searchContainer: {
    flex: 1,
    height: 44,
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  searchPlaceholder: {
    marginLeft: 8,
    color: '#666',
    fontSize: 16,
  },
  fabContainer: {
    position: 'absolute',
    right: 20,
  },
  fab: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#4ECDC4',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
  },
  zoomControls: {
    position: 'absolute',
    right: 20,
  },
  zoomButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    marginBottom: 2,
  },
  zoomButtonBottom: {
    marginBottom: 0,
  },
  infoPanel: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingTop: 20,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    elevation: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: -6,
    },
    shadowOpacity: 0.15,
    shadowRadius: 8,
  },
  infoPanelToggle: {
    alignItems: 'center',
    paddingVertical: 8,
    marginBottom: 8,
  },
  infoPanelHandle: {
    width: 40,
    height: 4,
    backgroundColor: '#E0E0E0',
    borderRadius: 2,
  },
  infoPanelHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  infoPanelTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#333',
    marginLeft: 8,
  },
  infoPanelText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 6,
    fontWeight: '500',
  },
  infoPanelSubtext: {
    fontSize: 13,
    color: '#999',
    fontStyle: 'italic',
    lineHeight: 18,
  },
  errorText: {
    fontSize: 12,
    color: '#FF6B6B',
    marginTop: 8,
    fontWeight: '500',
  },
  showPanelButton: {
    position: 'absolute',
    left: 20,
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#4ECDC4',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
  },

});