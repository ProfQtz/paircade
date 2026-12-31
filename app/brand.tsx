import { Heart } from 'lucide-react';
import { productName, publisherName } from '@/lib/brand';

export function Wordmark() {
  return (
    <>
      <span className="brandIcon" aria-hidden="true">
        <img src="/favicon.svg" width="40" height="35" alt="" />
        <svg className="brandCrown" viewBox="0 0 13 9" fill="none" shapeRendering="crispEdges">
          <path fill="#301844" d="M0 1h2v1h2v1h1V1h1V0h1v1h1v2h1V2h2V1h2v5h-1v3H1V6H0z" />
          <path fill="#ffca4e" d="M1 3h2v1h3V2h1v2h3V3h2v2h-1v2H2V5H1z" />
          <path fill="#ff9333" d="M2 7h9v1H2z" />
          <path fill="#fff3a1" d="M2 4h1v1H2zm4-2h1v2H6zm4 2h1v1h-1z" />
        </svg>
      </span>
      <span className="brandWords">
        <span>{productName}</span>{' '}
        <span className="brandByline">
          by <strong>{publisherName}</strong>
        </span>
      </span>
    </>
  );
}

export function Signature() {
  return (
    <span className="brandSignature">
      <span>
        {productName} by <strong>{publisherName}</strong>
      </span>
      <Heart size={15} fill="#fa6490" color="#fa6490" aria-hidden="true" />
      Made for two
    </span>
  );
}
