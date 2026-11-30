import {
  Background,
  Controls,
  Handle,
  MiniMap,
  Position,
  ReactFlow,
  useEdgesState,
  useNodesState,
  type Edge,
  type Node,
  type NodeProps,
} from '@xyflow/react';
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  FileText,
  HelpCircle,
  RotateCcw,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import type {
  CaseDocument,
  ClaimItem,
  ClaimStatus,
  EvidenceItem,
  LegalCase,
  SourceHighlightTarget,
} from '../types/case.ts';

type MapFilter = 'all' | 'contradictions' | 'unsupported' | 'claims_evidence';

interface DocumentNodeData extends Record<string, unknown> {
  doc: CaseDocument;
  selected: boolean;
}

interface EvidenceNodeData extends Record<string, unknown> {
  evidence: EvidenceItem;
  selected: boolean;
}

interface ClaimNodeData extends Record<string, unknown> {
  claim: ClaimItem;
  selected: boolean;
}

function formatCategory(cat: EvidenceItem['category']): string {
  switch (cat) {
    case 'digital_log':
      return 'Digital Log';
    case 'witness_testimony':
      return 'Witness Testimony';
    case 'physical_forensic':
      return 'Physical / Forensic';
    default:
      return 'Documentary';
  }
}

function StatusLabel({ status }: { status: ClaimStatus }) {
  if (status === 'supported') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>Supported</span>
      </span>
    );
  }
  if (status === 'contradicted') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-700">
        <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>Contradicted</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700">
      <HelpCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>Insufficient Evidence</span>
    </span>
  );
}

function DocumentFlowNode({ data }: NodeProps<Node<DocumentNodeData>>) {
  const { doc, selected } = data;
  return (
    <div
      className={`w-[240px] rounded-lg bg-slate-50 border px-3.5 py-3 text-left transition-colors ${
        selected ? 'border-blue-900 ring-2 ring-blue-900/15' : 'border-slate-300'
      }`}
    >
      <div className="flex items-center gap-1.5 text-[11px] font-mono text-slate-500 uppercase tracking-wide">
        <FileText className="w-3.5 h-3.5 text-slate-600 shrink-0" aria-hidden="true" />
        <span>Source Document</span>
      </div>
      <div className="mt-1 text-xs font-semibold text-slate-900 line-clamp-2 leading-snug">
        {doc.title}
      </div>
      <div className="mt-1.5 text-[11px] text-slate-500 font-mono tabular-nums">
        {doc.pageCount} {doc.pageCount === 1 ? 'page' : 'pages'}
      </div>
      <Handle
        type="source"
        position={Position.Right}
        className="!w-2 !h-2 !bg-slate-400 !border-white"
      />
    </div>
  );
}

function EvidenceFlowNode({ data }: NodeProps<Node<EvidenceNodeData>>) {
  const { evidence, selected } = data;
  return (
    <div
      className={`w-[260px] rounded-lg bg-white border px-3.5 py-3 text-left transition-colors ${
        selected ? 'border-blue-900 ring-2 ring-blue-900/15' : 'border-slate-200'
      }`}
    >
      <Handle
        type="target"
        position={Position.Left}
        className="!w-2 !h-2 !bg-slate-400 !border-white"
      />
      <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500">
        <span className="font-mono font-semibold text-blue-900 tabular-nums">{evidence.code}</span>
        <span className="truncate">{formatCategory(evidence.category)}</span>
      </div>
      <div className="mt-1 text-xs font-semibold text-slate-900 line-clamp-2 leading-snug">
        {evidence.title}
      </div>
      <div className="mt-1.5 text-[11px] text-slate-500 truncate">
        {evidence.sourceDocTitle} · p.{evidence.sourcePage}
      </div>
      <Handle
        type="source"
        position={Position.Right}
        className="!w-2 !h-2 !bg-blue-900 !border-white"
      />
    </div>
  );
}

function ClaimFlowNode({ data }: NodeProps<Node<ClaimNodeData>>) {
  const { claim, selected } = data;
  const borderClass =
    claim.status === 'contradicted'
      ? 'border-red-300 bg-red-50/40'
      : claim.status === 'insufficient_evidence'
        ? 'border-amber-300 bg-amber-50/40'
        : 'border-emerald-300 bg-emerald-50/30';

  return (
    <div
      className={`w-[280px] rounded-lg border px-3.5 py-3 text-left transition-colors ${borderClass} ${
        selected ? 'ring-2 ring-blue-900/20 border-blue-900' : ''
      }`}
    >
      <Handle
        type="target"
        position={Position.Left}
        className="!w-2 !h-2 !bg-slate-500 !border-white"
      />
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-mono font-semibold text-slate-700 tabular-nums">
          {claim.code}
        </span>
        <StatusLabel status={claim.status} />
      </div>
      <div className="mt-1.5 text-xs font-semibold text-slate-900 line-clamp-2 leading-snug">
        {claim.title}
      </div>
      <div className="mt-1.5 text-[11px] text-slate-600 truncate">
        Asserted by: {claim.assertedBy}
      </div>
    </div>
  );
}

const nodeTypes = {
  documentNode: DocumentFlowNode,
  evidenceNode: EvidenceFlowNode,
  claimNode: ClaimFlowNode,
};

interface EvidenceMapViewProps {
  legalCase: LegalCase;
  onInspectSource: (target: SourceHighlightTarget) => void;
  onUpdateClaim: (
    claimId: string,
    payload: { status: ClaimStatus; reviewerNote: string },
  ) => Promise<void>;
  onRunAnalysis: () => void;
  onAddDocument: () => void;
  isAnalyzing: boolean;
}

export function EvidenceMapView({
  legalCase,
  onInspectSource,
  onUpdateClaim,
  onRunAnalysis,
  onAddDocument,
  isAnalyzing,
}: EvidenceMapViewProps) {
  const [filter, setFilter] = useState<MapFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [layoutVersion, setLayoutVersion] = useState(0);

  const [editStatus, setEditStatus] = useState<ClaimStatus>('supported');
  const [editNote, setEditNote] = useState('');
  const [savingClaim, setSavingClaim] = useState(false);

  const hasGraphData = legalCase.claims.length > 0 || legalCase.evidence.length > 0;

  const { computedNodes, computedEdges } = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filteredClaims = legalCase.claims.filter((c) => {
      if (filter === 'contradictions' && c.status !== 'contradicted') return false;
      if (filter === 'unsupported' && c.status !== 'insufficient_evidence') return false;
      if (
        query &&
        !`${c.code} ${c.title} ${c.description} ${c.assertedBy}`.toLowerCase().includes(query)
      ) {
        return false;
      }
      return true;
    });

    const visibleClaimIds = new Set(filteredClaims.map((c) => c.id));

    const activeLinks = legalCase.relationships.filter((r) => {
      if (!visibleClaimIds.has(r.claimId)) return false;
      if (filter === 'contradictions' && r.type !== 'contradicts') return false;
      return true;
    });

    const linkedEvidenceIds = new Set(activeLinks.map((r) => r.evidenceId));

    const filteredEvidence = legalCase.evidence.filter((e) => {
      if (filter === 'contradictions' || filter === 'unsupported') {
        return linkedEvidenceIds.has(e.id);
      }
      if (
        query &&
        !`${e.code} ${e.title} ${e.description}`.toLowerCase().includes(query) &&
        !linkedEvidenceIds.has(e.id)
      ) {
        return false;
      }
      return true;
    });

    const showDocs = filter !== 'claims_evidence';
    const referencedDocIds = new Set<string>();
    filteredClaims.forEach((c) => referencedDocIds.add(c.sourceDocId));
    filteredEvidence.forEach((e) => referencedDocIds.add(e.sourceDocId));

    const filteredDocs = showDocs
      ? legalCase.documents.filter((d) => {
          if (filter === 'all' && !query) return true;
          return referencedDocIds.has(d.id);
        })
      : [];

    const nodes: Node[] = [];
    const edges: Edge[] = [];

    const docX = 40;
    const evX = showDocs ? 370 : 60;
    const clmX = showDocs ? 730 : 420;

    filteredDocs.forEach((doc, idx) => {
      const nodeId = `doc:${doc.id}`;
      nodes.push({
        id: nodeId,
        type: 'documentNode',
        position: { x: docX, y: 40 + idx * 140 },
        data: { doc, selected: selectedNodeId === nodeId },
      });
    });

    filteredEvidence.forEach((ev, idx) => {
      const nodeId = `ev:${ev.id}`;
      nodes.push({
        id: nodeId,
        type: 'evidenceNode',
        position: { x: evX, y: 40 + idx * 145 },
        data: { evidence: ev, selected: selectedNodeId === nodeId },
      });

      if (showDocs && filteredDocs.some((d) => d.id === ev.sourceDocId)) {
        edges.push({
          id: `src-ev-${ev.id}`,
          source: `doc:${ev.sourceDocId}`,
          target: nodeId,
          type: 'smoothstep',
          style: { stroke: '#cbd5e1', strokeWidth: 1.5, strokeDasharray: '4 4' },
        });
      }
    });

    filteredClaims.forEach((clm, idx) => {
      const nodeId = `clm:${clm.id}`;
      nodes.push({
        id: nodeId,
        type: 'claimNode',
        position: { x: clmX, y: 40 + idx * 155 },
        data: { claim: clm, selected: selectedNodeId === nodeId },
      });

      // If a claim has no evidence links and docs are shown, draw a subtle provenance edge
      const hasEvLink = activeLinks.some((r) => r.claimId === clm.id);
      if (showDocs && !hasEvLink && filteredDocs.some((d) => d.id === clm.sourceDocId)) {
        edges.push({
          id: `src-clm-${clm.id}`,
          source: `doc:${clm.sourceDocId}`,
          target: nodeId,
          type: 'smoothstep',
          label: 'Asserted in',
          labelStyle: { fontSize: 10, fill: '#64748b' },
          style: { stroke: '#cbd5e1', strokeWidth: 1.5, strokeDasharray: '4 4' },
        });
      }
    });

    const visibleEvIds = new Set(filteredEvidence.map((e) => e.id));
    activeLinks.forEach((rel) => {
      if (!visibleEvIds.has(rel.evidenceId)) return;
      const stroke =
        rel.type === 'supports'
          ? '#16a34a'
          : rel.type === 'contradicts'
            ? '#dc2626'
            : '#64748b';
      const label =
        rel.type === 'supports'
          ? 'Supports'
          : rel.type === 'contradicts'
            ? 'Contradicts'
            : 'Related';
      edges.push({
        id: `rel-${rel.id}`,
        source: `ev:${rel.evidenceId}`,
        target: `clm:${rel.claimId}`,
        type: 'bezier',
        animated: rel.type === 'contradicts',
        label,
        labelStyle: { fontSize: 11, fontWeight: 600, fill: stroke },
        labelBgStyle: { fill: '#ffffff', fillOpacity: 0.92 },
        style: {
          stroke,
          strokeWidth: rel.type === 'related' ? 1.5 : 2.25,
          strokeDasharray: rel.type === 'related' ? '5 4' : undefined,
        },
      });
    });

    return { computedNodes: nodes, computedEdges: edges };
  }, [legalCase, filter, searchQuery, selectedNodeId, layoutVersion]);

  const [nodes, setNodes, onNodesChange] = useNodesState(computedNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(computedEdges);

  useEffect(() => {
    setNodes(computedNodes);
    setEdges(computedEdges);
  }, [computedNodes, computedEdges, setNodes, setEdges]);

  const selectedClaim = useMemo(() => {
    if (!selectedNodeId?.startsWith('clm:')) return null;
    const id = selectedNodeId.slice(4);
    return legalCase.claims.find((c) => c.id === id) ?? null;
  }, [selectedNodeId, legalCase.claims]);

  const selectedEvidence = useMemo(() => {
    if (!selectedNodeId?.startsWith('ev:')) return null;
    const id = selectedNodeId.slice(3);
    return legalCase.evidence.find((e) => e.id === id) ?? null;
  }, [selectedNodeId, legalCase.evidence]);

  const selectedDoc = useMemo(() => {
    if (!selectedNodeId?.startsWith('doc:')) return null;
    const id = selectedNodeId.slice(4);
    return legalCase.documents.find((d) => d.id === id) ?? null;
  }, [selectedNodeId, legalCase.documents]);

  useEffect(() => {
    if (selectedClaim) {
      setEditStatus(selectedClaim.status);
      setEditNote(selectedClaim.reviewerNote ?? '');
    }
  }, [selectedClaim]);

  const handleNodeClick = useCallback((_event: unknown, node: Node) => {
    setSelectedNodeId(node.id);
  }, []);

  const handleSaveClaimReview = async () => {
    if (!selectedClaim) return;
    setSavingClaim(true);
    try {
      await onUpdateClaim(selectedClaim.id, {
        status: editStatus,
        reviewerNote: editNote,
      });
    } finally {
      setSavingClaim(false);
    }
  };

  if (!hasGraphData) {
    return (
      <div className="h-full flex items-center justify-center p-8">
        <div className="max-w-md text-center">
          <h3 className="font-editorial text-xl font-semibold text-slate-900">
            No Evidence Map Generated Yet
          </h3>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            {legalCase.documents.length === 0
              ? 'Upload case files, witness statements, or evidence logs to extract claims and visualize their evidentiary relationships.'
              : `${legalCase.documents.length} source document(s) ready. Run AI analysis to map claims, evidence, timeline events, and contradictions.`}
          </p>
          <div className="mt-5 flex items-center justify-center gap-3">
            {legalCase.documents.length === 0 ? (
              <button
                type="button"
                onClick={onAddDocument}
                className="px-4 py-2 text-sm font-medium text-white bg-blue-950 hover:bg-blue-900 rounded-lg transition-colors whitespace-nowrap"
              >
                Add First Document
              </button>
            ) : (
              <button
                type="button"
                onClick={onRunAnalysis}
                disabled={isAnalyzing}
                className="px-4 py-2 text-sm font-medium text-white bg-blue-950 hover:bg-blue-900 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap"
              >
                {isAnalyzing ? 'Analyzing Documents...' : 'Run AI Analysis'}
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      {/* Map Filter & Search Toolbar */}
      <div className="px-6 py-3 bg-white border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto">
          {(
            [
              { id: 'all', label: 'All Elements' },
              { id: 'contradictions', label: 'Contradictions' },
              { id: 'unsupported', label: 'Unsupported Gaps' },
              { id: 'claims_evidence', label: 'Claims & Evidence' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                filter === tab.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <Search
              className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter nodes..."
              className="pl-8 pr-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-900 w-48"
            />
          </div>

          <button
            type="button"
            onClick={() => setLayoutVersion((v) => v + 1)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Reset Layout</span>
          </button>
        </div>
      </div>

      {/* Main Graph + Inspector Split */}
      <div className="flex-1 min-h-0 flex relative">
        <div className="flex-1 h-full bg-slate-50/70">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onNodeClick={handleNodeClick}
            nodeTypes={nodeTypes}
            fitView
            fitViewOptions={{ padding: 0.18 }}
            minZoom={0.35}
            maxZoom={1.6}
          >
            <Background color="#cbd5e1" gap={20} size={1} />
            <Controls showInteractive={false} />
            <MiniMap
              pannable
              zoomable
              nodeColor={(n) => {
                if (n.type === 'documentNode') return '#cbd5e1';
                if (n.type === 'evidenceNode') return '#1e3a8a';
                const clm = (n.data as ClaimNodeData)?.claim;
                if (clm?.status === 'contradicted') return '#dc2626';
                if (clm?.status === 'insufficient_evidence') return '#d97706';
                return '#16a34a';
              }}
              className="!bg-white !border !border-slate-200 !rounded-lg"
            />
          </ReactFlow>
        </div>

        {/* Legend Strip */}
        <div className="absolute bottom-4 left-16 pointer-events-none hidden sm:flex items-center gap-4 px-3.5 py-2 bg-white/95 border border-slate-200 rounded-lg text-xs text-slate-600 shadow-xs">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-0.5 bg-emerald-600 inline-block" />
            <span>Supports</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-0.5 bg-red-600 inline-block" />
            <span>Contradicts</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-0.5 border-t border-dashed border-slate-500 inline-block" />
            <span>Related / Source</span>
          </span>
        </div>

        {/* Side Node Inspector */}
        {(selectedClaim || selectedEvidence || selectedDoc) && (
          <aside className="w-full sm:w-[360px] bg-white border-l border-slate-200 h-full overflow-y-auto p-5 shrink-0 z-10">
            <div className="flex items-start justify-between gap-2 pb-4 border-b border-slate-200">
              <div className="min-w-0">
                <div className="text-xs font-mono text-slate-500 uppercase">
                  {selectedClaim
                    ? `${selectedClaim.code} · Claim`
                    : selectedEvidence
                      ? `${selectedEvidence.code} · Evidence`
                      : 'Source Document'}
                </div>
                <h3 className="mt-1 font-editorial text-base font-semibold text-slate-900 leading-snug">
                  {selectedClaim?.title || selectedEvidence?.title || selectedDoc?.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedNodeId(null)}
                className="p-1.5 text-slate-400 hover:text-slate-900 rounded-md"
                aria-label="Close inspector"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {selectedClaim && (
              <div className="mt-4 space-y-5">
                <div className="flex items-center justify-between text-xs">
                  <StatusLabel status={selectedClaim.status} />
                  {selectedClaim.reviewedByUser && (
                    <span className="inline-flex items-center gap-1 text-slate-600 font-medium">
                      <ShieldCheck className="w-3.5 h-3.5 text-blue-900" aria-hidden="true" />
                      Verified
                    </span>
                  )}
                </div>

                <div>
                  <div className="text-xs font-medium text-slate-500">Claim Summary</div>
                  <p className="mt-1 text-sm text-slate-800 leading-relaxed">
                    {selectedClaim.description}
                  </p>
                  <div className="mt-1.5 text-xs text-slate-500">
                    Asserted by: <span className="text-slate-800 font-medium">{selectedClaim.assertedBy}</span>
                  </div>
                </div>

                <div>
                  <div className="text-xs font-medium text-slate-500">Evidentiary Reasoning</div>
                  <p className="mt-1 text-xs text-slate-700 leading-relaxed bg-slate-50 border border-slate-200 rounded-lg p-3">
                    {selectedClaim.reasoning}
                  </p>
                </div>

                <div>
                  <div className="text-xs font-medium text-slate-500">Source Citation</div>
                  <div className="mt-1 text-xs text-slate-700">
                    {selectedClaim.sourceDocTitle} ·{' '}
                    <span className="font-mono tabular-nums">p.{selectedClaim.sourcePage}</span>
                  </div>
                  <blockquote className="mt-2 text-xs text-slate-700 italic bg-amber-50/50 border border-amber-200/70 rounded-lg p-3">
                    “{selectedClaim.verbatimPassage}”
                  </blockquote>
                  <button
                    type="button"
                    onClick={() =>
                      onInspectSource({
                        docId: selectedClaim.sourceDocId,
                        page: selectedClaim.sourcePage,
                        excerpt: selectedClaim.verbatimPassage,
                        contextTitle: `${selectedClaim.code} · Source Passage`,
                      })
                    }
                    className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-medium text-blue-900 hover:text-blue-700"
                  >
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Verify in Source Document</span>
                  </button>
                </div>

                {/* Connected Evidence */}
                <div>
                  <div className="text-xs font-medium text-slate-500">Connected Evidence</div>
                  {(() => {
                    const rels = legalCase.relationships.filter(
                      (r) => r.claimId === selectedClaim.id,
                    );
                    if (rels.length === 0) {
                      return (
                        <p className="mt-1 text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg p-2.5">
                          No supporting evidence records linked to this claim.
                        </p>
                      );
                    }
                    return (
                      <ul className="mt-2 space-y-2">
                        {rels.map((rel) => {
                          const ev = legalCase.evidence.find((e) => e.id === rel.evidenceId);
                          if (!ev) return null;
                          return (
                            <li
                              key={rel.id}
                              className="border border-slate-200 rounded-lg p-2.5 text-xs"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <button
                                  type="button"
                                  onClick={() => setSelectedNodeId(`ev:${ev.id}`)}
                                  className="font-semibold text-blue-900 hover:underline text-left"
                                >
                                  {ev.code}: {ev.title}
                                </button>
                                <span
                                  className={`font-medium capitalize shrink-0 ${
                                    rel.type === 'supports'
                                      ? 'text-emerald-700'
                                      : rel.type === 'contradicts'
                                        ? 'text-red-700'
                                        : 'text-slate-600'
                                  }`}
                                >
                                  {rel.type}
                                </span>
                              </div>
                              <p className="mt-1 text-slate-600 leading-relaxed">
                                {rel.explanation}
                              </p>
                            </li>
                          );
                        })}
                      </ul>
                    );
                  })()}
                </div>

                {/* User Review & Correction */}
                <div className="pt-4 border-t border-slate-200 space-y-3">
                  <div className="text-xs font-semibold text-slate-900">
                    Researcher Review &amp; Verification
                  </div>
                  <div>
                    <label
                      htmlFor="claim-status-select"
                      className="block text-xs text-slate-500 mb-1"
                    >
                      Classification Status
                    </label>
                    <select
                      id="claim-status-select"
                      value={editStatus}
                      onChange={(e) => setEditStatus(e.target.value as ClaimStatus)}
                      className="w-full px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-blue-900"
                    >
                      <option value="supported">Supported</option>
                      <option value="contradicted">Contradicted</option>
                      <option value="insufficient_evidence">Insufficient Evidence</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="claim-note" className="block text-xs text-slate-500 mb-1">
                      Reviewer Note
                    </label>
                    <textarea
                      id="claim-note"
                      rows={2}
                      value={editNote}
                      onChange={(e) => setEditNote(e.target.value)}
                      placeholder="Add verification notes or follow-up items..."
                      className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-900"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleSaveClaimReview}
                    disabled={savingClaim}
                    className="w-full py-2 px-4 text-xs font-medium text-white bg-blue-950 hover:bg-blue-900 disabled:opacity-60 rounded-lg transition-colors"
                  >
                    {savingClaim ? 'Saving Review...' : 'Save Verification'}
                  </button>
                </div>
              </div>
            )}

            {selectedEvidence && (
              <div className="mt-4 space-y-4">
                <div className="text-xs text-slate-500">
                  Category:{' '}
                  <span className="text-slate-900 font-medium">
                    {formatCategory(selectedEvidence.category)}
                  </span>
                </div>
                <div>
                  <div className="text-xs font-medium text-slate-500">Evidence Description</div>
                  <p className="mt-1 text-sm text-slate-800 leading-relaxed">
                    {selectedEvidence.description}
                  </p>
                </div>
                <div>
                  <div className="text-xs font-medium text-slate-500">Source Passage</div>
                  <div className="mt-1 text-xs text-slate-600">
                    {selectedEvidence.sourceDocTitle} ·{' '}
                    <span className="font-mono tabular-nums">p.{selectedEvidence.sourcePage}</span>
                  </div>
                  <blockquote className="mt-2 text-xs text-slate-700 italic bg-amber-50/50 border border-amber-200/70 rounded-lg p-3">
                    “{selectedEvidence.verbatimPassage}”
                  </blockquote>
                  <button
                    type="button"
                    onClick={() =>
                      onInspectSource({
                        docId: selectedEvidence.sourceDocId,
                        page: selectedEvidence.sourcePage,
                        excerpt: selectedEvidence.verbatimPassage,
                        contextTitle: `${selectedEvidence.code} · Evidence Record`,
                      })
                    }
                    className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-medium text-blue-900 hover:text-blue-700"
                  >
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Verify in Source Document</span>
                  </button>
                </div>
              </div>
            )}

            {selectedDoc && (
              <div className="mt-4 space-y-4">
                <div className="text-xs text-slate-600 font-mono tabular-nums">
                  {selectedDoc.fileName} · {selectedDoc.pageCount}{' '}
                  {selectedDoc.pageCount === 1 ? 'page' : 'pages'}
                </div>
                <p className="text-xs text-slate-700 leading-relaxed line-clamp-6 bg-slate-50 border border-slate-200 rounded-lg p-3">
                  {selectedDoc.fullText}
                </p>
                <button
                  type="button"
                  onClick={() =>
                    onInspectSource({
                      docId: selectedDoc.id,
                      page: 1,
                      excerpt: '',
                      contextTitle: 'Full Document Inspection',
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-white bg-blue-950 hover:bg-blue-900 rounded-lg transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Open Full Document</span>
                </button>
              </div>
            )}
          </aside>
        )}
      </div>
    </div>
  );
}
