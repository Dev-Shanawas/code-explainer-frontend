import { lazy, Suspense, useState } from 'react';
import { isStale } from '../state/snippets.js';
import { Brand } from './Brand.jsx';
import { CodePanel } from './CodePanel.jsx';
import { ExplanationPanel } from './ExplanationPanel.jsx';
import { SnippetList } from './SnippetList.jsx';

const OptimizePanel = lazy(() => import('./OptimizePanel.jsx'));

export function Workspace({ store, sampleMode, onLogOut }) {
  const { active, edit, run } = store;
  // Keeping the snippet and result with the choice clears it when either changes.
  const [chosen, setChosen] = useState({});
  const { explain } = active;
  const activeSentence = chosen.result === explain.data ? chosen.index : null;
  const showsResult = explain.status === 'done' && !isStale(active, 'explain');

  const runExplain = (confirmed, change = {}) => {
    if (change.language) edit(active.id, change);
    run('explain', { ...active, ...change }, confirmed);
  };

  return (
    <div className="workspace">
      <header className="topbar">
        <Brand />
        {sampleMode && (
          <span className="badge" title="Answers were written in advance for the built-in examples">
            Sample mode
          </span>
        )}
        <button className="button" onClick={onLogOut}>
          Log out
        </button>
      </header>
      <SnippetList store={store} />
      <main className="panels">
        <CodePanel
          snippet={active}
          onEdit={(change) => edit(active.id, change)}
          onExplain={() => runExplain([])}
          highlights={showsResult ? explain.data.highlights : null}
          activeLines={
            showsResult && activeSentence !== null ? explain.data.sentences[activeSentence] : null
          }
        />
        <ExplanationPanel
          snippet={active}
          activeSentence={activeSentence}
          onChooseSentence={(index) =>
            setChosen({ result: explain.data, index: index === activeSentence ? null : index })
          }
          onRetry={runExplain}
          onOptimize={() => run('optimize', active, explain.confirmed)}
        />
        {active.optimize.status !== 'idle' && (
          <Suspense fallback={<p className="muted">Loading…</p>}>
            <OptimizePanel snippet={active} onUse={(code) => edit(active.id, { code })} />
          </Suspense>
        )}
      </main>
    </div>
  );
}
