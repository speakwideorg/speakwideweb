import type { NextApiRequest, NextApiResponse } from 'next';

const getApiKey = () =>
  process.env.GOOGLE_MAPS_SERVER_KEY || process.env.NEXT_PUBLIC_MAP_API_KEY || '';

export interface IGeocodeResponse {
  formattedAddress?: string;
  lat?: number;
  lng?: number;
  message?: string;
}

export default async function handler(req: NextApiRequest, res: NextApiResponse<IGeocodeResponse>) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  const { lat, lng } = req.query;

  const latNum = parseFloat(lat as string);
  const lngNum = parseFloat(lng as string);

  if (isNaN(latNum) || isNaN(lngNum)) {
    return res
      .status(400)
      .json({ message: 'Valid lat and lng numeric query parameters are required' });
  }

  const apiKey = getApiKey();
  if (!apiKey) {
    return res.status(500).json({ message: 'Google Maps API key not configured on server' });
  }

  try {
    const url = `https://maps.googleapis.com/maps/api/geocode/json?latlng=${encodeURIComponent(
      latNum
    )},${encodeURIComponent(lngNum)}&key=${encodeURIComponent(apiKey)}`;

    const response = await fetch(url);
    if (!response.ok) {
      return res.status(response.status).json({ message: 'Failed to reverse geocode location' });
    }

    const data = await response.json();
    if (data.status === 'OK' && data.results && data.results[0]) {
      return res.status(200).json({
        formattedAddress: data.results[0].formatted_address,
        lat: latNum,
        lng: lngNum,
      });
    }

    return res.status(200).json({
      formattedAddress: 'Address not found',
      lat: latNum,
      lng: lngNum,
    });
  } catch (error) {
    console.error('Geocode API error:', error);
    return res.status(500).json({
      message: 'Internal server error while reverse geocoding coordinates',
    });
  }
}
