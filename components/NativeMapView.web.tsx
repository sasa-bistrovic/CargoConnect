import React, { useEffect, useRef } from 'react';
import { View } from 'react-native';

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

declare global {
  interface Window {
    L: any;
  }
}

export default function NativeMapView({
  region,
  markers,
  onRegionChangeComplete,
  onMapPress,
  setMapRef,
  style,
}: NativeMapViewProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const googleMapRef = useRef<any>(null);
  const isInitialized = useRef(false);
  const lastRegionRef = useRef(region);

  // Initialize map only once
  useEffect(() => {
    const initializeMap = () => {
      if (!mapRef.current || !window.L || isInitialized.current) return;

      try {
        if (mapRef.current) {
          mapRef.current.innerHTML = '';
        }

        const map = window.L.map(mapRef.current, {
          center: [region.latitude, region.longitude],
          zoom: Math.round(Math.log(360 / region.latitudeDelta) / Math.LN2),
          zoomControl: false
        });

        window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '© OpenStreetMap contributors',
          maxZoom: 19
        }).addTo(map);

        googleMapRef.current = map;
        isInitialized.current = true;
        setMapRef(map);
        lastRegionRef.current = region;

        map.on('click', (event: any) => {
          const coordinate = {
            latitude: event.latlng.lat,
            longitude: event.latlng.lng
          };
          onMapPress({ nativeEvent: { coordinate } });
        });

        map.on('moveend', () => {
          const center = map.getCenter();
          const bounds = map.getBounds();
          if (center && bounds) {
            const ne = bounds.getNorthEast();
            const sw = bounds.getSouthWest();
            const newRegion = {
              latitude: center.lat,
              longitude: center.lng,
              latitudeDelta: ne.lat - sw.lat,
              longitudeDelta: ne.lng - sw.lng
            };
            
            // Only call onRegionChangeComplete if there's a significant change
            const hasSignificantChange = 
              Math.abs(lastRegionRef.current.latitude - newRegion.latitude) > 0.001 ||
              Math.abs(lastRegionRef.current.longitude - newRegion.longitude) > 0.001 ||
              Math.abs(lastRegionRef.current.latitudeDelta - newRegion.latitudeDelta) > 0.01 ||
              Math.abs(lastRegionRef.current.longitudeDelta - newRegion.longitudeDelta) > 0.01;
            
            if (hasSignificantChange) {
              lastRegionRef.current = newRegion;
              onRegionChangeComplete(newRegion);
            }
          }
        });

        console.log('Map initialized successfully');
      } catch (error) {
        console.error('Error initializing map:', error);
        isInitialized.current = false;
      }
    };

    const loadLeafletMaps = () => {
      if (window.L && !isInitialized.current) {
        initializeMap();
        return;
      }

      if (!document.querySelector('link[href*="leaflet"]')) {
        const leafletCSS = document.createElement('link');
        leafletCSS.rel = 'stylesheet';
        leafletCSS.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
        document.head.appendChild(leafletCSS);
      }
      
      if (!document.querySelector('script[src*="leaflet"]')) {
        const script = document.createElement('script');
        script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
        script.async = true;
        script.defer = true;
        script.onload = initializeMap;
        document.head.appendChild(script);
      } else if (!isInitialized.current) {
        initializeMap();
      }
    };

    if (!isInitialized.current) {
      loadLeafletMaps();
    }

    return () => {
      if (googleMapRef.current) {
        try {
          googleMapRef.current.remove();
        } catch (e) {
          console.log('Error removing map:', e);
        }
        googleMapRef.current = null;
        isInitialized.current = false;
      }
    };
  }, []);



  // Update region when it changes significantly
  useEffect(() => {
    if (!googleMapRef.current || !isInitialized.current) return;
    
    const hasSignificantChange = 
      Math.abs(lastRegionRef.current.latitude - region.latitude) > 0.001 ||
      Math.abs(lastRegionRef.current.longitude - region.longitude) > 0.001 ||
      Math.abs(lastRegionRef.current.latitudeDelta - region.latitudeDelta) > 0.01;
    
    if (hasSignificantChange) {
      try {
        googleMapRef.current.setView(
          [region.latitude, region.longitude], 
          Math.round(Math.log(360 / region.latitudeDelta) / Math.LN2)
        );
        lastRegionRef.current = region;
      } catch (e) {
        console.log('Error updating map view:', e);
      }
    }
  }, [region.latitude, region.longitude, region.latitudeDelta, region.longitudeDelta]);

  return (
    <View style={style}>
      <div
        ref={mapRef}
        style={{
          width: '100%',
          height: '100%',
          backgroundColor: '#f8f9fa'
        }}
      />
    </View>
  );
}

