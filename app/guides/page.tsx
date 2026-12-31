import { RoundSuggestions } from '../couples/links';
import { collectionsForGuide } from '@/lib/collections';
import { guidesMeta, guides, guidePath } from '@/lib/discovery';
import { Frame, GuideLinks, IndexList } from '../discovery';
export const metadata = guidesMeta;
export default function GuideIndex() {
  return (
    <Frame crumbs={[['Date ideas', '/guides']]}>
      <IndexList name="Date night ideas" items={guides.map((g) => [g.title, guidePath(g)])} />
      <div className="dLead">
        <h1>Date night ideas for couples</h1>
        <p>
          Sharing a sofa or calling from different cities? Find a question to ask, a game to play or a plan
          for the whole evening.
        </p>
      </div>
      <GuideLinks items={guides} />
      <RoundSuggestions items={collectionsForGuide('questions-for-couples')} />
    </Frame>
  );
}
