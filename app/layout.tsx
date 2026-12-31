import type { Metadata } from 'next';
import { brandName, publisherName } from '@/lib/brand';
import './globals.css';
import './expanded.css';
import './pixels.css';
import './duo.css';
import './party.css';
import './rink.css';
import './arcade.css';
import './paint.css';
import './scoop.css';
import './night.css';
import './filters.css';
import './memories.css';
import './express.css';
import './garden.css';
import './island.css';
import './quiz.css';
import './putt.css';
import './cafe.css';
import './house.css';
import './penalty.css';
import './balloon.css';
import './domino.css';
import './sweep.css';
import './eights.css';
import './darts.css';
import './rush.css';
import './checkers.css';
import './sprint.css';
import './pool.css';
import './chess.css';
import './fleet.css';
import './dive.css';
import './signals.css';
import './arch.css';
import './bingo.css';
import './manor.css';
import './speed.css';
import './comic.css';
import './clash.css';
import './pet.css';
import './dig.css';
import './trail.css';
import './auction.css';
import './cup.css';
import './curation.css';
import './game-size.css';
import './wide-play.css';
import './wide-sports.css';
import './wide-art.css';
import './wide-boards.css';
import './wide-adventures.css';
import './phone.css';
import './phone-play.css';
import './phone-sports.css';
import './phone-art.css';
import './phone-boards.css';
import './phone-adventures.css';
import './sports20.css';
import './hidden20.css';
import './puzzles20.css';
import './travel-words.css';
import './just-us.css';
import './discovery.css';
import './couples.css';
import './tools.css';

export const metadata: Metadata = {
  applicationName: brandName,
  publisher: publisherName,
  referrer: 'no-referrer',
  icons: { icon: '/favicon.svg' },
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-GB">
      <body>{children}</body>
    </html>
  );
}
