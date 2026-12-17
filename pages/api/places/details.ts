import type { NextApiRequest, NextApiResponse } from 'next';

const getApiKey = () =>
  process.env.GOOGLE_MAPS_SERVER_KEY || process.env.NEXT_PUBLIC_MAP_API_KEY || '';

export interface IPlaceDetailsResponse {
  id?: string;
  formattedAddress?: string;
  location?: {
    lat: number;
    lng: number;
  };
  city?: string;
  state?: string;
  zip?: string;
  country?: string;
  message?: string;
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<IPlaceDetailsResponse>
) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  const { placeId, sessionToken } = req.query;

  if (!placeId || typeof placeId !== 'string') {
    return res.status(400).json({ message: 'placeId query parameter is required' });
  }

  const apiKey = getApiKey();
  if (!apiKey) {
    return res.status(500).json({ message: 'Google Maps API key not configured on server' });
  }

  try {
    const cleanPlaceId = placeId.replace(/^places\//, '');
    const url = new URL(
      `https://places.googleapis.com/v1/places/${encodeURIComponent(cleanPlaceId)}`
    );

    if (sessionToken && typeof sessionToken === 'string') {
      url.searchParams.set('sessionToken', sessionToken);
    }

    const response = await fetch(url.toString(), {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': apiKey,
        // Request location and addressComponents
        'X-Goog-FieldMask': 'id,formattedAddress,location,addressComponents',
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Google Place Details error:', response.status, errorText);
      return res
        .status(response.status)
        .json({ message: 'Failed to fetch place details from Google' });
    }

    const data = await response.json();

    let city = '';
    let state = '';
    let zip = '';
    let country = 'US';

    if (Array.isArray(data.addressComponents)) {
      data.addressComponents.forEach((comp: any) => {
        const types = comp.types || [];
        if (types.includes('locality')) {
          city = comp.longText || comp.shortText || '';
        } else if (!city && types.includes('sublocality_level_1')) {
          city = comp.longText || comp.shortText || '';
        } else if (types.includes('administrative_area_level_1')) {
          state = comp.shortText || comp.longText || '';
        } else if (types.includes('postal_code')) {
          zip = comp.longText || comp.shortText || '';
        } else if (types.includes('country')) {
          country = comp.shortText || comp.longText || 'US';
        }
      });
    }

    return res.status(200).json({
      id: data.id || cleanPlaceId,
      formattedAddress: data.formattedAddress || '',
      location: {
        lat: data.location?.latitude ?? 0,
        lng: data.location?.longitude ?? 0,
      },
      city,
      state,
      zip,
      country,
    });
  } catch (error) {
    console.error('Place Details API error:', error);
    return res.status(500).json({
      message: 'Internal server error while fetching place details',
    });
  }
}
