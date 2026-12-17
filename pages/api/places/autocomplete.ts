import type { NextApiRequest, NextApiResponse } from 'next';

const getApiKey = () =>
  process.env.GOOGLE_MAPS_SERVER_KEY || process.env.NEXT_PUBLIC_MAP_API_KEY || '';

export interface IPlaceAutocompleteSuggestion {
  placeId: string;
  text: string;
  secondaryText: string;
}

interface IAutocompleteApiResponse {
  suggestions?: IPlaceAutocompleteSuggestion[];
  message?: string;
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<IAutocompleteApiResponse>
) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  const { input, sessionToken } = req.query;

  if (!input || typeof input !== 'string' || input.trim().length < 3) {
    return res.status(200).json({ suggestions: [] });
  }

  const apiKey = getApiKey();
  if (!apiKey) {
    return res.status(500).json({ message: 'Google Maps API key not configured on server' });
  }

  try {
    const payload: Record<string, unknown> = {
      input: input.trim(),
    };

    if (sessionToken && typeof sessionToken === 'string') {
      payload.sessionToken = sessionToken;
    }

    const response = await fetch('https://places.googleapis.com/v1/places:autocomplete', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': apiKey,
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Google Places Autocomplete error:', response.status, errorText);
      return res
        .status(response.status)
        .json({ message: 'Failed to fetch suggestions from Google' });
    }

    const data = await response.json();
    const suggestions: IPlaceAutocompleteSuggestion[] = (data.suggestions || [])
      .filter((item: any) => Boolean(item.placePrediction))
      .map((item: any) => ({
        placeId:
          item.placePrediction.placeId ||
          item.placePrediction.place?.replace(/^places\//, '') ||
          '',
        text:
          item.placePrediction.structuredFormat?.mainText?.text ||
          item.placePrediction.text?.text ||
          '',
        secondaryText: item.placePrediction.structuredFormat?.secondaryText?.text || '',
      }));

    return res.status(200).json({ suggestions });
  } catch (error) {
    console.error('Autocomplete API error:', error);
    return res.status(500).json({
      message: 'Internal server error while fetching autocomplete suggestions',
    });
  }
}
