import React, { useEffect, useRef, useState } from 'react';
import InputFieldCommon from '@/ui/CommonInput/CommonInput';

export interface StructuredAddress {
  address: string;
  city: string;
  state: string;
  zip: string;
  country: string;
  lat: number | null;
  lng: number | null;
}

export interface AddressAutocompleteProps {
  defaultValue?: string;
  value?: string;
  onAddressSelect: (addressData: StructuredAddress) => void;
  onChange?: (value: string) => void;
  placeholder?: string;
  labelName?: string;
  error?: boolean;
  helperText?: string;
  disabled?: boolean;
  required?: boolean;
  className?: string;
}

export const AddressAutocomplete: React.FC<AddressAutocompleteProps> = ({
  defaultValue = '',
  value,
  onAddressSelect,
  onChange,
  placeholder = 'Enter address',
  labelName,
  error,
  helperText,
  disabled = false,
  required = false,
  className,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [inputValue, setInputValue] = useState(value !== undefined ? value : defaultValue);
  const autocompleteRef = useRef<any>(null);

  useEffect(() => {
    if (value !== undefined) {
      setInputValue(value);
    } else if (defaultValue) {
      setInputValue(defaultValue);
    }
  }, [value, defaultValue]);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    const initAutocomplete = () => {
      if (!(window as any).google?.maps?.places?.Autocomplete || !inputRef.current) {
        return false;
      }

      // Initialize Google Places Autocomplete
      const autocomplete = new (window as any).google.maps.places.Autocomplete(inputRef.current, {
        types: ['address'],
        componentRestrictions: { country: 'us' }, // Adjust if international
        fields: ['address_components', 'formatted_address', 'geometry'],
      });

      autocompleteRef.current = autocomplete;

      // Listen for place selection
      autocomplete.addListener('place_changed', () => {
        const place = autocomplete.getPlace();
        if (!place || !place.geometry) {
          return;
        }

        // 1. Raw formatted address string
        const fullAddress = place.formatted_address || inputRef.current?.value || '';
        setInputValue(fullAddress);
        onChange?.(fullAddress);

        // 2. Extract structured components
        let city = '';
        let state = '';
        let zip = '';
        let country = 'US';

        if (place.address_components) {
          place.address_components.forEach((comp: any) => {
            const types = comp.types || [];
            if (types.includes('locality')) {
              city = comp.long_name;
            } else if (!city && types.includes('sublocality_level_1')) {
              city = comp.long_name;
            } else if (types.includes('administrative_area_level_1')) {
              state = comp.short_name; // e.g. "PA", "NY", "CA"
            } else if (types.includes('postal_code')) {
              zip = comp.long_name;
            } else if (types.includes('country')) {
              country = comp.short_name; // e.g. "US"
            }
          });
        }

        // 3. Extract coordinates (lat() and lng() are methods on google.maps.LatLng)
        const lat = place.geometry.location ? place.geometry.location.lat() : null;
        const lng = place.geometry.location ? place.geometry.location.lng() : null;

        // 4. Return extracted data
        onAddressSelect({
          address: fullAddress,
          city,
          state,
          zip,
          country,
          lat,
          lng,
        });
      });

      return true;
    };

    if (!initAutocomplete()) {
      const interval = setInterval(() => {
        if (initAutocomplete()) {
          clearInterval(interval);
        }
      }, 200);
      return () => {
        clearInterval(interval);
        if (
          autocompleteRef.current &&
          (window as any).google?.maps?.event?.clearInstanceListeners
        ) {
          (window as any).google.maps.event.clearInstanceListeners(autocompleteRef.current);
        }
      };
    }

    return () => {
      if (autocompleteRef.current && (window as any).google?.maps?.event?.clearInstanceListeners) {
        (window as any).google.maps.event.clearInstanceListeners(autocompleteRef.current);
      }
    };
  }, [onAddressSelect, onChange]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setInputValue(val);
    onChange?.(val);
    onAddressSelect({
      address: val,
      city: '',
      state: '',
      zip: '',
      country: 'US',
      lat: null,
      lng: null,
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      // Prevent unintended form submission when pressing enter to select a place
      e.preventDefault();
    }
  };

  return (
    <InputFieldCommon
      ref={inputRef}
      value={inputValue}
      onChange={handleInputChange}
      onKeyDown={handleKeyDown}
      placeholder={placeholder}
      labelName={labelName}
      error={error}
      helperText={helperText}
      disabled={disabled}
      required={required}
      className={className}
    />
  );
};

export default AddressAutocomplete;
