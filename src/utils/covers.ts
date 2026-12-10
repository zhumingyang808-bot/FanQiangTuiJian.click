import type { ImageMetadata } from 'astro';
import coverRecommend from '@/assets/images/cover-recommend.jpg';
import coverAirportRecommend from '@/assets/images/cover-airport-recommend.jpg';
import coverLadderRecommend from '@/assets/images/cover-ladder-recommend.jpg';
import coverSoftware from '@/assets/images/cover-software.jpg';
import coverVpnVsAirport from '@/assets/images/cover-vpn-vs-airport.jpg';
import cover2027 from '@/assets/images/cover-2027.jpg';
import coverPlans from '@/assets/images/cover-plans.jpg';
import coverReviews from '@/assets/images/cover-reviews.jpg';
import coverAi from '@/assets/images/cover-ai.jpg';
import coverClients from '@/assets/images/cover-clients.jpg';
import coverTroubleshooting from '@/assets/images/cover-troubleshooting.jpg';
import coverKnowledge from '@/assets/images/cover-knowledge.jpg';

export const COVERS: Record<string, ImageMetadata> = {
  recommend: coverRecommend,
  'airport-recommend': coverAirportRecommend,
  'ladder-recommend': coverLadderRecommend,
  software: coverSoftware,
  'vpn-vs-airport': coverVpnVsAirport,
  '2027': cover2027,
  plans: coverPlans,
  reviews: coverReviews,
  ai: coverAi,
  clients: coverClients,
  troubleshooting: coverTroubleshooting,
  knowledge: coverKnowledge,
};

export function getCover(key: string): ImageMetadata {
  return COVERS[key] || coverRecommend;
}
