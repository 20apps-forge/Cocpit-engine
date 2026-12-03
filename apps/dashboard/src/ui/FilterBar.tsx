import { useFilterStore } from "../state/filter-store";

export function FilterBar({
  tools,
  onRefresh,
  refreshing,
}: {
  tools: string[];
  onRefresh: () => void;
  refreshing: boolean;
}) {
  const { filter, setTool, setType, setQuery } = useFilterStore();

  return (
    <div className="filter-bar">
      <div className="field">
        <label htmlFor="filter-tool">Tool</label>
        <select
          id="filter-tool"
          value={filter.tool}
          onChange={(e) => setTool(e.target.value)}
        >
          <option value="">All tools</option>
          {tools.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </div>

      <div className="field">
        <label htmlFor="filter-type">Type</label>
        <select
          id="filter-type"
          value={filter.type}
          onChange={(e) => setType(e.target.value)}
        >
          <option value="">All types</option>
          <option value="pageview">pageview</option>
          <option value="click">click</option>
          <option value="error">error</option>
          <option value="custom">custom</option>
        </select>
      </div>

      <div className="field filter-search">
        <label htmlFor="filter-q">Search</label>
        <input
          id="filter-q"
          type="search"
          value={filter.q}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter url, tool, message..."
        />
      </div>

      <button
        type="button"
        className="btn btn-secondary"
        onClick={onRefresh}
        disabled={refreshing}
      >
        {refreshing ? "Refreshing..." : "Refresh"}
      </button>
    </div>
  );
}
