import React, { useMemo, useState } from 'react';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Heading,
  Input,
  LcdDisplay,
  ListBox,
  Separator,
  Stack,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Text,
  Window,
  useToast,
} from 'retrodeck-ui';
import { DOC_ENTRIES } from './docsRegistry';
import llmsFullText from '../../llms-full.txt?raw';

export interface DocsViewProps {
  activeDocId: string;
  onSelectDoc: (id: string) => void;
  onBackToPlayground: () => void;
}

export const DocsView: React.FC<DocsViewProps> = ({
  activeDocId,
  onSelectDoc,
  onBackToPlayground,
}) => {
  const [query, setQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copiedAiRef, setCopiedAiRef] = useState(false);
  const { toast } = useToast();

  const filteredDocs = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return DOC_ENTRIES;
    return DOC_ENTRIES.filter(
      (doc) =>
        doc.title.toLowerCase().includes(q) ||
        doc.category.toLowerCase().includes(q) ||
        doc.summary.toLowerCase().includes(q)
    );
  }, [query]);

  const activeDoc =
    DOC_ENTRIES.find((d) => d.id === activeDocId) ?? filteredDocs[0] ?? DOC_ENTRIES[0];

  const listItems = useMemo(
    () =>
      filteredDocs.map((doc) => ({
        id: doc.id,
        label: doc.title,
        subtitle: doc.category,
        meta: doc.importPath === 'retrodeck-ui/player' ? 'PLAYER' : 'CORE',
      })),
    [filteredDocs]
  );

  const handleCopy = () => {
    navigator.clipboard?.writeText(activeDoc.code).catch(() => {});
    setCopiedId(activeDoc.id);
    toast({ title: 'SNIPPET COPIED', description: `${activeDoc.title} example copied.` });
    window.setTimeout(() => setCopiedId((cur) => (cur === activeDoc.id ? null : cur)), 1800);
  };

  const handleCopyAiRef = () => {
    navigator.clipboard?.writeText(llmsFullText).catch(() => {});
    setCopiedAiRef(true);
    toast({ title: 'AI REFERENCE COPIED', description: 'llms-full.txt prompt guide copied cleanly.' });
    window.setTimeout(() => setCopiedAiRef(false), 1800);
  };

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'minmax(250px, 280px) minmax(0, 1fr)',
        gap: 18,
        alignItems: 'start',
      }}
    >
      {/* Left Navigation Index */}
      <aside style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <Window title="COMPONENT INDEX" variant="navy" width="100%">
          <Stack direction="column" gap={8}>
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter components..."
              aria-label="Filter components"
            />
            <ListBox
              items={listItems}
              activeId={activeDoc.id}
              height={340}
              emptyMessage="No matching components"
              aria-label="Component docs index"
              onSelect={(id) => onSelectDoc(id)}
            />
            <Separator />
            <Stack direction="row" justify="between" align="center">
              <Text size="xs" variant="muted">
                {filteredDocs.length} modules
              </Text>
              <Button size="sm" variant="outline" onClick={onBackToPlayground}>
                &lt;&lt; Playground
              </Button>
            </Stack>
          </Stack>
        </Window>

        <Card variant="lcd">
          <CardHeader>
            <CardTitle>AI &amp; Markdown Spec</CardTitle>
            <CardDescription>Agent-ready full reference (llms.txt)</CardDescription>
          </CardHeader>
          <CardContent>
            <Stack direction="column" gap={8}>
              <Button size="sm" variant="secondary" onClick={handleCopyAiRef}>
                {copiedAiRef ? '✓ Copied llms-full.txt' : 'Copy AI Reference'}
              </Button>
              <Stack direction="row" gap={10} wrap>
                <a
                  href={`${import.meta.env.BASE_URL}llms.txt`}
                  target="_blank"
                  rel="noreferrer"
                  style={{ color: 'var(--wc-lcd-text, #dbeaff)', fontSize: 11, fontWeight: 700 }}
                >
                  llms.txt ↗
                </a>
                <a
                  href="https://github.com/MridulTailor/retrodeck-ui/blob/main/docs/PRIMITIVES.md"
                  target="_blank"
                  rel="noreferrer"
                  style={{ color: 'var(--wc-lcd-text, #dbeaff)', fontSize: 11, fontWeight: 700 }}
                >
                  PRIMITIVES.md ↗
                </a>
              </Stack>
            </Stack>
          </CardContent>
        </Card>
      </aside>

      {/* Main Interactive Component Documentation */}
      <section aria-label={`${activeDoc.title} documentation`} style={{ minWidth: 0 }}>
        <Window title={activeDoc.title.toUpperCase()} variant="navy" width="100%">
          <Stack direction="column" gap={14}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 10 }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4, maxWidth: 560 }}>
                <Stack direction="row" gap={6} align="center" wrap>
                  <Badge variant="accent">{activeDoc.category}</Badge>
                  <Badge variant="secondary">import from &apos;{activeDoc.importPath}&apos;</Badge>
                </Stack>
                <Heading as="h2" size="lg" style={{ marginTop: 4 }}>
                  {activeDoc.title}
                </Heading>
                <Text size="sm" variant="muted">
                  {activeDoc.summary}
                </Text>
              </div>
              <Button size="sm" variant="secondary" onClick={handleCopy}>
                {copiedId === activeDoc.id ? '✓ Copied JSX' : 'Copy Code'}
              </Button>
            </div>

            <Tabs defaultValue="preview" key={activeDoc.id}>
              <TabsList aria-label="Documentation tabs">
                <TabsTrigger value="preview">Live Preview</TabsTrigger>
                <TabsTrigger value="code">Code Example</TabsTrigger>
                <TabsTrigger value="props">Props ({activeDoc.props.length})</TabsTrigger>
              </TabsList>

              <TabsContent value="preview">
                <div style={{ paddingTop: 4 }}>
                  {activeDoc.renderPreview()}
                </div>
              </TabsContent>

              <TabsContent value="code">
                <LcdDisplay style={{ padding: '12px 14px' }}>
                  <pre
                    style={{
                      margin: 0,
                      fontSize: 11,
                      lineHeight: 1.5,
                      fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
                      color: 'var(--wc-lcd-text, #dbeaff)',
                      whiteSpace: 'pre-wrap',
                      overflowX: 'auto',
                    }}
                  >
                    {activeDoc.code}
                  </pre>
                </LcdDisplay>
              </TabsContent>

              <TabsContent value="props">
                <LcdDisplay style={{ padding: '8px 10px', overflowX: 'auto' }}>
                  <table
                    style={{
                      width: '100%',
                      borderCollapse: 'collapse',
                      fontSize: 11,
                      color: 'var(--wc-lcd-text, #e4eeff)',
                    }}
                  >
                    <thead>
                      <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.22)', textAlign: 'left' }}>
                        <th style={{ padding: '6px 8px' }}>Prop / Export</th>
                        <th style={{ padding: '6px 8px' }}>Type</th>
                        <th style={{ padding: '6px 8px' }}>Default</th>
                        <th style={{ padding: '6px 8px' }}>Description</th>
                      </tr>
                    </thead>
                    <tbody>
                      {activeDoc.props.map((prop) => (
                        <tr
                          key={prop.name}
                          style={{ borderBottom: '1px solid rgba(255,255,255,0.09)', verticalAlign: 'top' }}
                        >
                          <td style={{ padding: '7px 8px', fontFamily: 'ui-monospace, monospace', fontWeight: 700, whiteSpace: 'nowrap' }}>
                            {prop.name}
                          </td>
                          <td style={{ padding: '7px 8px', fontFamily: 'ui-monospace, monospace', opacity: 0.9 }}>
                            {prop.type}
                          </td>
                          <td style={{ padding: '7px 8px', fontFamily: 'ui-monospace, monospace', opacity: 0.78, whiteSpace: 'nowrap' }}>
                            {prop.defaultValue ?? '—'}
                          </td>
                          <td style={{ padding: '7px 8px', lineHeight: 1.4 }}>{prop.description}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </LcdDisplay>
              </TabsContent>
            </Tabs>

            <Separator />

            {/* Stacked Always-Visible Code & Quick Props below Preview on desktop too? Let's keep Prev/Next footer navigation! */}
            <Stack direction="row" justify="between" align="center">
              {(() => {
                const idx = DOC_ENTRIES.findIndex((d) => d.id === activeDoc.id);
                const prev = idx > 0 ? DOC_ENTRIES[idx - 1] : null;
                const next = idx < DOC_ENTRIES.length - 1 ? DOC_ENTRIES[idx + 1] : null;
                return (
                  <>
                    <div>
                      {prev && (
                        <Button size="sm" variant="outline" onClick={() => onSelectDoc(prev.id)}>
                          &lt;&lt; {prev.title}
                        </Button>
                      )}
                    </div>
                    <div>
                      {next && (
                        <Button size="sm" variant="secondary" onClick={() => onSelectDoc(next.id)}>
                          {next.title} &gt;&gt;
                        </Button>
                      )}
                    </div>
                  </>
                );
              })()}
            </Stack>
          </Stack>
        </Window>
      </section>
    </div>
  );
};
