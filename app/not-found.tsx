import { Wordmark } from './brand';
import { missingMeta } from '@/lib/discovery';
export const metadata = missingMeta;

export default function NotFound() {
  return (
    <main className="wrap dLead dMissing">
      <div className="brand">
        <Wordmark />
      </div>
      <h1>We couldn’t find this page</h1>
      <p>Pick another game or head back to the arcade to join a room.</p>
      <nav className="dChips">
        <a href="/">Back to the arcade</a>
        <a href="/games">All games</a>
        <a href="/guides">Date ideas</a>
      </nav>
    </main>
  );
}
