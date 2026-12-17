import LocationOnIcon from '@mui/icons-material/LocationOn';
import SearchIcon from '@mui/icons-material/Search';
import {
  Box,
  CircularProgress,
  ClickAwayListener,
  Divider,
  InputBase,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Paper,
  Popper,
  Typography,
} from '@mui/material';
import { useEffect, useRef, useState } from 'react';

export interface GooglePlace {
  formatted_address?: string;
  name?: string;
  geometry?: {
    location?: {
      lat: () => number;
      lng: () => number;
    };
  };
}

interface PlaceSearchProps {
  onPlaceSelect: (place: GooglePlace) => void;
  value: string;
  onChange: (value: string) => void;
  isLoading?: boolean;
}

export interface PlaceSuggestion {
  placeId: string;
  text: string;
  secondaryText: string;
}

const generateSessionToken = () =>
  typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : Math.random().toString(36).substring(2) + Date.now().toString(36);

const PlaceSearch: React.FC<PlaceSearchProps> = ({
  onPlaceSelect,
  value,
  onChange,
  isLoading = false,
}) => {
  const [suggestions, setSuggestions] = useState<PlaceSuggestion[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isFetching, setIsFetching] = useState(false);
  const [isUserTyping, setIsUserTyping] = useState(false); // Track if user is typing
  const inputRef = useRef<HTMLInputElement>(null);
  const anchorRef = useRef<HTMLDivElement>(null);
  const sessionTokenRef = useRef<string | null>(null);

  useEffect(() => {
    // Only fetch suggestions if user is actively typing
    if (!value || value.trim().length < 3 || !isUserTyping) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    const timeoutId = setTimeout(async () => {
      setIsFetching(true);
      try {
        if (!sessionTokenRef.current) {
          sessionTokenRef.current = generateSessionToken();
        }

        const res = await fetch(
          `/api/places/autocomplete?input=${encodeURIComponent(
            value.trim()
          )}&sessionToken=${encodeURIComponent(sessionTokenRef.current)}`
        );

        if (!res.ok) {
          setSuggestions([]);
          return;
        }

        const data = await res.json();
        setSuggestions(data.suggestions || []);
        setShowSuggestions(true);
      } catch (error) {
        console.error('Error fetching suggestions:', error);
        setSuggestions([]);
      } finally {
        setIsFetching(false);
      }
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [value, isUserTyping]);

  const handleSuggestionClick = async (suggestion: PlaceSuggestion) => {
    try {
      const token = sessionTokenRef.current || '';
      const res = await fetch(
        `/api/places/details?placeId=${encodeURIComponent(
          suggestion.placeId
        )}${token ? `&sessionToken=${encodeURIComponent(token)}` : ''}`
      );

      if (!res.ok) {
        throw new Error('Failed to fetch place details');
      }

      const data = await res.json();

      if (data.location) {
        const googlePlace: GooglePlace = {
          formatted_address: data.formattedAddress || undefined,
          name: suggestion.text || undefined,
          geometry: {
            location: {
              lat: () => data.location.lat,
              lng: () => data.location.lng,
            },
          },
        };

        onPlaceSelect(googlePlace);
        setShowSuggestions(false);
        setIsUserTyping(false); // Reset typing state
        sessionTokenRef.current = null;
      }
    } catch (error) {
      console.error('Error fetching place details:', error);
    }
  };

  const handleInputChange = (newValue: string) => {
    setIsUserTyping(true); // Mark as user typing
    onChange(newValue);
    if (!newValue) {
      setSuggestions([]);
      setShowSuggestions(false);
      setIsUserTyping(false);
      sessionTokenRef.current = null;
    }
  };

  // Reset typing state when value changes externally (from marker drag)
  useEffect(() => {
    // If loading state is active, it means marker was dragged
    if (isLoading) {
      setIsUserTyping(false);
      setShowSuggestions(false);
      setSuggestions([]);
    }
  }, [isLoading]);

  return (
    <ClickAwayListener onClickAway={() => setShowSuggestions(false)}>
      <Box ref={anchorRef}>
        <Box
          // elevation={4}
          sx={{
            p: 0.5,
            borderRadius: 3,
            display: 'flex',
            alignItems: 'center',
            width: '100%',
            backgroundColor: 'background.paper',
          }}
        >
          <Box sx={{ flexGrow: 1 }}>
            <InputBase
              inputRef={inputRef}
              placeholder='Search for a location...'
              fullWidth
              value={value}
              onChange={e => handleInputChange(e.target.value)}
              onFocus={() => {
                if (suggestions.length > 0 && isUserTyping) {
                  setShowSuggestions(true);
                }
              }}
              disabled={isLoading}
              sx={{
                px: 1.5,
                py: 0.75,
                fontSize: 14,
              }}
              startAdornment={
                <Box sx={{ display: 'flex', alignItems: 'center', mr: 1 }}>
                  {isLoading || isFetching ? (
                    <CircularProgress size={18} thickness={4} />
                  ) : (
                    <SearchIcon sx={{ color: 'text.secondary', fontSize: 20 }} />
                  )}
                </Box>
              }
            />
          </Box>
        </Box>

        {/* Sleek & Compact MUI Suggestions Dropdown */}
        <Popper
          open={showSuggestions && suggestions.length > 0}
          anchorEl={anchorRef.current}
          placement='bottom-start'
          style={{ width: anchorRef.current?.offsetWidth, zIndex: 1300 }}
        >
          <Paper
            elevation={8}
            sx={{
              mt: 0.5,
              borderRadius: 2,
              overflow: 'hidden',
              maxHeight: 350,
              overflowY: 'auto',
              backgroundColor: 'background.paper',
              border: theme => `1px solid ${theme.palette.divider}`,
              '&::-webkit-scrollbar': {
                width: '6px',
              },
              '&::-webkit-scrollbar-track': {
                backgroundColor: 'transparent',
              },
              '&::-webkit-scrollbar-thumb': {
                backgroundColor: 'rgba(0,0,0,0.2)',
                borderRadius: '3px',
                '&:hover': {
                  backgroundColor: 'rgba(0,0,0,0.3)',
                },
              },
            }}
          >
            <List disablePadding dense>
              {suggestions.map((suggestion, index) => (
                <Box key={index}>
                  <ListItem disablePadding>
                    <ListItemButton
                      onClick={() => handleSuggestionClick(suggestion)}
                      dense
                      sx={{
                        py: 1,
                        px: 1.5,
                        transition: 'all 0.2s ease',
                        '&:hover': {
                          backgroundColor: 'action.hover',
                          '& .MuiListItemIcon-root': {
                            color: 'primary.main',
                            transform: 'scale(1.1)',
                          },
                        },
                      }}
                    >
                      <ListItemIcon sx={{ minWidth: 32, transition: 'all 0.2s ease' }}>
                        <LocationOnIcon sx={{ fontSize: 20, color: 'text.secondary' }} />
                      </ListItemIcon>
                      <ListItemText
                        primary={
                          <Typography
                            variant='body2'
                            fontWeight={500}
                            sx={{
                              fontSize: '0.875rem',
                              lineHeight: 1.4,
                              color: 'text.primary',
                            }}
                          >
                            {suggestion.text}
                          </Typography>
                        }
                        secondary={
                          <Typography
                            variant='caption'
                            sx={{
                              fontSize: '0.75rem',
                              color: 'text.secondary',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                              display: 'block',
                              mt: 0.25,
                            }}
                          >
                            {suggestion.secondaryText}
                          </Typography>
                        }
                        sx={{ my: 0 }}
                      />
                    </ListItemButton>
                  </ListItem>
                  {index < suggestions.length - 1 && (
                    <Divider
                      sx={{
                        mx: 1.5,
                        borderColor: 'divider',
                        opacity: 0.6,
                      }}
                    />
                  )}
                </Box>
              ))}
            </List>
          </Paper>
        </Popper>
      </Box>
    </ClickAwayListener>
  );
};

export default PlaceSearch;
