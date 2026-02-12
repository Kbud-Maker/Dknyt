interface BlockPaletteProps {
  onAddSelect: () => void;
  onAddJoin: () => void;
  onAddWhere: () => void;
  onAddGroupBy: () => void;
  onAddHaving: () => void;
  onAddOrderBy: () => void;
}

const blocks = [
  { label: 'SELECT', color: '#4f46e5', key: 'select' },
  { label: 'JOIN', color: '#0891b2', key: 'join' },
  { label: 'WHERE', color: '#d97706', key: 'where' },
  { label: 'GROUP BY', color: '#7c3aed', key: 'groupBy' },
  { label: 'HAVING', color: '#be185d', key: 'having' },
  { label: 'ORDER BY', color: '#059669', key: 'orderBy' },
] as const;

export function BlockPalette(props: BlockPaletteProps) {
  const handlers: Record<string, () => void> = {
    select: props.onAddSelect,
    join: props.onAddJoin,
    where: props.onAddWhere,
    groupBy: props.onAddGroupBy,
    having: props.onAddHaving,
    orderBy: props.onAddOrderBy,
  };

  return (
    <div className="block-palette">
      <h3>Building Blocks</h3>
      <div className="palette-blocks">
        {blocks.map((b) => (
          <button
            key={b.key}
            className="palette-block"
            style={{ '--block-color': b.color } as React.CSSProperties}
            onClick={handlers[b.key]}
          >
            <span className="block-icon">+</span>
            {b.label}
          </button>
        ))}
      </div>
    </div>
  );
}
