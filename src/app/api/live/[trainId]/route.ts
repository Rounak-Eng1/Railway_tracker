import { NextRequest, NextResponse } from 'next/server';
import { fetchLiveTrainFromRailRadar } from '../../../../lib/railRadarService';
import { getLiveJourneyState } from '../../../../lib/liveStatusEngine';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ trainId: string }> }
) {
  const resolvedParams = await params;
  const trainId = resolvedParams.trainId || 'trn_12951';
  const cleanNumber = trainId.replace('trn_', '');

  console.log(`[API /api/live/${cleanNumber}] Hitting RailRadar Live API...`);

  // Attempt live API hit
  const liveState = await fetchLiveTrainFromRailRadar(cleanNumber);

  if (liveState) {
    return NextResponse.json({
      success: true,
      source: 'RailRadar_Live_API',
      data: liveState,
    });
  }

  // Fallback engine if provider API is rate-limited or unavailable
  console.log(`[API /api/live/${cleanNumber}] Using normalized fallback engine`);
  const fallbackState = getLiveJourneyState(trainId);

  return NextResponse.json({
    success: true,
    source: 'RailGaadi_Engine_Fallback',
    data: fallbackState,
  });
}
