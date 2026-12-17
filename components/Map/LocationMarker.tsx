import { Marker } from '@vis.gl/react-google-maps';
import React, { useState } from 'react';
import { LocationData } from './LocationPicker';

interface LocationMarkerProps {
  position: google.maps.LatLngLiteral;
  onPositionChange: (newPosition: google.maps.LatLngLiteral) => void;
  reportLocationChange: (
    lat: number,
    lng: number,
    address: string | null,
    type: LocationData['source']
  ) => void;
}

const LocationMarker: React.FC<LocationMarkerProps> = ({
  position,
  onPositionChange,
  reportLocationChange,
}) => {
  const [address, setAddress] = useState('Drag marker to select location');
  const [isDragging, setIsDragging] = useState(false);

  const handleDragStart = () => {
    setIsDragging(true);
    reportLocationChange(position.lat, position.lng, null, 'drag_start');
  };

  const handleDragEnd = (event: google.maps.MapMouseEvent) => {
    setIsDragging(false);
    const latLng = event.latLng;
    if (!latLng) return;

    const lat = latLng.lat();
    const lng = latLng.lng();
    const newPosition = { lat, lng };
    onPositionChange(newPosition);

    fetch(
      `/api/places/geocode?lat=${encodeURIComponent(String(lat))}&lng=${encodeURIComponent(
        String(lng)
      )}`
    )
      .then(res => {
        if (!res.ok) throw new Error('Geocoding response not ok');
        return res.json();
      })
      .then(data => {
        const newAddress = data.formattedAddress || 'Address not found';
        setAddress(newAddress);
        reportLocationChange(lat, lng, newAddress, 'drag_end');
      })
      .catch(err => {
        console.error('Error reverse geocoding:', err);
        const errorMessage = 'Address not found';
        setAddress(errorMessage);
        reportLocationChange(lat, lng, errorMessage, 'error');
      });
  };

  return (
    <Marker
      position={position}
      draggable
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      title={address}
      animation={isDragging ? undefined : google.maps.Animation.DROP}
    />
  );
};

export default LocationMarker;
