import { toolById, toolPath, type ToolId, type DateTool } from '@/lib/date-tools';
import { Cover } from '../discovery';

export function ToolLinks({ ids }: { ids: ToolId[] }) {
  return (
    <div className="dtLinks">
      {ids.map((id) => {
        const t = toolById(id);
        return (
          <a className="dtLink" key={id} href={toolPath(t)}>
            <Cover id={t.hero} />
            <div>
              <small>{t.badge}</small>
              <strong>{t.label}</strong>
            </div>
          </a>
        );
      })}
    </div>
  );
}
export function ToolSuggestion({ tool }: { tool: DateTool }) {
  return (
    <a href={toolPath(tool)} className="dtInline">
      <Cover id={tool.hero} />
      <span>
        <small>{tool.badge}</small>
        <strong>{tool.label}</strong>
      </span>
    </a>
  );
}
