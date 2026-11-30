import { useState } from 'react';
import { currentIconfontNames, iconCatalogSize, localImageIconEntries, localSvgIcons } from '../handoff/icon-catalog';
import { Icon, type IconName } from './ui/Icon';

const lightGlyphs = new Set([
  'home-prospective', 'home-students', 'home-enrollment', 'home-orders',
  'home-timetable', 'home-roll-call', 'home-classes',
]);

function LocalIconGrid({ entries }: { entries: readonly { name: string; path: string; icon?: IconName }[] }) {
  return <ul className="icon-gallery">{entries.map(({ name, path, icon }) => <li className="icon-tile" key={path}>
    <span className="icon-preview" data-light-glyph={lightGlyphs.has(name) || undefined}>
      {icon ? <Icon name={icon} size="lg" /> : <img src={`${import.meta.env.BASE_URL}${path}`} className="icon-file-preview" alt="" loading="lazy" />}
    </span>
    <code>{name}</code>
    <small className="icon-asset-path">{path}</small>
  </li>)}</ul>;
}

export function IconGallery() {
  const [query, setQuery] = useState('');
  const keyword = query.trim().toLowerCase();
  const matches = ({ name, path, aliases = [] }: { name: string; path: string; aliases?: readonly string[] }) =>
    [name, path, ...aliases].some(term => term.toLowerCase().includes(keyword));
  const svgIcons = localSvgIcons.filter(matches);
  const imageIcons = localImageIconEntries.filter(matches);
  const symbols = currentIconfontNames.filter(name => name.toLowerCase().includes(keyword));
  const resultCount = svgIcons.length + imageIcons.length + symbols.length;

  return <div className="icon-library">
    <div className="icon-library-toolbar">
      <label className="field">查找图标<input type="search" placeholder="输入名称或文件路径" value={query} onChange={event => setQuery(event.target.value)} /></label>
      <span aria-live="polite">{resultCount} / {iconCatalogSize}</span>
    </div>
    {(svgIcons.length > 0 || imageIcons.length > 0) && <section className="icon-source-group" aria-labelledby="local-icons-title">
      <h3 id="local-icons-title">本地图标</h3>
      {svgIcons.length > 0 && <section className="icon-format-group" aria-labelledby="local-svg-title">
        <h4 id="local-svg-title">独立 SVG <span>{svgIcons.length} 个</span></h4>
        <LocalIconGrid entries={svgIcons} />
      </section>}
      {imageIcons.length > 0 && <section className="icon-format-group" aria-labelledby="local-image-title">
        <h4 id="local-image-title">图片图标 · PNG <span>{imageIcons.length} 个</span></h4>
        <LocalIconGrid entries={imageIcons} />
      </section>}
    </section>}
    {symbols.length > 0 && <section className="icon-source-group" aria-labelledby="iconfont-title">
      <h3 id="iconfont-title">Iconfont</h3>
      <section className="icon-format-group" aria-labelledby="iconfont-svg-title">
        <h4 id="iconfont-svg-title">SVG Symbol <span>{symbols.length} 个</span></h4>
        <ul className="icon-gallery">{symbols.map(name => <li className="icon-tile" key={name}>
          <Icon name={name} source="iconfont" size="lg" />
          <code>{name}</code>
        </li>)}</ul>
      </section>
    </section>}
    {resultCount === 0 && <p className="icon-empty">没有匹配的图标，试试其他名称。</p>}
  </div>;
}
